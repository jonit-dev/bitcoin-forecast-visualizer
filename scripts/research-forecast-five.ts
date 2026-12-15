// Run from the repository root with npx tsx scripts/research-forecast-five.ts.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import btc from '../src/data/btc-history.json';
import gold from '../src/data/gld-history.json';
import sp500 from '../src/data/voo-history.json';
import vix from '../src/data/vix-history.json';
import type { OHLCVData } from '../src/lib/api';
import { computeProbabilityForecast, processRealData } from '../src/lib/data';
import { buildGenericModelInputs, computeGenericProbabilityForecast } from '../src/lib/marketForecast';
import { normalCdf, normalQuantile } from '../src/lib/predictiveDistribution';
import { distributionForHorizon } from '../src/lib/forecastInterval';
import { POWER_LAW_CONFIG } from '../src/lib/modelConfig';
import { floorPowerLawPrice } from '../src/lib/powerLaw';
import { projectCandles } from '../src/components/chart/dataTransforms';
import {
  addUtcDaysStr as shift, utcDaysSinceGenesis as day, empiricalQuantile as q,
  circularBlockBootstrapMeanDiff as bootstrap, holmAdjust, winklerScoreLog, pinballLossLog,
} from '../src/lib/btcStructuralBands';

const assets = { btc, gold, sp500 };
const mean = (values: number[]) => values.reduce((s, v) => s + v, 0) / values.length;
const pct = (v: number) => (v * 100).toFixed(1) + '%';
const fmt = (v: number) => Number.isFinite(v) ? v.toFixed(5) : '—';
const lines: string[] = [];
const inputs: string[] = [];
const z = normalQuantile(.9);
const checks: { name: string; candidate: number; control: number; early: number; late: number;
  ci: ReturnType<typeof bootstrap> | null }[] = [];

type Origin = {
  date: string; target: string; spot: number; actual: number; median: number;
  lo: number; hi: number; up: number; sigma: number; drift: number; conflict: boolean; stress: boolean;
};

function replay(id: keyof typeof assets, rows: OHLCVData[], h: number): Origin[] {
  const out: Origin[] = [];
  for (let i = 1000; i < rows.length; i++) {
    const { date, close: spot } = rows[i];
    if (date < '2015' || new Date(date).getUTCDay() !== 5) continue;
    const target = shift(date, h);
    if (date > '2026-11-20' || target > rows.at(-1)!.date) break;
    const history = rows.slice(0, i + 1);
    const generic = id === 'btc' ? null : buildGenericModelInputs(id, history, h, vix.filter(r => r.date <= date));
    const f = generic ? computeGenericProbabilityForecast(history, h, generic.modelInputs, generic.calibrationLabel)
      : computeProbabilityForecast(history, h);
    assert(f && f.targetDate === target && f.q10 > 0 && f.q10 < f.median && f.median < f.q90);
    if (id === 'btc') assert.equal(distributionForHorizon(h).kind, 'lognormal');
    let t = i;
    while (t + 1 < rows.length && rows[t + 1].date <= target) t++;
    assert(t > i && day(target) - day(rows[t].date) <= (id === 'btc' ? 0 : 4));
    out.push({
      date, target, spot, actual: rows[t].close, median: f.median, lo: f.q10, hi: f.q90, up: f.probabilityUp,
      sigma: Math.log(f.q90 / f.q10) / (2 * z),
      drift: Math.log(spot / rows[0].close) * h / (day(date) - day(rows[0].date)),
      conflict: (spot - rows[i - 21].close) * (spot - rows[i - 126].close) < 0,
      stress: spot <= .85 * Math.max(...history.slice(-30).map(r => r.close)),
    });
  }
  return out;
}

function disjoint(rows: Origin[]) {
  let end = '', n = 0;
  for (const row of rows) if (row.date > end) { end = row.target; n++; }
  return n;
}

function compare(name: string, h: number, rows: Origin[], candidate: number[], controls: Record<string, number[]>) {
  assert(rows.length && rows.length === candidate.length && candidate.every(Number.isFinite));
  for (const [label, control] of Object.entries(controls)) {
    assert(control.length === rows.length && control.every(Number.isFinite));
    const diff = control.map((v, i) => v - candidate[i]);
    const era = (early: boolean) => mean(diff.filter((_, i) => (rows[i].date < '2022') === early));
    checks.push({ name: name + ' / ' + label, candidate: mean(candidate), control: mean(control),
      early: era(true), late: era(false), ci: h === 1825 ? null : bootstrap(diff, Math.max(8, Math.ceil(h / 7))) });
  }
}

function crash(history: Origin[], rows: Origin[]) {
  const event = (o: Origin) => Number(o.actual <= .8 * o.spot);
  const prob = (o: Origin, scale: number) => {
    const gap = Math.log(.8 * o.spot / o.median);
    return normalCdf(gap / (o.sigma * (gap < 0 && o.stress ? scale : 1)));
  };
  const loss = (scale: number) => rows.map(o => (prob(o, scale) - event(o)) ** 2);
  const frequency = rows.map(o => {
    const past = history.filter(r => r.target < o.date);
    assert(past.length >= 100);
    return (mean(past.map(event)) - event(o)) ** 2;
  });
  compare('BTC crash', 30, rows, loss(1.25), { shipped: loss(1), frequency });
  const events = rows.filter(event), alerts = rows.filter(o => o.stress);
  lines.push('## BTC crash warning', '',
    `Of ${rows.length} origins, ${events.length} ended down at least 20% (${disjoint(events)} non-overlapping). The drawdown flag fired ${alerts.length} times, including ${alerts.filter(event).length} hits. It missed ${events.filter(o => !o.stress).length} crash targets.`, '');
  for (const scale of [1, 1.25]) {
    const lower = (o: Origin) => o.median * (o.lo / o.median) ** (o.stress ? scale : 1);
    lines.push(`- ${scale}× downside width on flagged dates. Overall lower-decile loss ${fmt(mean(rows.map(o => pinballLossLog(lower(o), o.actual, .1))))}, misses ${rows.filter(o => o.actual < lower(o)).length}. Mean crash probability on flagged dates ${pct(mean(alerts.map(o => prob(o, scale))))}.`);
  }
}

function bands(name: string, h: number, history: Origin[], rows: Origin[]) {
  const loss = (o: Origin, l: number, u: number) => winklerScoreLog(l, u, o.actual, .2);
  const counts = [0, 0];
  const empirical: number[] = [];
  const candidate = rows.map(o => {
    const past = history.filter(p => p.target < o.date).slice(-104);
    assert.equal(past.length, 104);
    const errors = past.map(p => Math.log(p.actual / p.median) / p.sigma);
    const returns = past.map(p => Math.log(p.actual / p.spot));
    empirical.push(loss(o, o.spot * Math.exp(q(returns, .1)), o.spot * Math.exp(q(returns, .9))));
    const lower = o.median * Math.exp(Math.min(0, (q(errors, .1) - z) / 2) * o.sigma);
    const upper = o.median * Math.exp(Math.max(0, (q(errors, .9) + z) / 2) * o.sigma);
    assert(lower < upper);
    counts[0] += Number(o.actual >= o.lo && o.actual <= o.hi);
    counts[1] += Number(o.actual >= lower && o.actual <= upper);
    return loss(o, lower, upper);
  });
  compare(name + ' bands', h, rows, candidate, { shipped: rows.map(o => loss(o, o.lo, o.hi)), empirical });
  return counts.map(n => pct(n / rows.length));
}

function medians(id: string, name: string, h: number, rows: Origin[]) {
  const short = h < 365;
  const forecast = (o: Origin) => short && !o.conflict ? o.median : Math.sqrt(o.spot * o.median);
  const errors = (predict: (o: Origin) => number) => rows.map(o => Math.abs(Math.log(o.actual / predict(o))));
  const controls = {
    shipped: errors(o => o.median), flat: errors(o => o.spot),
    ...(!short && { drift: errors(o => o.spot * Math.exp(o.drift)) }),
  };
  compare(name + (short ? ' trend' : ' shrink'), h, rows, errors(forecast), controls);
  if (!short && id === 'btc') {
    const taper = errors(o => {
      const t = day(o.date);
      const change = POWER_LAW_CONFIG.base.exponent * (h / (t + h) - Math.log1p(h / t));
      assert(change < 0);
      return o.median * Math.exp(change);
    });
    compare(name + ' taper', h, rows, taper, controls);
  }
  if (!short) return [];
  const brier = (p: (o: Origin) => number) => fmt(mean(rows.map(o => (p(o) - Number(o.actual > o.spot)) ** 2)));
  return [brier(o => o.up), brier(o => {
    if (!o.conflict) return o.up;
    const p = normalCdf(Math.log(forecast(o) / o.spot) / o.sigma);
    return id === 'btc' ? p : Math.min(.99, Math.max(.01, p));
  })];
}

function rebounds() {
  const floor = (i: number) => floorPowerLawPrice(day(btc[i].date));
  const near = (i: number) => btc[i].close <= 1.1 * floor(i);
  const hit = (origin: number, path: {close: number}[]) => path.some(p => p.close >= 1.15 * origin);
  const outcome = (i: number) => hit(btc[i].close, btc.slice(i + 1, i + 31));
  const episodes: number[] = [];
  for (let i = 1; i < btc.length; i++) {
    if (btc[i].date >= '2014' && near(i) && !near(i - 1) && i - (episodes.at(-1) ?? -100) >= 90) episodes.push(i);
  }
  lines.push('', '## BTC floor episodes', '',
    'A hit is a close at least 15% above entry within 30 days. The year column uses all matured windows in that entry year. Chart paths share identical seeds. Pending events are excluded from realized rates.', '',
    '| Entry | Price | Hit | Day 30 return | Year hit rate | Chart hit with / without clamp |',
    '|---|---:|---|---:|---:|---|');
  const reference: number[] = [], observed: number[] = [], terminal: number[] = [];
  function simulate(i: number) {
    const history = btc.slice(0, i + 1);
    const future = processRealData(history, 30, 1.96).filter(r => r.isForecast);
    const on = projectCandles(history, future, true), off = projectCandles(history, future, false);
    assert.equal(on.length, 30);
    assert.equal(on[0].time, shift(btc[i].date, 1));
    assert(on.every((p, k) => p.close >= future[k].floorPriceModel));
    return { on, off };
  }
  for (const i of episodes) {
    const { date, close } = btc[i];
    const { on, off } = simulate(i);
    let result = 'pending | — | —';
    if (i + 30 < btc.length) {
      const matched = btc.flatMap((r, j) => j + 30 < btc.length && r.date.slice(0, 4) === date.slice(0, 4) ? [Number(outcome(j))] : []);
      reference.push(mean(matched));
      observed.push(Number(outcome(i)));
      terminal.push(btc[i + 30].close / close - 1);
      result = `${outcome(i)} | ${pct(terminal.at(-1)!)} | ${pct(mean(matched))}`;
    }
    lines.push(`| ${date} | ${close} | ${result} | ${hit(close, on)} / ${hit(close, off)} |`);
  }
  lines.push('', `${observed.length} completed episodes. Hit rate ${pct(mean(observed))} versus ${pct(mean(reference))} same-year average. Median day-30 return ${pct(q(terminal, .5))}.`);
  const breach = btc.findIndex((r, i) => r.date >= '2014' && r.close < floor(i));
  if (breach >= 0) {
    const realized = btc.slice(breach + 1, breach + 31);
    const { date, close } = btc[breach];
    const peak = Math.max(...realized.map(r => r.close));
    lines.push('', `First close below the line since 2014: ${date} at $${close}. Maximum closing gain over ${realized.length} available days: ${pct(peak / close - 1)}. Full 30-day target: ${shift(date, 30)}.`);
  }
  const last = btc.length - 1;
  const { on, off } = simulate(last);
  lines.push('', `For the ${btc[last].date} snapshot at $${btc[last].close}, next simulated close with floor enforcement was $${on[0].close.toFixed(2)} versus $${off[0].close.toFixed(2)} without. This is a projection, not a recorded outcome.`);
}

const summary: string[] = [];
for (const [id, rows] of Object.entries(assets)) {
  rows.forEach((r, i) => assert(r.close > 0 && (!i || (id === 'btc' ? shift(rows[i - 1].date, 1) === r.date : rows[i - 1].date < r.date))));
  inputs.push(`- ${id} · ${rows.length} closes through ${rows.at(-1)!.date} · SHA-256 of parsed JSON ${createHash('sha256').update(JSON.stringify(rows)).digest('hex')}`);
  for (const h of [30, 90, 180, 365, 730, 1825]) {
    const history = replay(id as keyof typeof assets, rows, h);
    const origins = history.filter(o => h >= 365 || o.date >= '2019');
    const name = id + ' ' + h + 'd';
    if (id === 'btc' && h === 30) crash(history, origins);
    const coverage = h < 365 ? bands(name, h, history, origins) : [];
    const brier = medians(id, name, h, origins);
    summary.push(`| ${name} | ${origins.length} | ${disjoint(origins)} | ${coverage.join(' / ') || '—'} | ${h < 365 ? brier.join(' / ') : '—'} |`);
  }
}
rebounds();
const primary = checks.flatMap(c => c.ci ? [c.ci.pOneSided] : []);
assert.equal(primary.length, 62);
assert.equal(checks.length, 74);
const adjusted = holmAdjust(primary);
let index = 0;
lines.push('', '## Sampling and calibration', '',
  '| Market | Origins | Disjoint | 80% coverage shipped / adaptive | Brier shipped / trend |',
  '|---|---:|---:|---:|---:|', ...summary, '', '## Paired comparisons', '',
  'Gain is the percentage reduction in loss. Positive differences favor the candidate. The last two columns of differences separate origins before 2022 from later origins.', '',
  '| Candidate / control | Loss | Control loss | Gain | 95% difference interval | Early Δ | Late Δ | Holm p |',
  '|---|---:|---:|---:|---:|---:|---:|---:|');
checks.forEach(({ name, candidate, control, early, late, ci }) => {
  const interval = ci ? `[${fmt(ci.lower95)}, ${fmt(ci.upper95)}]` : '—';
  const p = ci ? adjusted[index++].toFixed(4) : '—';
  lines.push(`| ${name} | ${fmt(candidate)} | ${fmt(control)} | ${pct(1 - candidate / control)} | ${interval} | ${fmt(early)} | ${fmt(late)} | ${p} |`);
});
console.log([...inputs, '', ...lines].join('\n'));
