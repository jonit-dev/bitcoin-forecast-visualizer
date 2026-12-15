# Forecast audit · December 15, 2026

**Keep the current forecasts while testing better downside ranges for BTC and weaker directional assumptions for the ETFs.** Neither interval method passed. The retrospective results overstate what the app has demonstrated live.

1. BTC's 30-day median reduced recent mean absolute log error by 8.4% versus a flat price, but just 5 of 13 outcomes landed inside the central 80% range. The 90 and 180-day ranges also missed too often historically. Widening the 90-day interval raised coverage from 66.4% to 77.9%, but score gains reversed after 2021. Test an asymmetric downside adjustment next.
2. GLD and VOO 30-day medians increased recent error by 16.2% and 49.0%. Their up probabilities also lost to a constant 50% across all three short horizons in this small recent sample. Test a partial pull toward a flat median with probabilities recalculated from the resulting distribution.
3. The VOO 180-day blend improved interval score by 12.3% against the app and 9.2% against historical returns. Only this blend cleared both effect thresholds. Its interval against historical returns includes zero. Adjusted p-values were .403 and 1.000 across both screens. Recheck with rolling historical refits before considering any live use.
4. Separate the structural floor from actual forecast odds. BTC projected candle closes are forced above the floor in projectCandles. That assumption cannot establish the probability of a rebound. The summary labeled “Scenario range” always uses q10 and q90 even if chart confidence is 95%. The summary API also exposes fixed quantiles regardless of requested confidence. Label the range explicitly or use matching bounds.

## Inputs and limits

The [registered protocol](../experiments-backlog.md#2026-12-15--cross-asset-forecast-audit-and-historical-return-blend) defines both screens. Use the local BTC, GLD, VOO and VIX histories and shipped model artifacts at commit 992613e5d5c50ede5cc7fe7739f0ec6b242c35db through November 20. Only scoring targets use the appended [BTC](https://finance.yahoo.com/quote/BTC-USD/history/), [GLD](https://finance.yahoo.com/quote/GLD/history/) and [VOO](https://finance.yahoo.com/quote/VOO/history/) Yahoo Finance closes, rounded to cents through December 14. December 15 is excluded. The attached replay freezes those closes. Daily UTC dates use the last available session on or before each calendar target. Price inputs end at each Friday close. The trailing benchmark uses returns only once their full calendar horizon has elapsed.

This is a replay of today's code. VOO residual weights and GLD annual ridge weights were trained later than many replay origins. BTC parameters benefit from hindsight, and historical macro data can include revisions. After August 14 there are only 4–14 recent origins per asset through 90 days. Overlapping targets share market shocks. The ten-year window has fewer than two years of origin dates and no independent decade replications. Long-horizon percentages cannot be read as live accuracy. No trading returns, execution costs or portfolio decisions are modeled.

## Replay results

All costs use natural logs. Median gain is the reduction in mean absolute log error versus carrying the last close forward. A negative gain favors a flat price. The Brier score averages squared errors of predicted up probabilities, with 0.25 for 50% every time. Coverage counts observations within q10–q90. The recent group includes Friday origins after August 14, 2026, the training cutoff recorded in the VOO and GLD 1Y artifacts. A dash means no matured targets.

| Asset | Days | Origins | Median gain | Brier | 80% coverage | Recent n | Recent median gain | Recent Brier | Recent coverage |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| BTC-USD | 7 | 412 | +1.3% | 0.242 | 85.9% | 14 | +3.8% | 0.224 | 85.7% |
| BTC-USD | 14 | 412 | +1.6% | 0.235 | 82.3% | 14 | +6.1% | 0.206 | 78.6% |
| BTC-USD | 30 | 411 | +7.3% | 0.228 | 77.4% | 13 | +8.4% | 0.251 | 38.5% |
| BTC-USD | 90 | 402 | +16.3% | 0.189 | 66.4% | 4 | +58.8% | 0.007 | 50.0% |
| BTC-USD | 180 | 389 | +35.0% | 0.142 | 67.4% | — | — | — | — |
| BTC-USD | 365 | 363 | +60.9% | 0.051 | 74.9% | — | — | — | — |
| BTC-USD | 730 | 520 | +72.1% | 0.047 | 80.4% | — | — | — | — |
| BTC-USD | 1825 | 363 | +89.6% | 0.018 | 92.3% | — | — | — | — |
| BTC-USD | 3650 | 103 | +97.6% | 0.000 | 100.0% | — | — | — | — |
| GLD | 7 | 397 | +1.0% | 0.247 | 82.9% | 14 | -4.0% | 0.265 | 78.6% |
| GLD | 14 | 397 | +1.5% | 0.245 | 81.4% | 14 | -8.0% | 0.278 | 71.4% |
| GLD | 30 | 396 | +2.2% | 0.242 | 81.3% | 13 | -16.2% | 0.311 | 92.3% |
| GLD | 90 | 387 | +5.1% | 0.230 | 83.2% | 4 | -23.7% | 0.437 | 0.0% |
| GLD | 180 | 376 | +11.2% | 0.227 | 77.4% | — | — | — | — |
| GLD | 365 | 351 | +52.6% | 0.111 | 89.2% | — | — | — | — |
| GLD | 730 | 503 | +14.5% | 0.194 | 72.2% | — | — | — | — |
| GLD | 1825 | 350 | +41.0% | 0.099 | 87.1% | — | — | — | — |
| GLD | 3650 | 98 | +31.9% | 0.073 | 49.0% | — | — | — | — |
| VOO | 7 | 397 | +2.6% | 0.244 | 77.3% | 14 | -6.0% | 0.285 | 71.4% |
| VOO | 14 | 397 | +7.9% | 0.228 | 82.4% | 14 | -13.8% | 0.317 | 71.4% |
| VOO | 30 | 396 | +14.7% | 0.215 | 82.6% | 13 | -49.0% | 0.363 | 69.2% |
| VOO | 90 | 387 | +33.6% | 0.175 | 85.5% | 4 | -50.8% | 0.520 | 0.0% |
| VOO | 180 | 376 | +21.8% | 0.190 | 79.8% | — | — | — | — |
| VOO | 365 | 351 | +50.7% | 0.139 | 85.5% | — | — | — | — |
| VOO | 730 | 503 | +55.8% | 0.023 | 93.6% | — | — | — | — |
| VOO | 1825 | 350 | +81.8% | 0.001 | 99.4% | — | — | — | — |
| VOO | 3650 | 98 | +90.7% | 0.000 | 100.0% | — | — | — | — |

## Interval comparisons

The score is log width plus ten times the log distance outside the range, zero extra inside. A lower score rewards tight intervals while penalizing misses. Each pair lists comparisons against production first and empirical returns second. Positive gains favor the candidate. Intervals are paired 95% circular block bootstrap limits for the difference in mean scores, control minus candidate. One-sided p-values use Holm correction across both screens. Gains by era compare against production. Years refer to origins.

| Asset | Days | Method | Coverage | Gain vs controls | Gain 2019–21 / 2022+ | 95% limits vs controls | Adjusted p |
|---|---:|---|---:|---:|---:|---|---:|
| BTC-USD | 7 | Blend | 86.4% | -0.5% / +2.1% | +0.7% / -1.4% | [-0.0066, 0.0044] / [0.0011, 0.0113] | 1.000 / 0.397 |
| BTC-USD | 7 | Widen | 85.9% | -0.2% / +2.3% | -0.4% / +0.0% | [-0.0013, 0.0001] / [-0.0035, 0.0173] | 1.000 / 1.000 |
| BTC-USD | 14 | Blend | 84.0% | -0.8% / +3.0% | +2.1% / -3.5% | [-0.0151, 0.0087] / [0.0019, 0.0250] | 1.000 / 0.391 |
| BTC-USD | 14 | Widen | 82.3% | -0.4% / +3.4% | -0.8% / -0.1% | [-0.0039, -0.0001] / [-0.0081, 0.0377] | 1.000 / 1.000 |
| BTC-USD | 30 | Blend | 81.5% | -2.5% / +6.7% | +3.4% / -8.7% | [-0.0450, 0.0165] / [0.0170, 0.0726] | 1.000 / 0.014 |
| BTC-USD | 30 | Widen | 78.8% | -1.1% / +7.9% | -1.5% / -0.7% | [-0.0157, 0.0013] / [-0.0057, 0.1114] | 1.000 / 1.000 |
| BTC-USD | 90 | Blend | 80.1% | -3.3% / +19.3% | +8.7% / -20.3% | [-0.1679, 0.1150] / [0.1891, 0.3182] | 1.000 / 0.014 |
| BTC-USD | 90 | Widen | 77.9% | +2.8% / +24.0% | +5.6% / -1.2% | [-0.0810, 0.1525] / [0.1584, 0.4862] | 1.000 / 0.054 |
| BTC-USD | 180 | Blend | 79.4% | -18.6% / +30.4% | +10.9% / -72.6% | [-0.5711, 0.1576] / [0.4206, 0.9337] | 1.000 / 0.027 |
| BTC-USD | 180 | Widen | 77.4% | -1.2% / +40.7% | +2.8% / -8.4% | [-0.1899, 0.1621] / [0.4065, 1.3503] | 1.000 / 0.079 |
| BTC-USD | 365 | Blend | 92.0% | -29.7% / +40.4% | +6.1% / -122.1% | [-0.8830, 0.3941] / [0.8141, 1.5037] | 1.000 / 0.014 |
| BTC-USD | 365 | Widen | 81.8% | -6.0% / +51.3% | -0.7% / -19.7% | [-0.4135, 0.2772] / [0.8223, 1.9050] | 1.000 / 0.014 |
| GLD | 7 | Blend | 80.6% | +0.8% / +2.7% | +0.2% / +1.1% | [-0.0009, 0.0022] / [0.0005, 0.0044] | 1.000 / 0.750 |
| GLD | 7 | Widen | 82.9% | -0.0% / +2.0% | -0.1% / +0.0% | [-0.0001, 0.0000] / [-0.0013, 0.0050] | 1.000 / 1.000 |
| GLD | 14 | Blend | 78.6% | +0.5% / +3.7% | -0.1% / +0.8% | [-0.0021, 0.0032] / [0.0007, 0.0087] | 1.000 / 1.000 |
| GLD | 14 | Widen | 81.4% | -0.1% / +3.1% | -0.0% / -0.1% | [-0.0003, 0.0000] / [-0.0018, 0.0100] | 1.000 / 1.000 |
| GLD | 30 | Blend | 76.8% | -1.0% / +5.6% | +0.3% / -1.6% | [-0.0068, 0.0032] / [0.0017, 0.0179] | 1.000 / 0.972 |
| GLD | 30 | Widen | 81.3% | -0.4% / +6.1% | -0.1% / -0.7% | [-0.0015, -0.0000] / [-0.0019, 0.0237] | 1.000 / 1.000 |
| GLD | 90 | Blend | 74.2% | -4.3% / +10.9% | +3.4% / -8.2% | [-0.0344, 0.0046] / [0.0115, 0.0664] | 1.000 / 0.707 |
| GLD | 90 | Widen | 83.7% | +0.9% / +15.3% | +0.0% / +1.3% | [0.0000, 0.0060] / [0.0087, 0.1050] | 1.000 / 1.000 |
| GLD | 180 | Blend | 66.8% | -9.3% / +16.9% | +4.3% / -16.2% | [-0.0983, 0.0070] / [0.0288, 0.1630] | 1.000 / 0.320 |
| GLD | 180 | Widen | 77.4% | +0.2% / +24.1% | -0.3% / +0.4% | [-0.0012, 0.0037] / [0.0250, 0.2610] | 1.000 / 1.000 |
| GLD | 365 | Blend | 67.5% | -12.4% / +38.7% | -4.8% / -18.2% | [-0.1931, 0.0574] / [0.0302, 0.7541] | 1.000 / 1.000 |
| GLD | 365 | Widen | 89.2% | -1.3% / +44.8% | -2.5% / -0.3% | [-0.0141, -0.0001] / [-0.0267, 0.9276] | 1.000 / 1.000 |
| VOO | 7 | Blend | 78.8% | -3.9% / +8.3% | -7.7% / -1.5% | [-0.0075, -0.0002] / [0.0040, 0.0123] | 1.000 / 0.091 |
| VOO | 7 | Widen | 80.4% | -0.0% / +11.7% | -0.1% / +0.0% | [-0.0009, 0.0009] / [0.0046, 0.0194] | 1.000 / 0.661 |
| VOO | 14 | Blend | 80.4% | -2.9% / +8.4% | -4.8% / -1.5% | [-0.0066, 0.0005] / [0.0044, 0.0185] | 1.000 / 0.492 |
| VOO | 14 | Widen | 82.6% | -0.2% / +10.8% | -0.0% / -0.3% | [-0.0007, 0.0002] / [0.0042, 0.0243] | 1.000 / 0.707 |
| VOO | 30 | Blend | 82.3% | +1.9% / +7.1% | -1.1% / +3.9% | [-0.0048, 0.0114] / [0.0024, 0.0255] | 1.000 / 1.000 |
| VOO | 30 | Widen | 83.3% | -1.7% / +3.7% | -1.6% / -1.7% | [-0.0054, -0.0002] / [-0.0099, 0.0252] | 1.000 / 1.000 |
| VOO | 90 | Blend | 85.8% | +4.0% / +13.3% | +6.3% / +2.1% | [-0.0020, 0.0243] / [0.0124, 0.0743] | 1.000 / 0.869 |
| VOO | 90 | Widen | 85.5% | -2.5% / +7.4% | -4.3% / -1.0% | [-0.0128, -0.0016] / [-0.0097, 0.0550] | 1.000 / 1.000 |
| VOO | 180 | Blend | 81.6% | +12.3% / +9.2% | +17.6% / +7.5% | [0.0136, 0.0874] / [-0.0237, 0.1076] | 0.403 / 1.000 |
| VOO | 180 | Widen | 83.0% | -7.9% / -11.7% | -10.7% / -5.2% | [-0.0748, 0.0109] / [-0.1001, 0.0096] | 1.000 / 1.000 |
| VOO | 365 | Blend | 79.2% | -3.7% / +25.0% | +4.4% / -13.4% | [-0.0763, 0.0398] / [0.0568, 0.3353] | 1.000 / 1.000 |
| VOO | 365 | Widen | 85.8% | -8.1% / +21.8% | +0.0% / -17.8% | [-0.0823, -0.0002] / [0.0233, 0.2994] | 1.000 / 1.000 |

## Validation and reproduction

The second replay reproduced the first screen’s scores and all 36 bootstrap comparisons exactly. An independent review checked the first screen against the registered rules. All 51 tests passed with `npm test -- src/lib/__tests__/{csrV1,forecastInterval,gold365V2,goldLongAnchor,marketForecastChannel,volTermStructure}.test.ts`. No runtime change, deployment or production promotion backtest. Reserve new origins from Dec 15 for blinded confirmation. Record forecasts before outcomes for each asset and compare only after sufficient independent observations.

Run from the repository root. The replay checks date ordering, target alignment, quantiles, maturity, training length and comparison count. Output contains unrounded summary rows and paired bootstrap statistics in table order.

```sh
node_modules/.bin/tsx -e "$(sed -n '/^\x60\x60\x60ts$/,/^\x60\x60\x60$/p' docs/reports/results/cross-asset-audit-2026-12-15.md | sed '1d;$d')"
```

```ts
const extra={"VOO": [["2026-11-23", 663.91], ["2026-11-24", 660.71], ["2026-11-25", 658.87], ["2026-11-27", 669.79], ["2026-11-30", 672.84], ["2026-12-01", 679.33], ["2026-12-02", 679.17], ["2026-12-03", 679.48], ["2026-12-04", 669.37], ["2026-12-07", 662.89], ["2026-12-08", 665.88], ["2026-12-09", 666.08], ["2026-12-10", 646.73], ["2026-12-11", 648.43], ["2026-12-14", 641.02]], "GLD": [["2026-11-23", 333.02], ["2026-11-24", 325.45], ["2026-11-25", 327.45], ["2026-11-27", 334.4], ["2026-11-30", 332.15], ["2026-12-01", 330.62], ["2026-12-02", 335.41], ["2026-12-03", 342.82], ["2026-12-04", 346.91], ["2026-12-07", 346.38], ["2026-12-08", 344.61], ["2026-12-09", 352.71], ["2026-12-10", 338.14], ["2026-12-11", 340.79], ["2026-12-14", 335.36]], "BTC-USD": [["2026-11-21", 60094.09], ["2026-11-22", 61161.91], ["2026-11-23", 61210.98], ["2026-11-24", 59747.77], ["2026-11-25", 60378.2], ["2026-11-26", 60494.71], ["2026-11-27", 59866.37], ["2026-11-28", 59321.42], ["2026-11-29", 59959.48], ["2026-11-30", 59535.66], ["2026-12-01", 59621.58], ["2026-12-02", 58867.99], ["2026-12-03", 52760.89], ["2026-12-04", 45358.29], ["2026-12-05", 43018.34], ["2026-12-06", 46408.95], ["2026-12-07", 47403.43], ["2026-12-08", 47297.52], ["2026-12-09", 50420.13], ["2026-12-10", 46876.63], ["2026-12-11", 46930.45], ["2026-12-12", 47602.06], ["2026-12-13", 47585.77], ["2026-12-14", 45696.64]]}
import assert from 'node:assert/strict'
import btc from './src/data/btc-history.json'
import voo from './src/data/voo-history.json'
import gld from './src/data/gld-history.json'
import vix from './src/data/vix-history.json'
import {computeProbabilityForecast} from './src/lib/data'
import {buildGenericModelInputs,computeGenericProbabilityForecast} from './src/lib/marketForecast'
import {empiricalQuantile as q,addUtcDaysStr as shift,winklerScoreLog as score,circularBlockBootstrapMeanDiff as boot,holmAdjust} from './src/lib/btcStructuralBands'
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length
const pct=(a,b)=>100*(1-a/b)
const result=[],tests=[]
for(const [id,source] of [['BTC-USD',btc],['GLD',gld],['VOO',voo]]){
 const hist=source.filter(r=>r.date<='2026-11-20')
 const rows=hist.concat(extra[id].map(([date,close])=>({date,close})))
 rows.forEach(({date,close},i)=>assert(close>0&&(!i||date>rows[i-1].date)))
 assert.equal(rows.at(-1).date,'2026-12-14')
 for(const h of [7,14,30,90,180,365,730,1825,3650]){
  const obs=[],returns=[],errors=[]
  let k=0,l=0
  for(let i=0;i<hist.length;i++){
   const {date,close}=rows[i],target=shift(date,h)
   if(target>rows.at(-1).date)break
   // Only completed returns, with the same last-close convention as the target.
   while(k<i && shift(rows[k].date,h)<=date){
    const end=shift(rows[k].date,h)
    while(rows[l+1]?.date<=end)l++
    returns.push({end:rows[l].date,x:Math.log(rows[l].close/rows[k].close)})
    k++
   }
   if(i<999||date<'2015'||new Date(date).getUTCDay()!==5)continue
   let t=i
   while(rows[t+1]?.date<=target)t++
   assert(rows[t].date<=target&&(!rows[t+1]||rows[t+1].date>target))
   const y=rows[t].close, past=hist.slice(0,i+1)
   let f
   if(id==='BTC-USD')f=computeProbabilityForecast(past,h)
   else{
    const {modelInputs,calibrationLabel}=buildGenericModelInputs(id==='GLD'?'gold':'sp500',past,h,vix.filter(r=>r.date<=date))
    f=computeGenericProbabilityForecast(past,h,modelInputs,calibrationLabel)
   }
   assert(f.targetDate===target&&f.q10<f.median&&f.median<f.q90)
   const bounds=[[f.q10,f.q90]]
   if(h<=365){
    const cutoff=shift(date,-1095)
    assert(returns.at(-1).end<=date)
    const r=returns.filter(v=>v.end>cutoff).map(v=>v.x)
    assert(r.length>600)
    const emp=[.1,.9].map(p=>close*Math.exp(q(r,p)))
    bounds.push(emp,emp.map((v,m)=>Math.sqrt(v*bounds[0][m])))
   }
   if(h<=365){
    const settled=errors.filter(e=>e.target<date).slice(-104)
    const gap=Math.log(y/f.median)
    const width=Math.abs(Math.log((gap<0?f.q10:f.q90)/f.median))
    errors.push({target,z:Math.abs(gap)/width})
    if(date<'2019')continue
    assert.equal(settled.length,104)
    const scale=Math.max(1,q(settled.map(e=>e.z),.8))
    bounds.push(bounds[0].map(b=>f.median*Math.exp(Math.log(b/f.median)*scale)))
   }
   obs.push({date,ae:Math.abs(Math.log(y/f.median)),flat:Math.abs(Math.log(y/close)),bs:(f.probabilityUp-Number(y>close))**2,
    loss:bounds.map(([a,b])=>score(a,b,y,.2)),cov:bounds.map(([a,b])=>Number(y>=a&&y<=b)),label:f.calibrationLabel})
  }
  if(!obs.length)continue
  const summary=a=>{
   if(!a.length)return null
   const m=fn=>avg(a.map(fn))
   const loss=a[0].loss.map((_,j)=>m(o=>o.loss[j]))
   return {n:a.length,ae:m(o=>o.ae),flat:m(o=>o.flat),skill:pct(m(o=>o.ae),m(o=>o.flat)),bs:m(o=>o.bs),cov:a[0].cov.map((_,j)=>100*m(o=>o.cov[j])),loss,gain:h<=365?[2,3].flatMap(c=>loss.slice(0,2).map(v=>pct(loss[c],v))):[]}
  }
  if(h<=365)for(const c of [2,3])for(const u of [0,1])tests.push(boot(obs.map(o=>o.loss[u]-o.loss[c]),Math.max(8,Math.ceil(h/7))))
  result.push({id,h,all:summary(obs),early:summary(obs.filter(o=>o.date<'2022')),late:summary(obs.filter(o=>o.date>='2022')),recent:summary(obs.filter(o=>o.date>'2026-08-14')),labels:[...new Set(obs.map(o=>o.label))]})
 }
}
assert.equal(tests.length,72)
console.log(JSON.stringify({result,tests,p:holmAdjust(tests.map(t=>t.pOneSided))}))
```
