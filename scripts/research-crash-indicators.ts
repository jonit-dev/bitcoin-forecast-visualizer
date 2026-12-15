// Research only. Run from the repository root via npx tsx scripts/research-crash-indicators.ts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import btc from '../src/data/btc-history.json';
import funding from '../src/data/derivatives-history.json';
import liquidity from '../src/data/stablecoin-history.json';
import { computeProbabilityForecast } from '../src/lib/data';
import { normalCdf, normalQuantile } from '../src/lib/predictiveDistribution';
import { distributionForHorizon } from '../src/lib/forecastInterval';
import { fitRidgeResidualModel, predictRidgeResidual } from '../src/lib/residualModel';
import { addUtcDaysStr as shift, circularBlockBootstrapMeanDiff as boot, empiricalQuantile,
  holmAdjust, utcDaysSinceGenesis as day } from '../src/lib/btcStructuralBands';

const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const pct = (v: number) => (100 * v).toFixed(2) + '%';
const fmt = (v: number) => v.toFixed(5);
const archive = new Map<string, { oi: number; pressure: number }>();
const snapshots: { date: string; sells: number; pressure: number }[] = [];
const csv = readFileSync('docs/reports/results/crash-archive-2026-12-15.csv', 'utf8');
const daily = csv.trimEnd().split(/\r?\n/).slice(1);
daily.forEach((line, i) => {
  const [date, slots, oi, pressure, sells] = line.split(',');
  assert(date === shift('2020-09-01', i) && +slots >= 0 && +slots <= 288);
  if (+slots < 260) {
    assert(oi === '' && pressure === '');
    return;
  }
  assert(+oi > 0 && pressure !== '' && +pressure >= 0 && +pressure < 1);
  archive.set(date, { oi: +oi, pressure: +pressure });
  if (sells !== '') {
    assert(Number.isInteger(+sells) && +sells >= 0);
    snapshots.push({ date, sells: +sells, pressure: +pressure });
  }
});
assert.equal(daily.length, 2277);
assert.equal(archive.size, 2136);
const rates = new Map(funding.rows.map(r => [r.date, { rate: r.metrics.fundingRateSum7d, availableAfter: r.availableAfter }]));
// Binance BTCUSDT Nov 19–25, 2026 in units of 1e-8. Only used by the Nov 27 case study.
const extraFunding = [9412,6781,1785,2034,706,2551,-6069,1925,922,-2696,5476,-988,2072,3570,4159,2845,6007,2227,7286,7217,6085];
rates.set('2026-11-25', { rate: extraFunding.reduce((a,b) => a+b, 0) / 1e8, availableAfter: '2026-11-26T00:00:00.000Z' });
const supply = new Map(liquidity.rows.map(r => [r.date, r]));
const prices = new Map(btc.map((r, i) => {
  assert(r.close > 0 && (!i || shift(btc[i - 1].date, 1) === r.date));
  return [r.date, r.close] as const;
}));

function features(i: number): Record<string, number> | null {
  const { date, close } = btc[i];
  const lag = shift(date, -2);
  const f = rates.get(lag), s = supply.get(lag);
  const now = archive.get(lag), prior = archive.get(shift(lag, -7));
  if (!f || !s || !now || !prior) return null;
  if ([f, s].some(r => r.availableAfter > date + 'T00:00:00.000Z')) return null;
  const week = Array.from({ length: 7 }, (_, j) => archive.get(shift(lag, -j))?.pressure);
  if (!week.every(Number.isFinite)) return null;
  const rate = f.rate, growth = s.metrics.totalSupplyChange30d;
  if (!Number.isFinite(rate) || !Number.isFinite(growth)) return null;
  const month = btc.slice(i - 29, i + 1);
  const out = {
    drawdown: close / Math.max(...month.map(r => r.close)) - 1,
    volatility: Math.sqrt(mean(month.map((r, j) => Math.log(r.close / btc[i - 30 + j].close) ** 2))),
    oi: Math.log(now.oi / prior.oi), rate, growth, interaction: -rate * growth, pressure: Math.max(...week),
  };
  assert(Object.values(out).every(Number.isFinite));
  return out;
}

function observations(h: number, threshold: number) {
  assert.equal(distributionForHorizon(h).kind, 'lognormal');
  return btc.flatMap(({ date, close }, i) => {
    if (date < '2021' || (date > '2026-11-20' && !(h === 7 && date === '2026-11-27')) || i + h >= btc.length) return [];
    const x = features(i);
    if (!x) return [];
    const f = computeProbabilityForecast(btc.slice(0, i + 1), h);
    assert(f && f.targetDate === btc[i + h].date);
    const sigma = Math.log(f.q90 / f.q10) / (2 * normalQuantile(.9));
    const shipped = normalCdf(Math.log(close * threshold / f.median) / sigma);
    const y = Number(btc[i + h].close <= close * threshold);
    return [{ originDate: date, target: f.targetDate, features: x, y, shipped, targetResidualLog: y - shipped }];
  });
}

const extra = {
  price: [], leverage: ['oi', 'rate'], liquidity: ['growth'], interaction: ['interaction'],
  pressure: ['pressure'], joint: ['oi', 'rate', 'growth', 'interaction', 'pressure'],
};
const arms = Object.keys(extra);
const comparisons: { name: string; a: number; b: number; ci: ReturnType<typeof boot>; wide: number;
  early: number; late: number; offsets: string }[] = [];

function score(h: number, threshold: number) {
  const all = observations(h, threshold);
  const holdout = all.filter(r => r.originDate >= '2024' && r.originDate <= '2026-11-20');
  const probabilities: Record<string, number[]> = {};
  let example = '';
  const losses: Record<string, number[]> = {};
  const alerts: Record<string, number[]> = {};
  const months = new Set(holdout.map(r => r.originDate.slice(0, 7)));
  for (const month of months) {
    const cutoff = month + '-01';
    const train = all.filter(r => r.target < cutoff);
    assert(train.length > 365 && train.at(-1)!.target < cutoff);
    const frequency = mean(train.map(r => r.y));
    const models = Object.entries(extra).map(([name, add]) => {
      // The shared ridge solver takes a numeric residual in targetResidualLog. Here it is a probability difference.
      const model = fitRidgeResidualModel({ rows: train, featureNames: ['drawdown', 'volatility', ...add],
        lambda: 10 * h, trainingEndDate: train.at(-1)!.target });
      assert(model);
      return { name, model };
    });
    for (const r of all.filter(r => r.originDate.startsWith(month))) {
      const forecasts: Record<string, number> = { shipped: r.shipped, frequency };
      for (const { name, model } of models) {
        const delta = predictRidgeResidual(model, r.features);
        assert(delta !== null && Number.isFinite(delta));
        forecasts[name] = Math.min(1, Math.max(0, r.shipped + delta));
      }
      if (r.target === '2026-12-04') {
        example = `Dec 4 replay from ${r.originDate}. Shipped ${pct(r.shipped)}, price control ${pct(forecasts.price)}, leverage ${pct(forecasts.leverage)}, joint ${pct(forecasts.joint)}. Actual return ${pct(prices.get(r.target)! / prices.get(r.originDate)! - 1)}.`;
      }
      if (r.originDate > '2026-11-20') continue;
      for (const [name, p] of Object.entries(forecasts)) {
        assert(p >= 0 && p <= 1);
        (probabilities[name] ??= []).push(p);
        (losses[name] ??= []).push((p - r.y) ** 2);
        (alerts[name] ??= []).push(Number(p >= .2));
      }
    }
  }

  const positives = holdout.filter(r => r.y);
  function disjoint(rows: typeof holdout) {
    let end = '', distinct = 0;
    for (const r of rows) if (r.originDate > end) { end = r.target; distinct++; }
    return distinct;
  }
  assert(example && positives.length);
  function averagePrecision(p: number[]) {
    const order = p.map((_,i) => i).sort((a,b) => p[b] - p[a]);
    let hits = 0, area = 0, previous = 0;
    order.forEach((i,k) => {
      hits += holdout[i].y;
      if (p[i] !== p[order[k+1]]) {
        area += (hits - previous) * hits / (k+1);
        previous = hits;
      }
    });
    return area / positives.length;
  }
  const last = holdout.at(-1)!.originDate;
  const expected = day(last) - day('2024-01-01') + 1;
  console.log(`\n## ${h}-day terminal loss ≥${Math.round((1 - threshold) * 100)}%\n`);
  console.log(`${holdout.length} of ${expected} eligible calendar dates through ${last}. ${positives.length} positives, ${disjoint(positives)} disjoint positive windows, ${disjoint(holdout)} disjoint targets.\n\n${example}\n`);
  console.log('| Arm | Brier | Hits | Missed | False alerts | Max risk | Average precision |\n|---|---:|---:|---:|---:|---:|---:|');
  for (const [name, flags] of Object.entries(alerts)) {
    assert.equal(flags.length, holdout.length);
    const hits = flags.reduce((n, flag, i) => n + flag * holdout[i].y, 0);
    console.log(`| ${name} | ${fmt(mean(losses[name]))} | ${hits} | ${positives.length - hits} | ${flags.reduce((a,b)=>a+b,0) - hits} | ${pct(Math.max(...probabilities[name]))} | ${pct(averagePrecision(probabilities[name]))} |`);
  }
  const beforeDecember = (name: string) => mean(losses[name].filter((_,i) => holdout[i].target < '2026-12-01'));
  console.log('\nGain over price control excluding December 2026 targets: ' +
    arms.slice(1).map(name => name + ' ' + pct(1 - beforeDecember(name) / beforeDecember('price'))).join(', ') + '.');
  for (const arm of arms.slice(1)) for (const control of ['price', 'shipped', 'frequency']) {
    const diff = losses[control].map((v, i) => v - losses[arm][i]);
    const era = (early: boolean) => mean(diff.filter((_, i) => (holdout[i].originDate < '2025') === early));
    const offsets = Array.from({ length: h }, (_, j) => mean(diff.filter((_, i) => day(holdout[i].originDate) % h === j)));
    assert(offsets.every(Number.isFinite));
    comparisons.push({ name: h + 'd ' + arm + ' / ' + control, a: mean(losses[arm]), b: mean(losses[control]),
      ci: boot(diff, 60), wide: boot(diff, 120).lower95, early: era(true), late: era(false),
      offsets: offsets.filter(d => d > 0).length + '/' + h });
  }
}

score(30, .8);
score(7, .9);
assert.equal(comparisons.length, 30);
const adjusted = holmAdjust(comparisons.map(c => c.ci.pOneSided));
console.log('\n## Paired Brier comparisons\n');
console.log('| Arm / control | Gain | 95% Δ interval | 120d lower | Holm p | 2024 Δ | 2025+ Δ | Offsets won |\n|---|---:|---:|---:|---:|---:|---:|---:|');
comparisons.forEach(({ name, a, b, ci, wide, early, late, offsets }, i) =>
  console.log(`| ${name} | ${pct(1-a/b)} | [${fmt(ci.lower95)}, ${fmt(ci.upper95)}] | ${fmt(wide)} | ${adjusted[i].toFixed(4)} | ${fmt(early)} | ${fmt(late)} | ${offsets} |`));

function ranks(values: number[]) {
  return values.map(v => mean(values.map(x => x === v ? 0 : Math.sign(v - x))));
}
const x = ranks(snapshots.map(s => s.sells)), y = ranks(snapshots.map(s => s.pressure));
const rho = mean(x.map((a, i) => a * y[i])) / Math.sqrt(mean(x.map(a => a*a)) * mean(y.map(a => a*a)));
const cutoff = empiricalQuantile(snapshots.map(s => s.sells), .75);
console.log(`\n## Direct liquidation diagnostic\n\n${snapshots.length} paired snapshot days. Spearman correlation with same-day pressure: ${rho.toFixed(3)}. High group starts at ${cutoff} sell snapshots.\n`);
for (const high of [true, false]) {
  const group = snapshots.filter(r => (r.sells >= cutoff) === high);
  const events = (h: number, threshold: number) => group.filter(r => {
    const price = prices.get(shift(r.date, 2)), next = prices.get(shift(r.date, 2+h));
    assert(price && next);
    return next <= threshold * price;
  }).length;
  console.log(`- ${high ? 'High' : 'Other'} group, ${group.length} dates. 30d events ${events(30,.8)}, 7d events ${events(7,.9)}.`);
}
