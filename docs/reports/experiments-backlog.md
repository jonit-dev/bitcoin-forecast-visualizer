# Bitcoin Forecaster Experiments Backlog

Purpose: canonical project log for BTC forecast research experiments, results, rerun criteria, and follow-up ideas. Use this instead of storing project-specific experiment outcomes in Hermes skills.

Hard rule: do not implement product/UI/forecast changes from an experiment unless it finds a positive, validated signal. Lucky, tiny-sample, overlapping-label, or statistically non-significant results stay as research notes only.

## Protocol

For each experiment, record:

- Date
- Status: `planned`, `running`, `completed`, `rejected`, `needs-rerun`
- Hypothesis
- Data/source changes
- Validation setup
- Report artifacts
- Result/verdict
- Rerun criteria
- Next better experiment

Skills may reference this file as the place to read/write experiment history, but should keep only reusable methodology and source patterns.

---

## 2026-07-10 — Yellow forecast-path horizon prefix stability

Status: `completed — prefix invariant passed; statistical gate needs more data; report-only`

### Hypothesis

The yellow stochastic forecast path can be made consistent across horizon changes by deriving its random stream from stable forecast identity—asset, origin, data/configuration version, generator method, and trace index—while using horizon only as the requested sequence length. Then a longer horizon will extend the shorter path instead of redrawing it, without smoothing the path or degrading its statistical properties.

### Data/source changes

None. Use checked-in BTC, VOO, and GLD histories. No source, median model, interval model, channel model, heatmap model, or external data change is authorized.

### Validation setup

- PRD: `docs/PRDs/YELLOW_LINE_HORIZON_PREFIX_STABILITY.md`.
- Baseline diagnosis: BTC seeds stochastic traces with `horizon * 131`; S&P 500/gold use `horizon * 97`; gold also selects a primary trace by scoring the entire requested horizon. These mechanisms make shared prefixes horizon-dependent.
- Candidate: versioned per-trace seeds derived without horizon, stable per-trace/day random consumption, and a gold primary-selection rule based on a frozen fixed prefix or trace identity.
- Compare supported pairs including at least 30→90, 90→180, and 180→365 days across rolling origins for all three assets.
- Primary invariant: zero mismatched dates or primary-trace values in the shared prefix, within `1e-12` relative tolerance, regardless of navigation order or direct generation.
- Safety metrics: terminal q10/q50/q90 pinball, 80/90/95 coverage, NLL where defined, drawdown depth/duration, realized volatility, sign-change rate, tails, residual autocorrelation, absolute-return autocorrelation, support breaches, continuity, and invalid values.
- Promotion requires prefix invariance plus statistical non-inferiority under the v2.12 path tolerances, no more than 2 percentage points of coverage loss, no material pinball/NLL regression, and passing `npm run backtest`, `npm run backtest:market`, tests, typecheck, build, E2E, and manual visual review.
- Verdicts are asset-specific. A BTC pass cannot enable S&P 500 or gold, and vice versa.

### Report artifacts

- Planning artifact: `docs/PRDs/YELLOW_LINE_HORIZON_PREFIX_STABILITY.md`.
- Baseline artifacts: `docs/reports/results/forecast-path-prefix-baseline-2026-07-10.md` and `.json`.
- Candidate artifacts: `docs/reports/results/forecast-path-prefix-candidate-2026-07-10.md` and `.json`.
- Reproduction: `npm run analyze:forecast-path-stability -- --baseline` and `npm run analyze:forecast-path-stability -- --candidate prefix-stable-v1`.

### Result / verdict

Verdict: `needs-more-data`; keep production routing on the baseline generator. The baseline report reproduces shared-prefix mismatches for BTC, S&P 500, and gold across 30→90, 90→180, and 180→365. The frozen `prefix-stable-v1` candidate records zero mismatches for all nine asset/pair comparisons and uses per-trace identity seeds plus a 14-day gold selection window. This proves the invariance property, but the current artifact evaluates one origin per asset and does not establish rolling-origin terminal distribution, coverage, pinball/NLL, drawdown, volatility, tail, or autocorrelation non-inferiority. Phase 3 runtime enablement is therefore prohibited; the candidate remains reachable only through an explicit report/test option.

### Rerun criteria

Rerun `prefix-stable-v1` on a pre-registered rolling-origin cohort with the full v2.12 path diagnostics and applicable backtests. Otherwise rerun only for a new generator version, a materially changed accepted path model, a new origin/data cohort, or a distinct pre-registered selection mechanism. Do not tune seeds or gold selection windows against already-inspected visual outcomes.

### Next better experiment

Extend the analyzer to rolling origins and paired baseline/candidate terminal/path diagnostics, freeze tolerances from v2.12, then run both forecast backtests. Promote assets independently only if those statistical gates pass; otherwise retain the baseline limitation.

---

## 2026-07-10 — S&P 500 and gold forecast-channel path calibration

Status: `planned — report-only until validated`

### Hypothesis

The current S&P 500 and gold upper/lower future channel paths are straight on the logarithmic chart because they freeze the latest historical residual quantiles and compound a constant daily drift. Origin-safe pointwise quantiles from moving-block simulated price paths may improve future-path interval score and preserve nominal coverage without excessive width. A less-straight appearance is not evidence and is not a promotion criterion.

BTC uses separate power-law floor/peak paths. This experiment will audit BTC invariance but will not change BTC runtime output, styling, or forecast behavior.

### Data/source changes

None. Use the checked-in VOO and GLD adjusted daily OHLCV histories and the existing BTC history for invariance tests. No source, instrument, feature, median model, or production data change is authorized.

### Validation setup

- PRD: `docs/PRDs/MARKET_FORECAST_CHANNEL_PATHS.md`.
- Baseline: current frozen-residual, constant-drift future channel.
- Primary candidate: deterministic moving-block bootstrap of origin-safe empirical innovations, summarized as pointwise future-price quantiles. Any volatility-regime candidate must be separately frozen before its results are inspected.
- Evaluate S&P 500 and gold independently with rolling origins, at least 1,000 training rows, 30/90/180-session leads, intermediate lead buckets, and an untouched outer holdout after inner parameter selection.
- Primary metric: paired pointwise interval-score improvement. Secondary metrics: q05/q95 pinball loss, 90% coverage, log-width, width growth, origin continuity, inversions/non-finite values, and regime robustness.
- Dependence/multiplicity: paired block bootstrap with horizon-aware blocks, non-overlapping-equivalent sample counts, and correction across assets/horizons.
- Default promotion gate: at least 30 nominal non-overlapping outer outcomes per promoted horizon; at least 2% interval-score improvement with a positive corrected 95% lower bound; q05/q95 pinball loss no material regression; 85–95% coverage with no more than 2 percentage-point loss versus baseline; width inflation no more than 10% absent significant correction of undercoverage; zero invalid/discontinuous paths; stable neighboring parameters and regimes.
- Curvature and direction changes are diagnostics only. They cannot promote a candidate.
- Required regression checks before any runtime change: `npm run backtest:market`, `npm run backtest`, `npm test -- --run`, `npm run lint`, `npm run build`, and chart E2E/manual review.

### Report artifacts

- Planning artifact: `docs/PRDs/MARKET_FORECAST_CHANNEL_PATHS.md`.
- Planned baseline artifacts: `docs/reports/results/market-channel-path-baseline-YYYY-MM-DD.md` and `.json`.
- Planned candidate artifacts: `docs/reports/results/market-channel-path-candidates-YYYY-MM-DD.md` and `.json`.
- No result artifacts exist yet; this entry registers the experiment before implementation or result inspection.

### Result / verdict

Pending. Current diagnosis is algebraic: for each future day, `log(bound) = log(latestTrend) + drift * day + frozenResidualQuantile`, which must draw as a straight line on the logarithmic price scale. This explains the appearance but is not evidence that an alternative model is better. Keep all runtime forecasts and UI paths unchanged until the registered validation gate passes.

### Rerun criteria

Rerun after the first frozen baseline/candidate evaluation only for a genuinely new outer-holdout cohort, a material source/methodology change with a new availability audit, or a distinct pre-registered channel mechanism. Do not search neighboring bootstrap parameters on an already inspected holdout.

### Next better experiment

Build the origin-safe baseline report first. Then evaluate exactly the pre-registered moving-block pointwise-quantile candidate. If it fails calibration or proper-scoring gates, retain the current channel and improve semantic labeling/documentation rather than adding cosmetic curves.

---

## 2026-07-10 — BTC forecast-line capability research program

Status: `completed — YL-1/YL-2 rejected; YL-2P rejected for calibration; prospective study needs more data`

### Hypothesis

The BTC forecast distribution can improve at 14/30/60/90-day horizons by first removing point-in-time benchmark leakage and then testing a small, pre-registered portfolio of causal structural and residual models. A nested structural power-law refit or local-level/state-space residual model may reduce medium-horizon absolute log error without degrading interval calibration.

The prominent jagged yellow chart path is currently built from a seeded stochastic trace. Its existing jagged shape, styling, prominence, and rendering behavior must remain unchanged; this program does not authorize replacing it with a smooth median line. Accuracy evidence comes from explicit out-of-sample metrics rather than visual smoothness.

The retained noise must be statistically relevant rather than decorative. Candidate YL-2P will test point-in-time moving-block, volatility-regime-conditioned, and state-space innovation generators for residual dependence, volatility clustering, tails, drawdowns, sign changes, realized-volatility distribution, and terminal quantile calibration. The same origin/config seed must reproduce the same path.

### Data/source changes

No new source is planned initially. Use checked-in daily UTC BTC OHLCV plus existing lag-safe feature caches where a later, explicitly scoped candidate requires them.

Required methodology changes before candidate evaluation:

- Refit structural coefficients using only data available by each forecast origin.
- Fit interval/calibration state only from forecast errors whose targets have matured by that origin.
- Purge supervised rows whose `targetDate` is not earlier than the evaluation origin and apply horizon-aware embargoes.
- Freeze candidate definitions, grids, seeds, metrics, and stopping rules before prospective confirmation.

### Validation setup

PRD: `docs/PRDs/v2/12-yellow-line-forecast-capability.md`.

- Foundation: nested point-in-time rolling-origin benchmark against the current policy, naive current price, GBM driftless/recent drift, and MA trend.
- Candidates, in order: YL-1 nested structural refit with shrinkage; YL-2 local-level/state-space residual dynamics; YL-2P statistically calibrated jagged-path innovations; YL-3 a single manually reviewed horizon-scoped COT residual only when fresh sample size permits; YL-4 a simple regime mixture only if YL-1 or YL-2 first passes development evidence.
- Horizons: 14/30/60/90d.
- Primary metric: paired mean absolute log-error improvement.
- Secondary: median absolute log error, bias, direction hit rate, q10/q50/q90 pinball loss, NLL, 80/90/95 coverage, and interval width.
- YL-2P path metrics: innovation mean/variance, residual and absolute-return autocorrelation, volatility clustering, tail quantiles, drawdown depth/duration, sign-change rate, realized-volatility distribution, and terminal calibration. Passing path validity does not imply improved median accuracy.
- Dependence/multiplicity: moving-block bootstrap with block length at least the horizon; Holm correction across candidates and horizons.
- Default practical gate: at least 2% relative MALE improvement at a promoted 30/60/90d horizon, no worse than 0.5% regression elsewhere, positive 95% lower bound after correction, no coverage loss over 2 percentage points, no material pinball/NLL regression, parameter/regime robustness, and at least 30 nominal non-overlapping prospective outcomes per promoted horizon.
- The repeatedly inspected 2022+ and 2025+ periods are development diagnostics only. Promotion requires a frozen append-only prospective forecast ledger and pre-registered stopping rule.
- Required regression commands after any proposed promotion: `npm run backtest`, `npm test -- --run`, `npm run lint`, and `npm run build`.

### Report artifacts

- Planning artifact: `docs/PRDs/v2/12-yellow-line-forecast-capability.md`.
- Rendering/scoring contract: `docs/reports/results/README.md` and the exact named chart regression tests.
- YL-0 point-in-time benchmark: `docs/reports/results/point-in-time-core-2026-07-10T19-52-43-293Z.json` and `.md`.
- YL-1 structural shrinkage: `docs/reports/results/point-in-time-structural-shrinkage-2026-07-10T20-07-07-288Z.json` and `.md`.
- YL-2 state-space residual: `docs/reports/results/point-in-time-state-space-residual-2026-07-10T20-06-58-771Z.json` and `.md`.
- YL-2P calibrated jagged path: `docs/reports/results/point-in-time-calibrated-jagged-path-2026-07-10T20-08-24-434Z.json` and `.md`.
- Prospective protocol and empty append-only ledger: `docs/reports/results/yellow-line-prospective-protocol.md` and `src/data/prospective-forecast-ledger.json`.

Reproduction and regression commands:

- `npm run backtest:pit-core`
- `npm run backtest:pit-core -- --candidate structural-shrinkage`
- `npm run backtest:pit-core -- --candidate state-space-residual`
- `npm run backtest:pit-core -- --candidate calibrated-jagged-path`
- `npm run evaluate:prospective-forecast`
- `npx vitest run src/components/__tests__/Chart.component.test.tsx src/components/__tests__/Chart.test.ts src/lib/__tests__/pointInTimeForecast.test.ts src/lib/__tests__/stateSpaceResidual.test.ts src/lib/__tests__/prospectiveLedger.test.ts`

### Result / verdict

Verdict: `rejected / needs more data`; keep the production median and displayed yellow path unchanged.

- Phase 1 preservation contract passed: the primary amber `LineSeries` still receives deterministic `stochasticTraces[0]`, forecast candles retain the anchored opposite-sign jagged fixture, and the smooth q50 remains opt-in. Focused chart tests passed 9/9 and the production build passed. No chart runtime file changed.
- YL-0 passed as a methodology foundation. The final full artifact contains 458 origin/horizon rows, strict origin-close structural fits, calibration targets strictly before each origin, horizon embargo metadata, per-origin hashes/commit/seeds/skips, and all five benchmarks on the same schedule. Future-price mutation tests cover all earlier origins, including targets crossing the mutation boundary.
- YL-1 was rejected at the development gate. Relative MALE changes at 14/30/60/90d were `-0.09%/-0.20%/-0.27%/-0.29%`; Holm-adjusted p-values were `1.0`; every reported regime had negative paired improvement; mean pinball loss also regressed. The candidate never met the 2% effect or statistical/calibration gates.
- YL-2 was rejected decisively. Relative MALE changes were `-22.67%/-19.53%/-12.00%/-10.16%`; Holm-adjusted p-values were `1.0`; pinball and coverage regressed, and 60/90d signs reversed between 2025+ and older regimes. No neighboring state-space parameters may be searched on these outcomes.
- YL-2P kept q50 unchanged and was rejected for path/distribution promotion. Its horizon-scaled terminal simulations worsened mean pinball and lost more than two coverage points at every gated horizon. Generated realized-volatility quantiles were materially below the origin-safe source distribution. This is not a statistically accepted replacement for the current visible generator.
- Candidate selection used six frozen inner walk-forward folds with targets before each outer origin, a minimum 1,460-row training window, frozen grids/seeds/failure behavior, moving-block intervals, Holm correction, regime/sensitivity checks, per-path diagnostics, terminal quantiles, pinball/NLL/coverage/width, and deterministic content hashes. The 2017-2021, 2022-2024, and 2025+ slices are labeled development robustness evidence, never clean confirmation.
- The prospective protocol is implemented but has no eligible candidate to freeze. The hash-bound ledger is intentionally empty; `npm run evaluate:prospective-forecast` returns `needs more data`, 0/30 non-overlapping outcomes, and suppresses interim comparative scores.
- No candidate is enabled. `YELLOW_LINE_FORECAST_CONFIG.enabled=false`; runtime routing explicitly remains `production-baseline`, and enabled configurations without exact evidence/config hashes are rejected.

Existing negative evidence remains binding: do not revive neighboring fixed-tau searches, the expanding AR(1) diagnostic, kitchen-sink ridge, generic ETF-flow adjustment, or generic funding/premium median adjustment on already-inspected history.

### Rerun criteria

Do not rerun YL-1, YL-2, or YL-2P parameter neighborhoods on the same history. Candidate reruns require one of:

1. A materially changed accepted baseline or structural specification.
2. A genuinely new prospective confirmation cohort reaching the pre-registered stopping rule.
3. A documented data/source methodology change with a fresh point-in-time audit.
4. A distinct causal mechanism pre-registered before its outcomes are inspected.

Do not rerun rejected parameter neighborhoods on the same evaluation window.

### Next better experiment

Stop median-model complexity because both pre-registered median candidates failed. Keep the production baseline and current visible generator. The next better experiment is a distinct, newly pre-registered mechanism or a new point-in-time data source with an availability audit; do not freeze prospective candidate rows until such a candidate passes the development gate. Continue the empty protocol/ledger integrity checks without inspecting or fabricating outcomes.

---

## 2026-07-10 — Daily production market-quote refresh architecture

Status: `implementation validated locally — preview/production observation pending`

### Hypothesis

A daily Cloudflare scheduled Worker can refresh validated BTC, VOO, and GLD candles into shared D1 storage, keeping production quotes current without daily rebuilds while preserving the bundled-data fallback and existing forecast calibration.

### Data/source changes

Planned operationalization of the existing sources and instruments only:

- BTC/USD daily UTC candles from the current CoinGecko market-chart methodology.
- VOO adjusted daily OHLCV as the S&P 500 proxy from the current Yahoo chart methodology.
- GLD adjusted daily OHLCV as the gold proxy from the current Yahoo chart methodology.
- New mutable D1 storage for validated recent candles and refresh-run metadata; no source promotion and no forecast feature/model change.

### Validation setup

- PRD: `docs/PRDs/DAILY_PRODUCTION_MARKET_QUOTES.md`.
- Verify source adapters against captured fixtures and the current CLI updater conventions.
- Prove completed-candle filtering, schema/OHLC validation, recent-window repair, per-asset isolation, and idempotent D1 upserts.
- Verify weekend/holiday no-op behavior for VOO/GLD and completed-UTC-day behavior for BTC.
- Verify browser hydration and `/api/forecast` use the same latest candle, with bundled JSON fallback during D1/source failure.
- Run `npm run backtest`, `npm run backtest:market`, `npm test`, and `npm run lint` after implementation.
- This entry validates data delivery and operational parity only. It cannot authorize new sources, model inputs, coefficients, or UI/forecast behavior beyond freshness/status plumbing.

### Report artifacts

- Planned PRD: `docs/PRDs/DAILY_PRODUCTION_MARKET_QUOTES.md`.
- Local implementation evidence: 17 Vitest files / 45 tests passed; TypeScript and production build passed; local D1 migration applied successfully.
- BTC regression: `docs/reports/results/backtest-2026-07-10T19-27-53-869Z.md` and `.json` (`npm run backtest`: quality and robustness PASS).
- VOO/GLD regression: `npm run backtest:market` PASS at every configured horizon (console evidence in implementation handoff).
- Preview/production scheduled-run logs, D1 inspection, and endpoint smoke output remain deployment-environment evidence.

### Result / verdict

Local verdict: positive operational implementation signal. Source adapters, D1 idempotency, fallback API behavior, browser merge behavior, TypeScript, tests, build, and forecast regression gates pass. Forecast formulas and source identities are unchanged. Production enablement remains gated on replacing D1 ID placeholders and completing preview scheduled-run/API agreement proof; seven-day reliability observation remains follow-up evidence.

### Rerun criteria

Rerun operational validation when an upstream response schema/methodology changes, a supported asset or source is added, the cron schedule/storage changes, or freshness/forecast endpoints disagree in production.

### Next better experiment

Implement the PRD in gated vertical slices, observe at least seven consecutive scheduled runs including one equity-market weekend, then evaluate source reliability and freshness misses before considering any source replacement or wider data-pipeline scheduling.

---

## 2026-06-26 — Spot ETF demand pressure

Status: `completed — rejected`

### Hypothesis

Post-2024 spot Bitcoin ETF flows provide a demand channel not captured by older Bitcoin cycle/power-law assumptions. Lag-safe daily ETF flows may improve 14/30/60/90d median forecasts in the ETF era.

### Data/source changes

Add optional public ETF flow cache:

- Source: Farside Investors public Bitcoin ETF Flow - All Data HTML table.
- Output: `src/data/etf-flow-history.json`.
- Result: 631 ETF business-day rows, `2024-01-11 → 2026-06-25`.
- Fields: daily total flow in US$m/USD, cumulative flow in US$m/USD, and per-fund daily flow columns for `IBIT`, `FBTC`, `BITB`, `ARKB`, `BTCO`, `EZBC`, `BRRR`, `HODL`, `BTCW`, `MSBT`, `GBTC`, and `BTC`.
- Availability: rows are conservatively treated as available after the next UTC day before joining into `src/data/feature-table.json`.
- Limitation: source is public HTML rather than a versioned API, so parser/source changes must fail validation and ETF fields must remain context-only unless the out-of-sample experiment passes.

Candidate features:

- Daily net ETF flow in USD.
- 5/20 ETF business-day net flows.
- 5/20-day flow as a percentage of estimated BTC market cap.
- Cumulative ETF net flow trend.
- Daily flow shock z-score using prior ETF-era history only.

### Validation setup

Script: `scripts/backtest-etf-demand.ts`

- Baseline: current `powerlaw-current` median forecast.
- Candidate form: `baseline median * exp(coefficient * feature value)` with coefficient selected on validation only.
- Validation: `2024-01-11 → 2024-12-31`.
- Final holdout: `2025-01-01 → latest available target`.
- Horizons: `14/30/60/90d`.
- Metrics: median and mean absolute log-error improvement, direction hit rate, paired block-bootstrap lower95, and robustness excluding the largest single-flow days.
- Promotion gate: enough non-overlapping samples, positive validation and holdout improvement at `14/30/60d`, positive lower95, and the effect survives excluding the largest single-flow days.

### Report artifacts

- `docs/reports/results/btc-etf-demand-2026-06-26T05-31-26-579Z.md`
- `docs/reports/results/btc-etf-demand-2026-06-26T05-31-26-579Z.json`

### Result / verdict

Verdict: `reject` for forecast influence; keep ETF flow fields context-only.

No ETF demand candidate passed the ETF-era thinned holdout promotion gate:

- `etf-flow-5d-marketcap`
  - 14d: n=37, selected coefficient `0`, improvement `0.00%`, lower95 `0.00%`.
  - 30d: n=17, selected coefficient `-0.03`, improvement `-0.78%`, lower95 `-0.78%`.
  - 60d: n=8, selected coefficient `-0.03`, improvement `-1.88%`, lower95 `-1.88%`.
  - 90d showed a `+1.00%` pocket, but only 5 thinned samples and no lower95 support.
- `etf-flow-20d-marketcap`
  - 14d: n=37, selected coefficient `0.03`, improvement `-0.09%`, lower95 `-0.56%`.
  - 30d: n=17, selected coefficient `0`, improvement `0.00%`.
  - 60d: n=8, selected coefficient `0.16`, improvement `-3.91%`, lower95 `-3.91%`.
  - 90d showed only `+0.09%` with 5 samples and failed the ex-largest-flow robustness check.
- `etf-flow-shock` worsened all tested holdout horizons.
- `etf-cumulative-trend` selected zero at 14/30/90d and worsened 60d.

Interpretation: ETF flow is useful context for the post-2024 demand regime, but the short ETF-era sample does not justify moving the median forecast.

### Rerun criteria

Rerun only if:

1. ETF source methodology changes materially or a better machine-readable source is selected.
2. More forward ETF-era holdout history accumulates enough to materially increase non-overlapping samples.
3. A new pre-registered ETF hypothesis targets interval/tail behavior rather than direct median movement.

### Next better experiment

Do not implement forecast changes. A better follow-up would test ETF flow as a context label or liquidity-stress classifier after more ETF-era history accumulates, not tune the current median on the same holdout.

---

## 2026-06-26 — Stablecoin liquidity + Binance derivatives median-ablation

Status: `completed`

### Hypothesis

Easy public liquidity/crowding data could improve BTC forecasts:

1. DeFiLlama aggregate stablecoin liquidity may improve medium-term 30–180d regime forecasts.
2. Binance funding/premium may improve short-term 7–60d leverage/crowding forecasts.

### Data/source changes

Implemented research-only public-data spike:

- `scripts/update-stablecoin-data.mjs`
  - Source: `https://stablecoins.llama.fi/stablecoincharts/all`
  - Output: `src/data/stablecoin-history.json`
  - Result: 3132 daily rows, `2017-11-29 → 2026-06-26`
- Expanded `scripts/update-derivatives-data.mjs`
  - Binance funding from `2019-09-10`
  - Binance premium index klines from `2019-12-24`
  - Binance OI remains recent-only, roughly 1 month
  - Output: `src/data/derivatives-history.json`
  - Result: 2481 rows, `2019-09-10 → 2026-06-25`
- Integrated one-day-lagged feature-table fields via `scripts/build-feature-table.ts`.
- Added research command: `npm run backtest:liquidity-derivatives`.

### Validation setup

Script: `scripts/backtest-liquidity-derivatives.ts`

- Baseline: current `powerlaw-current` median forecast.
- Candidate median form: `baseline median * exp(coefficient * featureComposite)`.
- Coefficients selected on validation period only: `2022-01-01 → 2024-12-31`.
- Final holdout: `2025-01-01 → latest available target`.
- Feature normalization: expanding-z from prior feature rows only.
- Leakage policy: feature sources are one-day lagged through `build-feature-table.ts`.
- Promotion gate: thinned/non-overlapping origins, not daily overlapping labels.

### Report artifacts

- `docs/reports/results/btc-liquidity-derivatives-ablation-2026-06-26T04-02-52-655Z.md`
- `docs/reports/results/btc-liquidity-derivatives-ablation-2026-06-26T04-02-52-655Z.json`

### Result / verdict

Stablecoin liquidity: `context-only`

- Tested:
  - `stablecoinSupplyZ365d`
  - `stablecoinSupplyChange30d`
  - `stablecoinSupplyChange90d`
  - `stablecoinLiquidityImpulse30dVsAnnual`
  - `stablecoinSupplyToBtcMarketCap`
- Best observed holdout-thinned pocket:
  - `stablecoinSupplyZ365d`, 90d horizon: about `+0.64%` mean absolute log-error improvement.
- Not stable across 30/60/180d; long-horizon holdout samples were small.
- Product use: regime/context panel only. Do not move the median forecast line from this evidence.

Binance funding/premium: `reject` for median forecast adjustment

- Tested:
  - `futuresFundingRateSumZ90d`
  - `futuresFundingRateSum30d`
  - `futuresPremiumCloseZ90d`
  - `futuresPremiumRange`
  - funding+premium crowding composite
- 7d/14d validation often selected coefficient `0`.
- 30d/60d generally worsened thinned holdout.
- Product use: maybe tail-risk/interval/liquidation context later, not median direction.

Open interest / long-short ratios: `not validated`

- Binance public OI/long-short/taker endpoints expose only roughly latest 30 days.
- OKX public Rubik endpoints can provide OI/positioning from roughly 2024 onward but were not integrated in this spike.

### Rerun criteria

Do not rerun the same median-adjustment ablation unless at least one changes materially:

1. Target changes to interval/tail-risk/NLL rather than median price.
2. Adds OKX OI/positioning or another source with materially more history.
3. Uses a new causal hypothesis, e.g. negative funding after drawdown as bounce-risk instead of generic funding z-score.
4. More forward-cached OI/long-short history has accumulated.
5. Promotion gate or baseline changes for a specific justified reason.

### Next better experiment

Derivatives should be tested as tail-risk/context, not median movement:

- extreme negative funding after drawdown → 7/14/30d bounce probability,
- high positive funding + high premium after rally → downside interval widening,
- liquidation-risk / NLL / pinball-loss calibration,
- OKX OI 2024+ as post-ETF-era context only.
---

## 2026-06-26 — Binance derivatives tail-risk / bounce-risk follow-up

Status: `completed — rejected`

### Hypothesis

The median-ablation rejected Binance funding/premium as median forecast drivers, but derivatives may still help with short-horizon risk calibration:

1. Extreme negative funding after price stress may mark short-crowding / bounce probability over 7/14/30d.
2. High positive funding plus high premium after a rally may mark crowded-long downside risk.
3. Funding/premium crowding may improve interval/NLL by widening uncertainty without moving the median.

### Validation setup

Script: `scripts/backtest-derivatives-tail-risk.ts`

- Used existing one-day-lagged feature table.
- Baseline: current `powerlaw-current` distribution.
- Candidate A: event-condition stats for negative-funding-after-drawdown and positive-crowding-after-rally.
- Candidate B: median unchanged; sigma scaled from funding/premium crowding, coefficient selected on 2022-2024 validation only.
- Final holdout: 2025+.
- Promotion gate: NLL / coverage improvement on thinned origins, plus event counts large enough to matter.

### Report artifacts

- `docs/reports/results/btc-derivatives-tail-risk-2026-06-26T04-17-23-130Z.md`
- `docs/reports/results/btc-derivatives-tail-risk-2026-06-26T04-17-23-130Z.json`

### Result / verdict

Verdict: `reject` — no positive validated signal; do not implement product/forecast changes.

Event holdout results were weak and sample-starved:

- Negative funding after drawdown:
  - 7d: n=5, excess up-rate `-6.7%`, median return `-1.6%`
  - 14d: n=3, excess up-rate `-43.2%`, median return `-4.8%`
  - 30d: n=2, excess up-rate `-41.2%`, median return `-1.9%`
- Positive crowding after rally:
  - 7d: n=6, excess up-rate `-13.3%`, median return `-2.3%`
  - 14d: n=3, excess up-rate `-9.9%`, median return `-0.4%`
  - 30d/60d: n=0

Interval holdout results did not improve:

- 7d: selected scale `0`, NLL improvement `0.0000`
- 14d: selected scale `0.1`, NLL improvement `-0.0110` (worse)
- 30d: selected scale `0`, NLL improvement `0.0000`
- 60d: selected scale `0`, NLL improvement `0.0000`

### Rerun criteria

Do not rerun this exact Binance funding/premium tail-risk experiment. Revisit only if:

1. More forward-cached derivatives history accumulates.
2. OKX/Coinglass/other OI/liquidation data is added with enough history.
3. The hypothesis changes materially and pre-registers larger event definitions before testing.

### Next better experiment

Do not move to implementation. The next research candidate should use a different data family or materially richer derivatives data, e.g. OKX OI/positioning or spot order-book/liquidity imbalance, and still must pass the hard positive-signal gate before product work.

---

## 2026-06-26 — Dynamic volatility interval model

Status: `completed — rejected`

### Hypothesis

The current power-law interval model may improve short-horizon probability calibration if volatility is forecast explicitly from recent BTC realized volatility dynamics instead of relying only on the current blended 90/365-day volatility and fitted horizon multipliers.

### Data/source changes

No new external data source. Use existing `src/data/btc-history.json` only.

Candidate sigma models:

- EWMA daily realized volatility with validation-selected decay and multiplier.
- HAR-style 7/30/90-day realized-volatility blend with validation-selected weights and multiplier.
- Volatility-of-volatility widening when recent volatility instability is elevated.
- Asymmetric widening after large downside moves.

### Validation setup

Script: `scripts/backtest-dynamic-volatility.ts`

- Baseline: current `powerlaw-current` median and current interval sigma.
- Candidate median remains unchanged.
- Parameters selected on thinned validation period only: `2022-01-01 → 2024-12-31`.
- Final holdout: `2025-01-01 → latest available target`.
- Horizons: `7/14/30/60d`.
- Metrics: NLL, 80/90/95% coverage, q05/q10/q90/q95 pinball loss, 90% interval width.
- Leakage policy: all volatility inputs use BTC rows at or before the forecast origin.
- Promotion gate: NLL improves on final holdout at `7/14/30d`, lower 95% block-bootstrap improvement is positive at promoted horizons, 90% coverage remains roughly `85-95%`, and tail pinball does not worsen on both tails.

### Report artifacts

- `docs/reports/results/btc-dynamic-volatility-2026-06-26T04-50-09-423Z.md`
- `docs/reports/results/btc-dynamic-volatility-2026-06-26T04-50-09-423Z.json`

### Result / verdict

Verdict: `reject` — no production interval/model changes.

Validation-selected candidates were all downside-widening variants, and none passed the final holdout gate:

- Best selected candidate: `downside-lb7-t0.16-s0.2`
  - 7d holdout NLL improvement `-0.0013`, lower95 `-0.0038`, coverage90 `92.0%`
  - 14d/30d NLL improvement `0.0000`, lower95 `0.0000`
- Other selected downside variants widened intervals without improving holdout NLL:
  - `downside-lb30-t0.16-s0.2`: 7d/14d/30d NLL improvements `-0.0180`, `-0.0172`, `-0.0211`
  - `downside-lb7-t0.12-s0.2`: 7d/14d NLL improvements `-0.0036`, `-0.0042`

The current interval baseline already has acceptable short-horizon 90% holdout coverage (`92.0%`, `91.9%`, `94.1%` at 7/14/30d), so simple volatility widening mostly adds width without improving likelihood.

### Rerun criteria

Rerun if:

1. The baseline interval model or fitted horizon multipliers change.
2. BTC history is materially revised.
3. A materially different volatility model family is proposed before seeing holdout results.

### Next better experiment

If dynamic volatility fails, keep current interval logic and move to point-in-time macro liquidity or on-chain interaction regimes rather than over-tuning volatility on the same holdout.

---

## 2026-06-26 — On-chain interaction regimes

Status: `completed — rejected`

### Hypothesis

Single on-chain valuation signals were weak as direct median adjustments, but interaction states may identify regimes where the current power-law median is biased. Specifically, valuation must interact with activity, miner stress, drawdown, or residual momentum to create a testable state.

### Data/source changes

No new external data source. Use existing lag-safe `src/data/feature-table.json` and its source dates.

Pre-registered interaction states:

- `cheap-and-active`: low `mvrvPercentile` or low `realizedPriceDistance`, plus rising active-address/activity trend.
- `cheap-and-dead`: low valuation plus falling active-address/activity trend.
- `miner-stress`: low miner revenue proxy plus large drawdown.
- `network-expansion`: rising activity trend with positive residual momentum.
- `valuation-activity-divergence`: valuation cheapness paired with weak/negative activity trend.

### Validation setup

Script: `scripts/backtest-onchain-interactions.ts`

- Baseline: current `powerlaw-current` median forecast.
- Candidate form: state-specific median adjustment `baseline median * exp(coefficient)` with coefficient selected on validation only.
- Validation: `2022-01-01 → 2024-12-31`.
- Final holdout: `2025-01-01 → latest available target`.
- Horizons: `30/60/90/180d`.
- Metrics: thinned mean absolute log-error improvement, median absolute log error, direction hit rate, event counts, and paired bootstrap lower 95% bound.
- Leakage policy: use feature-table rows keyed by forecast origin; all feature sources must remain one-day lagged per `npm run validate:features`.
- Promotion gate: a state must have at least 5 thinned holdout samples at a claimed horizon, positive validation improvement, positive holdout improvement with positive lower95 bound, no material degradation on adjacent horizons, and an interpretable reason code.

### Report artifacts

- `docs/reports/results/btc-onchain-interactions-2026-06-26T04-53-26-666Z.md`
- `docs/reports/results/btc-onchain-interactions-2026-06-26T04-53-26-666Z.json`

### Result / verdict

Verdict: `reject` — no production forecast/product changes.

The final holdout is too sample-starved for these pre-registered states:

- `cheap-and-active`: 1 thinned holdout sample at 30d, 1 at 60d, 0 at 90/180d.
- `cheap-and-dead`: 0 thinned holdout samples across 30/60/90/180d.
- `miner-stress`: 0 thinned holdout samples across 30/60/90/180d.
- `network-expansion`: 1 thinned holdout sample at 30d, 0 at 60/90/180d.
- `valuation-activity-divergence`: 0 thinned holdout samples across 30/60/90/180d.

The only positive-looking pocket was `cheap-and-active` at 60d (`+8.02%` mean absolute log-error improvement), but it had only one holdout sample and no lower95 estimate. This stays as a research note only.

### Rerun criteria

Rerun only if:

1. New lag-safe on-chain fields are added.
2. A materially different interaction definition is pre-registered before checking holdout.
3. The baseline power-law median changes.

### Next better experiment

If these interactions fail, do not keep mining MVRV/activity combinations on the same holdout. Move to macro liquidity, ETF demand pressure, or market-data quality instead.

---

## 2026-06-26 — Market data quality and volume audit

Status: `completed`

### Hypothesis

Before using exchange volume or replacing the canonical BTC candle cache, the app needs an auditable comparison between the current CoinGecko-derived daily candles and public exchange-specific UTC daily candles. Source methodology differences may explain close/volume drift, and any later volume feature should only start from a stable source.

### Data/source changes

No production source change planned for the audit.

Candidate public sources:

- Current canonical cache: `src/data/btc-history.json`, built from CoinGecko hourly market chart prices plus daily volume snapshots.
- Binance spot `BTCUSDT` 1d klines.
- Coinbase Exchange `BTC-USD` 1d candles.
- Kraken `XBT/USD` 1d OHLC.

### Validation setup

Script: `scripts/audit-market-data-quality.ts`

- Compare overlapping UTC dates in the recent one-year window.
- Metrics: close absolute percentage difference, OHLC consistency violations, missing days, and volume correlation versus canonical volume.
- Report per-source overlap, latest date, median/p95/max close difference, large-difference day counts, and volume correlation.
- This is a data-quality audit, not a forecast-alpha claim.

### Report artifacts

- `docs/reports/results/btc-market-data-quality-2026-06-26T04-57-51-659Z.md`
- `docs/reports/results/btc-market-data-quality-2026-06-26T04-57-51-659Z.json`

### Result / verdict

Verdict: `needs-review` — no production source replacement and no volume forecast feature.

All three public exchange sources were available over the `2025-06-19 → 2026-06-18` audit window with full canonical-date overlap and no OHLC consistency violations.

Close-price agreement versus the canonical CoinGecko-derived cache was tight enough for drift monitoring:

- Binance BTCUSDT: median close difference `0.18%`, p95 `0.81%`, max `1.95%`.
- Coinbase BTC-USD: median close difference `0.16%`, p95 `0.79%`, max `1.96%`.
- Kraken XBT/USD: median close difference `0.16%`, p95 `0.80%`, max `1.97%`.

Volume is not model-ready as a direct replacement for canonical aggregate USD volume:

- Binance quote-volume correlation versus canonical volume: `0.5101`, median ratio `0.0348`.
- Coinbase base BTC volume converted to USD: correlation `0.4478`, median ratio `0.0148`.
- Kraken base BTC volume converted to USD: correlation `0.4141`, median ratio `0.0034`.

Interpretation: exchange candles can support a source-methodology drift report, but exchange-specific volume is venue-level flow, not aggregate market volume. Any volume feature needs a separate pre-registered ablation and probably multiple-exchange aggregation.

### Rerun criteria

Rerun if:

1. The canonical BTC updater changes source or candle construction.
2. A candidate exchange API schema changes.
3. A later volume-feature ablation is proposed.

### Next better experiment

If source deltas are small and reproducible, volume-feature research may be pre-registered separately. If deltas are large or source coverage is unstable, keep volume out of forecast modeling and document the limitation.

---

## 2026-06-26 — Sentiment extremes event study

Status: `completed — rejected`

### Hypothesis

Alternative.me Fear & Greed extremes may classify capitulation or euphoria events, but are likely redundant with price, volatility, and drawdown. Sentiment should start as optional context and only influence forecasts if extreme-event behavior improves out-of-sample versus both unconditional and price-context baselines.

### Data/source changes

Add optional public sentiment cache:

- Source: `https://api.alternative.me/fng/?limit=0&format=json`
- Output: `src/data/sentiment-history.json`
- Result: 3064 daily rows, `2018-02-01 → 2026-06-26`
- Fields: Fear & Greed index value, source classification, 7d/30d changes, extreme fear/greed flags.
- Availability: each source date is treated as available after the next UTC day before joining into `src/data/feature-table.json`.

### Validation setup

Script: `scripts/backtest-sentiment-extremes.ts`

- Baseline: current `powerlaw-current` median forecast.
- Candidate form: event-specific median adjustment `baseline median * exp(coefficient)` with coefficient selected on validation only.
- Event states:
  - `extreme-fear`
  - `extreme-greed`
  - `fear-after-drawdown`
  - `greed-after-rally`
  - `sentiment-price-divergence`
- Validation: `2022-01-01 → 2024-12-31`.
- Final holdout: `2025-01-01 → latest available target`.
- Horizons: `7/14/30/60d`.
- Metrics: event counts, mean absolute log-error improvement, lower95 paired block bootstrap, direction hit rate, median forward return, and comparison to price-context event baselines.
- Promotion gate: at least 10 thinned holdout samples for a claimed state/horizon, positive validation improvement, positive holdout improvement with positive lower95 bound, and improvement over the matching price-only event baseline.

### Report artifacts

- `docs/reports/results/btc-sentiment-extremes-2026-06-26T05-08-19-361Z.md`
- `docs/reports/results/btc-sentiment-extremes-2026-06-26T05-08-19-361Z.json`

### Result / verdict

Verdict: `reject` for forecast influence; keep sentiment as optional context/freshness only.

No sentiment event passed the thinned holdout promotion gate:

- `extreme-fear`
  - 7d: n=25, selected coefficient `0`, improvement `0.00%`, lower95 `0.00%`
  - 14d: n=12, selected coefficient `0.03`, improvement `-1.16%`, lower95 `-1.16%`
- `fear-after-drawdown`
  - 7d: n=22, selected coefficient `0`, improvement `0.00%`, lower95 `0.00%`
  - 14d: n=11, selected coefficient `0.03`, improvement `-1.32%`, lower95 `-1.32%`
- `extreme-greed` and `greed-after-rally` were sample-starved in 2025+ holdout: 3 samples at 7d, 2 at 14d, 0 at 30/60d.
- `sentiment-price-divergence` was sample-starved: 5 samples at 7d, 2 at 14d, 1 at 30/60d.

Sentiment is now available as lag-safe optional context fields in the feature table, but forecast median/interval logic remains unchanged.

### Rerun criteria

Rerun if:

1. Alternative.me source history materially changes or becomes unavailable.
2. A new non-price sentiment source is added.
3. The event definitions are materially changed before checking holdout.

### Next better experiment

If sentiment fails, keep it as optional context/freshness only and do not add Google Trends until a reproducible source workflow is selected.

---

## 2026-06-26 — CME COT positioning event study

Status: `completed`

### Hypothesis

CME Bitcoin futures positioning may provide a cleaner institutional leverage signal than Binance funding/premium. Weekly CFTC TFF positioning may help classify 7/14/30/60d tail risk or interval calibration, but it should not be tested first as a generic daily median adjustment.

### Data/source changes

Add optional public COT cache:

- Source: CFTC Public Reporting Socrata dataset `gpe5-46if`, TFF Futures Only.
- Contracts:
  - Bitcoin CME futures code `133741`, contract size 5 BTC.
  - Micro Bitcoin CME futures code `133742`, contract size 0.1 BTC.
- Output: `src/data/cot-history.json`.
- Result: 428 weekly rows, `2018-04-10 → 2026-06-16`.
- Fields: aggregate BTC-equivalent open interest, leveraged-money net position, asset-manager net position, dealer net position, each as BTC-equivalent and percent of open interest.
- Availability: CFTC report dates are Tuesday; rows are conservatively treated as available after Saturday `00:00 UTC` to avoid assigning Friday report information to earlier forecast origins.

### Validation setup

Script: `scripts/backtest-cme-cot.ts`

- Baseline: current `powerlaw-current` median and sigma.
- Candidate A: weekly-origin event stats for crowded-short, crowded-long, asset-manager-long, dealer-short, and open-interest-expansion states.
- Candidate B: median unchanged; sigma widened for event states with scale selected on validation only.
- Validation: `2022-01-01 → 2024-12-31`.
- Final holdout: `2025-01-01 → latest available target`.
- Horizons: `7/14/30/60d`.
- Metrics: event counts, up-rate, median return, large-down/large-up rates, NLL improvement, 90% coverage, q05/q95 pinball loss, and non-overlapping weekly origins.
- Promotion gate: event counts meet at least 10 thinned holdout samples at claimed horizon, tail classification improves versus the matching unconditional baseline, NLL or tail pinball improves with positive lower95 bound, and results survive weekly-origin spacing.

### Report artifacts

- `docs/reports/results/btc-cme-cot-2026-06-26T05-16-53-701Z.md`
- `docs/reports/results/btc-cme-cot-2026-06-26T05-16-53-701Z.json`

### Result / verdict

Verdict: `context-only` — no production forecast change.

The only eligible holdout event with enough samples was `leveraged-money-crowded-short`:

- 7d: n=19, up-rate `42.1%`, excess up-rate `-5.3%`, median return `-1.0%`, selected interval scale `0`, NLL improvement `0.0000`.
- 14d: n=19, up-rate `36.8%`, excess up-rate `-11.2%`, median return `-2.0%`, selected interval scale `0.1`, NLL improvement `-0.0463` with lower95 `-0.0741`.
- 30d: n=19, up-rate `52.6%`, excess up-rate `+3.3%`, median return `+0.3%`, selected interval scale `0`, NLL improvement `0.0000`.
- 60d: n=19, up-rate `42.1%`, excess up-rate `-4.3%`, median return `-8.1%`, selected interval scale `0`, NLL improvement `0.0000`.

Other pre-registered events were not usable in the 2025+ holdout:

- `leveraged-money-crowded-long`: 0 samples across 7/14/30/60d.
- `asset-manager-crowded-long`: 0 samples across 7/14/30/60d.
- `dealer-short-pressure`: 0 samples across 7/14/30/60d.
- `open-interest-expansion`: 2 samples across 7/14/30/60d.

Interpretation: crowded leveraged-money short positioning may be a useful context label, but the interval/tail metric gate failed and the effect is not stable enough to alter forecasts.

### Rerun criteria

Rerun if:

1. CFTC dataset fields or contract listings change.
2. A materially different event definition is pre-registered before holdout review.
3. More forward history accumulates enough to change event counts materially.

### Next better experiment

If COT fails, keep it as context-only institutional positioning. Do not combine it with Binance derivatives unless a separate pre-registered richer positioning experiment is defined.

---

## 2026-06-26 — Point-in-time macro liquidity regime

Status: `completed — rejected`

### Hypothesis

Bitcoin forecast errors and interval miscalibration are regime-dependent on liquidity and macro stress. A lag-safe macro regime score may improve 30/60/90/180d NLL, pinball loss, or regime-conditioned error without directly overfitting price residuals.

### Data/source changes

Use official FRED CSV endpoints, no API key required:

- `WALCL`: Fed balance sheet.
- `FEDFUNDS`: effective federal funds rate.
- `DGS10`: 10-year Treasury yield.
- `BAMLH0A0HYM2`: high-yield spread.
- `M2SL`: M2 money supply.

Output: `src/data/macro-history.json`.
Result: 1095 daily aligned rows, `2023-06-26 → 2026-06-24`.

Limitations:

- This is latest-observation FRED data, not ALFRED vintages.
- Rows use a conservative 30-day `availableAfter` lag for feature-table joins to reduce publication/revision lookahead risk.
- Macro fields remain context-only unless out-of-sample evidence is strong and the revision limitation is accepted.

### Validation setup

Script: `scripts/backtest-macro-liquidity.ts`

- Baseline: current `powerlaw-current` median and sigma.
- Candidate A: macro regime event stats for stress, liquidity easing, tightening, and credit stress.
- Candidate B: median unchanged; sigma widened or narrowed from transparent macro regimes with scale selected on validation only.
- Validation: `2022-01-01 → 2024-12-31`.
- Final holdout: `2025-01-01 → latest available target`.
- Horizons: `30/60/90/180d`.
- Metrics: NLL improvement, q05/q95 pinball, 90% coverage, median absolute log error guardrail, event counts, and paired block-bootstrap lower95.
- Promotion gate: NLL or tail pinball improves on final holdout at 30/60/90d with positive lower95, 90% coverage remains sane, median absolute log error does not materially degrade, and `npm run validate:features` passes.

### Report artifacts

- `docs/reports/results/btc-macro-liquidity-2026-06-26T05-23-29-014Z.md`
- `docs/reports/results/btc-macro-liquidity-2026-06-26T05-23-29-014Z.json`

### Result / verdict

Verdict: `reject` for forecast influence; keep macro fields context-only.

The latest-observation FRED implementation was too sample-starved after conservative lagging and the available high-yield spread history:

- `macro-stress`: 3 holdout samples at 30d, 1 at 60/90/180d; selected scale `0` except no improvement.
- `credit-stress`: 3 holdout samples at 30d, 1 at 60/90/180d; selected scale `0`.
- `liquidity-easing`: 2 holdout samples at 30d, 1 at 60d, 0 at 90/180d; selected scale `0`.
- `tightening-pressure`: 1 holdout sample at each horizon; 60d selected scale `0.5` but worsened NLL by `-0.3057`.

No regime met the minimum sample count or positive lower95 requirement. Latest FRED observations are also not vintage-safe, so macro remains context-only until ALFRED/vintage-safe data or a longer usable source history is available.

### Rerun criteria

Rerun if:

1. ALFRED vintage-safe data is added.
2. Macro publication lag handling changes materially.
3. The baseline interval model changes.

### Next better experiment

If latest-observation FRED macro fails, do not tune macro score weights on the same holdout. Use ALFRED vintages or a different macro hypothesis before revisiting.

---

## 2026-08-03 — FRED credit-source coverage repair

Status: `completed — context-only`

### Hypothesis

Replacing the current FRED ICE high-yield series, whose catalog coverage begins in 2023, with the historical Moody's Baa-minus-fed-funds series (`BAAFF`) will restore the registered BTC-era validation window without introducing future information.

### Data/source changes

The authenticated FRED API returned `BAMLH0A0HYM2` observations beginning `2023-08-01`. The rerun will use `BAAFF`, whose observations begin in 2010 for this execution, as an explicitly labeled historical credit-spread proxy. The legacy `highYieldSpread` field remains as a compatibility alias only; no equivalence to an ICE high-yield index is claimed.

### Validation setup

Run `yarn update:macro`, verify non-zero cache rows in 2018, 2020, and 2022, then run `yarn backtest:fred-macro` with the existing 2018–2022 validation, untouched 2023+ holdout, 14/30/60/90-day horizons, point-in-time lag rules, block bootstrap, and Holm correction.

### Report artifacts

- `docs/reports/results/btc-fred-macro-experiments.json`
- `docs/reports/results/btc-fred-macro-experiments.md`
- `src/data/macro-history.json`

### Result / verdict

`yarn update:macro` completed with `5,844` rows from `2010-08-01` through
`2026-07-31`, including `2018=365`, `2020=366`, and `2022=365` rows. The
registered `yarn backtest:fred-macro` rerun completed with `context-only` as
the report verdict: all three arms failed the corrected holdout promotion gate.
The BAAFF proxy is recorded as a historical Moody's Baa-minus-fed-funds proxy,
not as an ICE/BofA high-yield equivalent. No production path changed.

### Rerun criteria

1. Confirm the proxy series and its catalog date range in the cache metadata.
2. Require non-zero 2018, 2020, and 2022 rows before interpreting arm metrics.
3. Keep any positive result research-only until an ALFRED/vintage-safe rerun passes.

### Next better experiment

Compare the BAAFF proxy against a vintage-safe ALFRED credit-spread construction before considering any app-facing use.

---

## 2026-08-02 — FRED stress interval ablation

Status: `completed — context-only`

Arm id: `stress-interval`

### Hypothesis

The point-in-time average of the historical credit-spread proxy, NFCI, VIX, Baa spread, dollar momentum, and inverted yield curve identifies stressed origins where widening the current power-law interval improves log-score/NLL without moving the median.

### Data/source changes

The experiment uses an authenticated FRED observations API cache from
`2010-07-17` with `WALCL`, `FEDFUNDS`, `DGS10`, historical proxy `BAAFF`,
`M2SL`, `T10Y2Y`, `NFCI`, `VIXCLS`, `BAA10Y`, and `DTWEXBGS`. Rows use latest
FRED revisions, per-series observed dates, and a conservative 30-day
`availableAfter` rule. `BAMLH0A0HYM2` begins at `2023-08-01` in the current
catalog; BAAFF is the explicitly labeled historical proxy and is not claimed
equivalent.

### Validation setup

Script: `scripts/backtest-fred-macro-experiments.ts` via `yarn backtest:fred-macro`.

- Baselines: `powerlaw-current` and `naive-current-price`.
- Validation: `2018-01-01 → 2022-12-31`; final holdout: `2023-01-01 → latest complete target`.
- Horizons: `14/30/60/90d`; daily origins plus horizon-spaced robustness.
- Parameter grid: interval scales `0/0.1/0.2/0.35/0.5/0.75`, selected on validation only.
- Metrics: NLL, mean/median absolute log error, 90% coverage, q05/q95 log pinball, paired 2,000-iteration horizon-length moving-block bootstrap, and Holm correction across three arms and four horizons.

### Report artifacts

- `docs/reports/results/btc-fred-macro-experiments.json`
- `docs/reports/results/btc-fred-macro-experiments.md`

### Result / verdict

Verdict: `context-only`. On the completed rerun, the holdout had `1,272`,
`1,256`, `1,226`, and `1,196` scored origins at 14/30/60/90d. NLL
improvement was `0` at every horizon, with Holm-adjusted `p=1.0` and no
positive one-sided bootstrap lower bound. The candidate outputs are identical
to baseline at all selected zero-effect parameters. Keep the stress signal
context-only.

### Rerun criteria

1. `yarn update:macro` succeeds with a real `FRED_API_KEY` and the cache contains rows covering 2018, 2020, and 2022.
2. Re-run the exact validation/holdout split with no parameter selection after `2023-01-01`.
3. Repeat with ALFRED vintages and publication/revision dates before considering any promotion.

### Next better experiment

Run the same stress interval ablation on a vintage-safe ALFRED cache with the stress threshold frozen before the new holdout. Keep the signal context-only until the corrected holdout gate passes.

---

## 2026-08-02 — FRED liquidity median ablation

Status: `completed — context-only`

Arm id: `liquidity-median`

### Hypothesis

A point-in-time liquidity composite from Fed balance-sheet growth, M2 growth, fed-funds change, yield-curve change, and dollar momentum shifts the current power-law log median enough to improve endpoint accuracy without degrading calibrated intervals.

### Data/source changes

Uses the authenticated ten-series FRED observations cache, latest revised
observations, per-series `observedDates`, and 30-day `availableAfter` lag
described in the shared FRED experiment report. The credit input is the
registered BAAFF historical proxy; the legacy `highYieldSpread` field remains
an alias only.

### Validation setup

The runner selects the liquidity coefficient from `[-0.1, -0.05, 0, 0.05, 0.1]` on `2018-01-01 → 2022-12-31` only, then scores the untouched `2023-01-01+` holdout at `14/30/60/90d` against `powerlaw-current` and `naive-current-price`. It reports NLL, absolute log error, pinball loss, 90% coverage, horizon-length block-bootstrap uncertainty, Holm-adjusted p-values, and horizon-spaced robustness.

### Report artifacts

- `docs/reports/results/btc-fred-macro-experiments.json`
- `docs/reports/results/btc-fred-macro-experiments.md`

### Result / verdict

Verdict: `context-only`. The selected validation coefficient was `0` at
14/30/60d and `-0.05` at 90d. Holdout NLL improvement was `0` at 14/30/60d
and `-0.030257` at 90d; the 90d one-sided lower bound was `-0.109442`, with
Holm-adjusted `p=1.0` and a `-0.018395` 90% coverage delta. The median signal
does not pass promotion; production routing remains unchanged.

### Rerun criteria

1. Refresh the cache successfully with authenticated FRED API observations spanning the BTC era.
2. Select the coefficient before the holdout and require positive corrected out-of-sample evidence with no median-error regression.
3. Re-run on ALFRED vintages before treating a positive result as more than research-only.

### Next better experiment

Use a frozen, vintage-safe liquidity composite and compare the median shift against a no-shift baseline on a newly accumulated holdout, with coefficient sign and magnitude selected only in the historical validation window.

---

## 2026-08-02 — FRED stress shock interval ablation

Status: `completed — context-only`

Arm id: `shock-interval`

### Hypothesis

A positive 30-day shock in the point-in-time stress composite, above a pre-registered one-standard-deviation threshold, identifies origins where widening only the forecast interval improves tail calibration.

### Data/source changes

Uses the authenticated FRED observations API loader and the same ten public
series as the other two arms. Stress-change z-scores use prior rows only; the
current macro observation is excluded from its own rolling mean and variance.
The completed cache uses BAAFF as the historical credit-spread proxy.

### Validation setup

The runner selects the interval multiplier from `0/0.1/0.2/0.35/0.5/0.75` using validation NLL only, then evaluates the untouched holdout at `14/30/60/90d` with daily and horizon-spaced origins. The report includes paired effect sizes, 2,000 moving-block bootstrap intervals, Holm correction, 90% coverage, q05/q95 pinball, and the median-error guardrail.

### Report artifacts

- `docs/reports/results/btc-fred-macro-experiments.json`
- `docs/reports/results/btc-fred-macro-experiments.md`

### Result / verdict

Verdict: `context-only`. The selected interval multipliers were `0.1`, `0`,
`0`, and `0.1` at 14/30/60/90d. Holdout NLL improvement was `-0.002779` at
14d, `0` at 30/60d, and `-0.003102` at 90d; the corresponding daily lower
bounds were `-0.008821`, `0`, `0`, and `-0.008560`, with Holm-adjusted `p=1.0`.
No shock interval passes the promotion gate; production interval and UI
behavior remain unchanged.

### Rerun criteria

1. Successfully refresh the ten-series cache with `FRED_API_KEY` and verify 2018, 2020, and 2022 rows.
2. Freeze the shock threshold and multiplier selection before the `2023-01-01` holdout.
3. Repeat with ALFRED vintages and reject any candidate that fails corrected daily or horizon-spaced robustness.

### Next better experiment

Test the frozen shock definition on vintage-safe observations with a new holdout, then compare a single widening rule against a no-shock negative control before considering any app integration.

---

## 2026-07-06 — Continuous residual feature-family redesign

Status: `completed`

### Hypothesis

The failed sparse/event feature studies may be too brittle. Continuous, lag-safe residual features across on-chain, derivatives, ETF, macro, sentiment, stablecoins, and COT families may improve residual-distribution calibration without directly overfitting the median forecast.

### Data/source changes

No production forecast inputs were enabled. The experiment added a lag-safe residual-feature dataset builder for feature families and horizons `7/14/30/60/90/180d`, with explicit source-date checks and holdout windows.

### Validation setup

Script: `scripts/backtest-feature-family.ts`

- Command: `npm run backtest:features-continuous`
- Baseline: current residual-decay distribution.
- Candidate: pre-holdout ridge residual model per family/horizon/holdout.
- Holdouts: `2022-01-01` where history supports it, otherwise `2025-01-01`.
- Metrics: q10/q50/q90 pinball loss, NLL, 80% residual coverage, sample counts, and block-bootstrap pinball-loss improvement intervals.
- Promotion gate: positive mean pinball improvement with positive lower95 and no material coverage degradation.

### Report artifacts

- `docs/reports/results/feature-continuous-all-2026-07-07T00-13-44-633Z.md`
- `docs/reports/results/feature-continuous-all-2026-07-07T00-13-44-633Z.json`

### Result / verdict

Verdict: mixed, report-only. Do not move the production forecast from these signals.

- `onchain`, `etf`, and `macro`: `context-only`; continuous residual gates did not beat the current residual-decay baseline.
- `derivatives`: `context-only`; sample-starved in the usable holdout.
- `sentiment` and `stablecoins`: `watch`; mean pinball improved in pockets, but bootstrap lower95 did not clear promotion.
- `cot`: `eligible-for-manual-review`; some gates cleared pinball/coverage criteria, but this remains report-only until reviewed and promoted explicitly.

### Rerun criteria

Rerun if:

1. New forward holdout history materially changes sample counts.
2. A family source or feature construction changes materially.
3. The residual baseline changes.
4. COT manual review produces a pre-registered promotion candidate.

### Next better experiment

Keep all families out of forecast alpha until a family-specific candidate is reviewed against fresh holdout data and the default `npm run backtest` gate passes with the signal enabled.

---

## 2026-07-06 — Kitchen-sink residual model

Status: `completed — rejected`

### Hypothesis

A walk-forward model using all available lag-safe feature families may improve residual quantile calibration more than single-family gates.

### Data/source changes

No new data source. The model consumes the existing lag-safe feature table and records selected feature names and training windows for each origin.

### Validation setup

Script: `scripts/backtest-residual-model.ts`

- Command: `npm run backtest:residual-model`
- Candidate: walk-forward kitchen-sink residual model.
- Baseline: current residual-decay distribution.
- Metrics: q10/q50/q90 pinball loss and 80% residual coverage.
- Leakage guard: every evaluation records training end date before evaluation origin.

### Report artifacts

- `docs/reports/results/residual-model-2026-07-07T00-14-32-622Z.md`
- `docs/reports/results/residual-model-2026-07-07T00-14-32-622Z.json`

### Result / verdict

Verdict: `disabled-negative-result`.

The kitchen-sink model did not beat pure residual decay broadly enough to enable new alpha. Keep it as a negative research result and do not wire it into production forecasts.

### Rerun criteria

Rerun only if:

1. The feature table changes materially.
2. A simpler pre-registered residual model is proposed.
3. Fresh forward data gives a materially larger evaluation window.

### Next better experiment

Prefer family-specific, interpretable residual hypotheses over a broad kitchen-sink model.

---

## 2026-07-06 — Buy-zone scoring diagnostics

Status: `completed`

### Hypothesis

Composite bottom-zone features may identify historically favorable entry zones, but BTC bottom samples are small and overlapping.

### Data/source changes

Added a report-only buy-zone summary based on residual percentile, MVRV percentile, realized-price distance, and drawdown pain.

### Validation setup

Script: `scripts/backtest-buy-zones.ts`

- Command: `npm run backtest:buy-zones`
- Metrics: 1y/2y forward returns, 1y max gain, 180d worst drawdown, event counts, and pooled sample diagnostics.
- Promotion gate: sample threshold must be met before any product wording can imply forecast alpha.

### Report artifacts

- `docs/reports/results/buy-zone-backtest-2026-07-07T00-14-33-435Z.md`
- `src/data/buy-zone-summary.json`

### Result / verdict

Verdict: `candidate/watch`, not forecast alpha.

Latest run: 4,929 scored points, 12 zones, latest score `0.647`, not heavy-buy. Event samples remain below the documented promotion threshold, so this remains context only.

### Rerun criteria

Rerun when the feature table updates or if thresholds are changed before looking at new holdout results.

### Next better experiment

Use buy-zone state as a watch/context overlay only. Do not let it move median forecasts or interval widths without a separate promotion gate.

---

## 2026-07-06 — Validation-weighted ensemble and tail-risk promotion gates

Status: `completed`

### Hypothesis

Validation-weighted blends of power-law, GBM-recent-drift, and MA-trend models, or conditional tail-risk interval multipliers, may improve forecast calibration after core-model and feature evidence is available.

### Data/source changes

No new source. Added explicit disabled configuration and report-only suites for ensemble and tail-risk candidates.

### Validation setup

Scripts:

- `npm run backtest:ensemble-suite`
- `npm run backtest:tail-risk-suite`

Baseline: current `powerlaw-current` forecast distribution. Production enablement requires the corresponding suite gate to pass when the config is explicitly enabled.

### Report artifacts

- `docs/reports/results/backtest-2026-07-07T00-13-11-162Z.json`
- `docs/reports/results/backtest-2026-07-07T00-13-11-162Z.md`
- `docs/reports/results/backtest-2026-07-07T00-13-13-889Z.json`
- `docs/reports/results/backtest-2026-07-07T00-13-13-889Z.md`

### Result / verdict

Verdict: report-only.

- Ensemble: `disabled`; it did not beat the best single member reliably enough to promote.
- Tail risk: `eligible-for-manual-review`, but `enabled=false`; conditional multipliers need explicit review before they can affect intervals.

### Rerun criteria

Rerun if:

1. The baseline model changes.
2. Ensemble member definitions or weights change.
3. Tail-risk flag definitions or multiplier grids change.
4. Manual review proposes enabling either feature.

### Next better experiment

Do not enable ensemble or tail-risk behavior unless the relevant config is changed intentionally and the enabled-mode `npm run backtest` gate passes.

## 2026-07-09 — Fixed-tau 120 replication with dependence and multiplicity controls

Status: `completed — rejected (pre-specified replication protocol)`

### Hypothesis

Conditioned on the app's existing static power-law curve, shortening residual mean reversion from `tau=210` days to the single pre-specified replication candidate `tau=120` days reduces endpoint forecast mean absolute log error at `14/30/60/90d` without materially degrading probabilistic calibration.

This is a replication/robustness test, not a fresh confirmatory holdout. Prior work already searched tau grids and inspected 2022+ and 2025+ results. The experiment therefore cannot authorize a production change regardless of its result; promotion requires a prospectively frozen forward holdout.

### Data/source changes

No data-source or production-model changes. Use the checked-in daily UTC BTC close history in `src/data/btc-history.json`. Compare only the existing fixed `tau=210` model with the single fixed `tau=120` candidate, holding the power-law curve and interval construction constant.

Known provenance limitation: static power-law coefficients may have been fitted with data later than some historical origins. The paired comparison isolates tau conditional on that curve but is not a fully point-in-time backtest of the entire model.

### Validation setup

Script: `scripts/backtest-tau-replication.ts`

- Baseline: current `powerlaw-current` behavior with `tau=210`.
- Candidate: identical model with fixed `tau=120`; no parameter selection in this run.
- Evaluation window: `2017-01-01` through latest origin with an observed target, reported in full and by `2017-2021`, `2022-2024`, and `2025+` subperiods.
- Horizons: `14/30/60/90d`.
- Primary metric: paired mean absolute log-error improvement, `|log(F_210/Y)| - |log(F_120/Y)|`.
- Secondary metrics: median absolute log error, bias, Gaussian NLL, q10/q50/q90 mean pinball loss, 80/90/95 coverage, and interval width.
- Dependence control: seeded moving-block bootstrap with block length equal to the forecast horizon and 10,000 iterations.
- Multiple testing: one-sided bootstrap p-values across the four primary horizons adjusted by Holm's method.
- Practical gate: at every horizon, at least 30 nominal non-overlapping equivalents, at least 1% relative mean absolute log-error improvement, positive uncentered 95% bootstrap lower bound against zero, Holm-adjusted `p < 0.05` against the stricter 1% practical null, no interval coverage loss greater than 2 percentage points, and no negative mean improvement in any reported origin subperiod.
- Failure criteria: failure of any gate, evidence of future target use, fewer than 30 nominal non-overlapping equivalents, or instability across origin subperiods. Regardless of point results, status remains `research-only` because no untouched final holdout exists.

### Report artifacts

- `docs/reports/results/tau-120-replication-2026-07-09T19-49-42-622Z.md`
- `docs/reports/results/tau-120-replication-2026-07-09T19-49-42-622Z.json`
- `docs/reports/results/backtest-2026-07-09T19-50-25-123Z.md`
- `docs/reports/results/backtest-2026-07-09T19-50-25-123Z.json`

### Result / verdict

Verdict: `rejected`; retain `tau=210`. The apparently promising short-tau result did not replicate over the broader `2017+` window and is too regime-unstable and selection-contaminated to promote.

Across the full pre-specified `2017+` evaluation, `tau=120` worsened mean absolute log error at every gated horizon:

- 14d: `-2.24%` relative improvement; lower95 `-0.004097`; Holm-adjusted `p=1.0`.
- 30d: `-2.66%`; lower95 `-0.008966`; Holm-adjusted `p=1.0`.
- 60d: `-1.94%`; lower95 `-0.012729`; Holm-adjusted `p=1.0`.
- 90d: `-2.43%`; lower95 `-0.019805`; Holm-adjusted `p=1.0`.

The candidate improved paired mean error for origins in `2022-2024` and `2025+`, but worsened origins in `2017-2021` at every horizon (`-0.00521/-0.00936/-0.01172/-0.01656` log-error improvement at 14/30/60/90d). That sign reversal fails the pre-specified origin-subperiod robustness gate. It shows regime instability; it does not rule out a time-varying tau effect.

Coverage deltas stayed within the 2 percentage-point guardrail, but NLL worsened at every horizon. No product, UI, configuration, or production forecast behavior was changed.

Reproduction and regression commands:

- `npm run backtest:tau-replication` — deterministic candidate report, verdict `rejected`.
- `npm run backtest` — quality gate `PASS`; robustness audit `PASS`.
- `npm run lint` — `PASS`.
- `npm test -- --run` — 11 files and 24 tests passed.

Independent role review also found that the current nominal holdouts are not clean: 2025+ has been repeatedly inspected; interval multipliers were calibrated and evaluated on 2022+; static power-law coefficient provenance is retrospective. Separately, residual-model training should purge rows whose `targetDate` is not yet known at the evaluation origin, and feature-family holdout training should purge targets crossing the holdout boundary. These issues further strengthen the no-promotion verdict.

### Rerun criteria

Do not rerun neighboring fixed tau values on the same history. Revisit residual-decay structure only if the baseline power-law curve changes materially or a distinct mechanism is pre-registered. Any promotion claim requires a prospectively frozen forward holdout with at least 30 non-overlapping 90-day outcomes.

### Next better experiment

Retain `tau=210`. The next better core-model experiment is a point-in-time nested walk-forward benchmark that fits structural coefficients and interval calibration using data available before each origin, then freezes a genuinely untouched prospective confirmation period. Do not search neighboring tau values on this evaluation window.

---

## 2026-07-09 — Expanding-window AR(1) residual-decay diagnostic

Status: `completed — rejected, report-only diagnostic`

### Hypothesis

A causal no-intercept expanding AR(1) estimate of the residual around the current power-law base may adapt mean-reversion speed through time and outperform fixed `tau=210` without using future prices.

### Data/source changes

No data or production changes. Use checked-in daily BTC closes and the current static power-law base. At each origin, estimate `phi = sum(r[t-1]r[t]) / sum(r[t-1]^2)` from residual pairs available through the origin, clip to `(0, 0.9999)`, and forecast `r[o+h] = phi^h r[o]`.

### Validation setup

- Report-only specialist diagnostic; not a pre-specified promotion test.
- Origin periods: `2022-2024` and `2025+`.
- Horizons: `14/30/60/90d`.
- Comparators: fixed `tau=120` and `tau=210`.
- Metric: median absolute log error.
- Limitations: already-inspected periods, retrospective structural-base coefficients, and no immutable standalone reproduction command. The result cannot support promotion.

### Report artifacts

- `docs/reports/results/adaptive-ar1-tau-diagnostic-2026-07-09.md`

### Result / verdict

Verdict: `rejected`. The estimator implied an effective tau near `742-750` days and lost to fixed `tau=120` in seven of eight period/horizon cells. It also generally lost to `tau=210` at longer horizons. The near-unit-root estimate likely absorbs structural-base drift and adds estimation variance without forecast benefit.

### Rerun criteria

Rerun only with point-in-time structural-base refitting, a frozen estimator specification and reproducible script, and a genuinely untouched prospective holdout.

### Next better experiment

Do not tune AR bounds or rolling windows on these evaluation slices. First build a nested point-in-time core-model benchmark that removes the static-base provenance problem.

---

## 2026-07-10 — Market channel moving-block candidate evaluation result

Status: `completed — needs-more-data; no runtime promotion`

### Hypothesis

Origin-safe pointwise q05/q95 bounds from moving-block empirical price paths may improve interval score over the frozen-residual channel for VOO and GLD while preserving calibrated coverage, tail loss, width, continuity, and deterministic output.

### Data/source changes

No production source or runtime forecast change. The report uses the checked-in VOO and GLD adjusted daily OHLCV histories. The shared US-session calendar was corrected so Juneteenth is treated as an exchange holiday only from 2022 onward.

### Validation setup

Run `npm run backtest:market -- --channel-path-baseline` and `npm run backtest:market -- --channel-path-candidates`. Origins use at least 1,000 prior rows; the final 40% is treated as outer evaluation; leads are 5/10/20/30/60/90/120/180 sessions. The frozen candidate is a 1,000-simulation, 10-session moving-block bootstrap over 504 origin-available innovations. Inference uses 2,000 paired moving-block bootstrap iterations and Bonferroni correction across two assets and three gated horizons. Seeds include asset, origin, horizon, candidate id, and configuration version. Curvature is diagnostic only.

### Report artifacts

- `docs/reports/results/market-channel-path-baseline-2026-07-10.md`
- `docs/reports/results/market-channel-path-baseline-2026-07-10.json`
- `docs/reports/results/market-channel-path-candidates-2026-07-10.md`
- `docs/reports/results/market-channel-path-candidates-2026-07-10.json`

### Result / verdict

Verdict: `needs-more-data` independently for S&P 500 and gold. The checked-in histories cannot supply 30 nominal non-overlapping outer outcomes at 90 and 180 sessions under the frozen split. Corrected uncertainty and/or coverage also fail at longer horizons. The candidate is therefore research-only even where point estimates improve interval score. Phase 3 runtime integration is not authorized; existing non-BTC channel behavior and all BTC behavior remain unchanged.

### Rerun criteria

Rerun only after enough genuinely new, uninspected observations exist to supply at least 30 non-overlapping outcomes at every promoted horizon, or after a separately pre-registered data extension with audited point-in-time provenance. Do not tune block length, lookback, quantiles, or seeds against these inspected outer results.

### Next better experiment

Freeze this candidate prospectively and accumulate outcomes. If earlier audited VOO/GLD proxy history is introduced, define the source and splice policy before inspecting results, then repeat nested selection and one untouched outer score.
### 2026-07-10 — CoinGecko scheduled-ingestion rate-limit mitigation

- **Status:** validated and deployed
- **Hypothesis:** Reusing CoinGecko's hourly market-chart payload for both price aggregation and the first UTC volume snapshot halves scheduled BTC requests while preserving the existing source and daily-candle convention, reducing shared-edge 429 failures without changing forecast inputs.
- **Data/source changes:** No source or feature change. The seven-day CoinGecko request count changes from two to one; 429 retries now honor `Retry-After` with a bounded 30-second delay and jitter.
- **Validation setup:** Normalization fixture for first UTC volume selection, focused Worker tests, full test/type/build gates, BTC and market backtests, preview/production scheduled invocation, and D1/API latest-date inspection.
- **Report artifacts:** Deployment/run evidence in the implementation handoff and `refresh_runs`; existing daily quote PRD and production D1 records.
- **Result/verdict:** Worker tests, full unit/build/lint gates, BTC and market backtests, and the 8-case browser/accessibility suite passed. The production Worker was redeployed with D1 bound and Cloudflare confirmed the `15 23 * * *` trigger. Live API smoke checks passed for BTC, S&P 500, and gold with forecast agreement; BTC retained the validated 2026-07-09 row when the upstream shared edge returned 429. This is validated operational plumbing only and does not alter forecast signals.
- **Rerun criteria:** CoinGecko response schema, volume semantics, retry policy, or source changes.
- **Next better experiment:** Add an authenticated CoinGecko plan or separately validated same-instrument fallback only if bounded retries remain unreliable over seven scheduled production runs.

---

## 2026-07-13 — BTC moving-average crossover reversal event study

Status: `completed — rejected; no statistically confirmed reversal signal`

### Hypothesis

A close-confirmed moving-average crossover can identify a BTC trend reversal early enough that the signed forward return after the signal exceeds the unconditional same-period return by a statistically and practically meaningful amount. The primary confirmatory endpoint is 30-calendar-day signed excess log return. Up-crosses are bullish (`+1`) and down-crosses are bearish (`-1`).

The frozen primary family contains exactly seven signals: close/SMA50, close/EMA50, close/SMA200, close/EMA200, SMA50/SMA200, EMA50/EMA200, and the canonical close/SMA200 rule with a fixed 1% hysteresis band. The 1% rule was added from the Brock-Lakonishok-LeBaron literature review before any experiment outcome was calculated and is included in the multiplicity correction. No other threshold, confirmation-day, volatility, volume, RSI, or cycle filter will be selected from the final holdout.

### Data/source changes

No data-source or product change. Use the checked-in daily UTC BTC OHLCV history in `src/data/btc-history.json`, pinned by file hash. The pre-run data audit found 32 malformed legacy OHLC candles between 2013-10-22 and 2017-04-06, so rows before `2018-01-01` are indicator warm-up only and are excluded from scored returns. SMA and EMA values are calculated only from closes through signal date `t`. A signal is available only after the UTC close at `t`; the hypothetical trade enters at `open[t+1]` and exits at `open[t+h+1]`, with a frozen 20-basis-point round-trip cost deducted from signed log return. This checked-in aggregate history is latest-revised rather than vintage data, and recent opens are reconstructed from CoinGecko hourly observations rather than executable exchange quotes.

Online research is context for the frozen hypotheses only. It does not authorize new runtime data, a parameter search, or a product/UI/forecast change.

### Validation setup

- Development audit: mature signals from `2018-01-01` through `2021-12-31`.
- Frozen historical holdout: signals on or after `2022-01-01`, through the latest signal with a mature forward target. It is not used to add, drop, or tune candidates. Because 2022+ BTC prices have been inspected elsewhere in this repository, this is not a pristine prospective holdout and cannot by itself authorize production promotion.
- Primary horizon: `30d`. Secondary robustness horizons: `7/14/60/90d`; secondary results cannot rescue a failed primary endpoint.
- Event definition: the signed difference changes strictly from `<= 0` to `> 0` (up) or from `>= 0` to `< 0` (down). Equality does not create repeated events. EMA initialization is the first observed close and uses `alpha=2/(window+1)` recursively.
- Primary statistic for signal `j`: `D_j = mean[s_i * (log(O[t+h+1]/O[t+1]) - mu_h) - cost]`, where `s_i` is `+1/-1`, `mu_h` is the unconditional mean entry-to-exit log return over every eligible date in the same evaluation period and horizon, and cost is `0.002`. This asks whether event timing adds information beyond BTC's period drift, rather than rewarding every bullish rule for BTC's positive historical drift.
- Secondary metrics: raw signed net return, median signed excess return, win rate, up/down event counts and effects, maximum drawdown of non-overlapping event trades, and development/holdout sign consistency.
- Dependence control: seeded circular moving-block bootstrap of the daily event/return series with block length at least the horizon for a 95% effect interval. A seeded circular-shift randomization test breaks signal/forward-return alignment while preserving crossover clustering and return dependence.
- Multiple testing: Holm adjustment across the seven primary 30-day candidate p-values. Secondary horizons and direction splits are explicitly descriptive.
- Promotion gate per candidate: at least 30 final-holdout events and at least 20 distinct 14-day crossing episodes, positive development and holdout mean effects, at least 1% mean signed excess log return after costs on the final holdout, positive 95% bootstrap lower bound, Holm-adjusted one-sided `p < 0.05`, and no sign reversal across `2022-2024` versus `2025+` when each subperiod has at least five events. Episode count is a power/dependence guardrail; raw alternating whipsaws are not treated as independent evidence.
- Failure criteria: any future-price use in feature construction, signal execution before the confirming close, failure of any promotion gate, or a result dependent on changing a frozen window/horizon/cost/test after holdout inspection.

### Report artifacts

- Script: `scripts/backtest-trend-reversal.ts`.
- Experiment reports: `docs/reports/results/trend-reversal-2026-07-13T17-57-48-796Z.md` and `.json`.
- Forecast regression reports: `docs/reports/results/backtest-2026-07-13T17-54-26-044Z.md` and `.json`.

### Result / verdict

Verdict: `rejected-no-confirmed-signal`. No candidate cleared the pre-registered 30-day historical-holdout gate, so no product, UI, regime, or forecast behavior change is authorized.

- Close/SMA50: 98 raw events and 33 distinct 14-day episodes; `+0.80%` mean net signed excess return; 95% moving-block interval `[-0.79%, +2.55%]`; Holm-adjusted circular-shift `p=0.51543`.
- Close/EMA50: 106 events and 36 episodes; `+0.21%`; interval `[-1.21%, +1.75%]`; adjusted `p=0.99012`.
- Close/SMA200: 32 events but only 11 episodes; `+2.13%`; interval `[-0.34%, +6.66%]`; exact all-shift raw `p=0.03889`, but Holm-adjusted `p=0.27222`. Its 2018-2021 development effect was `-2.37%`, so the apparent holdout effect reverses sign.
- Close/EMA200: 54 events and 12 episodes; `-0.31%`; interval `[-2.09%, +1.68%]`; adjusted `p=1.00000`.
- SMA50/SMA200 golden/death cross: only 9 events; `+1.13%`; interval `[-8.87%, +10.88%]`; adjusted `p=1.00000`.
- EMA50/EMA200: only 5 events and 4 episodes; `+2.21%`; interval `[-8.52%, +13.83%]`; adjusted `p=1.00000`.
- Close/SMA200 with the canonical 1% band: 20 events and 10 episodes; `+3.41%`; interval `[-0.84%, +9.86%]`; exact all-shift raw `p=0.03951`, but Holm-adjusted `p=0.27222`. Its development effect was `-2.83%`.

The unadjusted SMA200 hints are not statistically confirmed: both dependence-aware confidence intervals include zero, both fail family-wise multiplicity correction, both have too few independent episodes, and both reverse sign versus the frozen development period. Up/down diagnostics also show horizon and regime instability. Golden/death crosses are too sparse to evaluate credibly on this history.

Independent validation reproduced the seven primary event counts, up/down counts, point effects, maturity cutoff, episode counts, and Holm calculations. It also replaced an initially undocumented restricted-shift Monte Carlo diagnostic with exact enumeration of every nonzero circular shift; the corrected p-values are less favorable and leave the rejection unchanged. The final artifact records script and signal-library SHA-256 hashes because the experiment code is not represented by the reported HEAD commit. Moving-block and circular-shift inference remain approximate under BTC regime nonstationarity, which is an additional reason not to promote a historical hint.

Validation commands:

- `npm run backtest:trend-reversal` — deterministic verdict `rejected-no-confirmed-signal`.
- `npm test -- --run` — 27 files and 104 tests passed; the final focused suite contains seven point-in-time crossover, execution-alignment, maturity, episode, and Holm tests.
- `npm run lint` — passed.
- `npm run backtest` — forecast quality gate and robustness audit passed; this experiment did not change runtime forecasts.

### Rerun criteria

Rerun this frozen family only when genuinely new daily observations mature, the checked-in BTC source/UTC candle convention changes, or an independently motivated signal family is separately pre-registered. Do not search neighboring windows or confirmation thresholds on the 2022+ holdout.

### Next better experiment

If no candidate clears the gate, retain crossovers as chart context only and prospectively accumulate events. If exactly one candidate clears every gate, independently reproduce its math and run `npm run backtest` before considering any separately scoped app integration.

---

## 2026-07-13 — BTC canonical technical-indicator reversal study

Status: `completed — rejected; no statistically confirmed indicator reversal signal`

### Hypothesis

Canonical close-confirmed oscillator or band re-entry events may identify BTC trend reversals more reliably than the rejected moving-average crossover family. The primary confirmatory endpoint is 30-calendar-day signed excess log return after 20 basis points of round-trip cost.

The frozen family contains exactly four bidirectional rules. Each rule is one primary hypothesis; bullish and bearish splits are diagnostics only:

1. `rsi14-extreme-exit`: Wilder RSI(14) crosses above 30 after being at or below 30 (bullish), or below 70 after being at or above 70 (bearish). Average gain/loss is seeded with the simple mean of changes 1-14 and recursively smoothed as `(13 * previous + current) / 14`.
2. `bollinger20x2-reentry`: after a close outside the trailing SMA20 plus/minus two population standard deviations, the close re-enters the band. Lower re-entry is bullish; upper re-entry is bearish.
3. `stochastic14x3-extreme-cross`: `%K = 100 * (close - LL14) / (HH14 - LL14)` and `%D = SMA3(%K)`. A bullish K-over-D cross requires current K and D at or below 20; a bearish cross requires both at or above 80. A zero high-low range yields no signal.
4. `macd12x26x9-opposite-zero-cross`: MACD is EMA12 minus EMA26 and its signal is EMA9(MACD), all recursively seeded by the first available value. A positive histogram cross is bullish only while current MACD is at or below zero; a negative histogram cross is bearish only while current MACD is at or above zero.

No neighboring windows, thresholds, divergence definitions, candlestick patterns, confirmations, volume filters, or candidate combinations will be selected after outcomes are inspected.

### Data/source changes

No data-source or runtime change. Use the pinned checked-in daily UTC BTC OHLCV history in `src/data/btc-history.json`. Score only signals from `2018-01-01` onward; earlier data are indicator warm-up because the legacy history contains 32 malformed OHLC rows ending in 2017. The 2018+ slice has 3,112 consecutive daily rows, no missing/duplicate dates, zero nonpositive values, and no OHLC invariant violations.

All features use data through completed UTC candle `t`; a signal is available only after that close. Hypothetical execution is `open[t+1]` to `open[t+h+1]`. The cache is latest-revised rather than vintage data, and recent CoinGecko-derived opens are aggregate sampled observations rather than executable exchange quotes. Volume rules are excluded because volume provenance is materially less stable across the history.

### Validation setup

- Development audit: mature signals from `2018-01-01` through `2021-12-31`. It is used only for implementation/sign robustness, not parameter selection.
- Frozen historical holdout: mature signals from `2022-01-01` onward. The candidate family was frozen before inspecting its forward-return outcomes. Because this price period has been inspected by earlier repository studies, it is not a pristine prospective holdout and cannot alone authorize promotion.
- Primary horizon: `30d`. Secondary descriptive horizons: `7/14/60/90d`; they cannot rescue a failed primary endpoint.
- Primary statistic: `D_j = mean_i[s_i * (log(O[t+31]/O[t+1]) - mu_30) - 0.002]`, where `s_i` is `+1/-1` and `mu_30` is the mean eligible-date 30-day log return in the same evaluation period.
- Secondary metrics: raw signed net return, median excess return, win rate, bullish/bearish counts and effects, 30-day transitive episode count, greedy non-overlapping trade drawdown, subperiod effects, and largest-event contribution.
- Dependence: 5,000 circular moving-block bootstrap samples at frozen block lengths `30/60/90d`. All three 95% lower bounds must be positive for promotion.
- Timing null: 50,000 fixed-seed randomizations that circularly shift the complete four-signal vector jointly within each calendar year, preserving within-year signal clustering/correlation while breaking signal/forward-return alignment. This reduces but does not remove regime-nonstationarity concerns.
- Multiple testing: report Holm correction within the four new rules and a search-history Holm correction across all 11 primary rules: the seven previously tested MA rules plus these four. The 11-rule correction is the promotion p-value.
- Promotion gate: at least 30 holdout events, at least 20 distinct transitive 30-day episodes, at least 10 bullish and 10 bearish events, positive development and holdout effects, at least 1% holdout mean net excess, positive 30/60/90 block-bootstrap lower bounds, search-history Holm `p < 0.05`, no materially negative direction, positive `2022-2024` and `2025+` effects when each has at least five events, and no single event above 20% of absolute effect contribution.
- Failure criteria: future data in an indicator, same-close execution, a target crossing a split boundary, failure of any gate, or changing a frozen definition after seeing the holdout.

### Report artifacts

- Script: `scripts/backtest-indicator-reversal.ts`.
- Pure indicator library/tests: `src/lib/technicalReversal.ts` and `src/lib/__tests__/technicalReversal.test.ts`.
- Results: `docs/reports/results/indicator-reversal-2026-07-13T18-13-05-322Z.md` and `.json`.
- Forecast regression reports: `docs/reports/results/backtest-2026-07-13T18-10-43-134Z.md` and `.json`.

### Result / verdict

Verdict: `rejected-no-confirmed-signal`. No rule cleared the pre-registered 30-day historical-holdout gate, so no product, UI, regime, or forecast behavior change is authorized.

- Wilder RSI(14) extreme exit: 47 mature events and 21 distinct 30-day episodes; `-1.34%` mean signed net excess; 30/60/90-day block intervals `[-5.57%, +2.51%]`, `[-5.62%, +2.71%]`, and `[-5.69%, +2.79%]`; raw year-stratified shift `p=0.27421`; four-rule Holm `p=0.82264`; 11-rule search-history Holm `p=1.0`; development effect `-6.14%`.
- Bollinger(20,2) re-entry: 98 events but only 15 episodes; `-0.69%`; block intervals `[-4.06%, +2.67%]`, `[-3.83%, +2.74%]`, and `[-3.54%, +2.42%]`; raw `p=0.45365`; four-rule Holm `p=0.89234`; search-history Holm `p=1.0`; development effect `-5.07%`.
- Stochastic(14,3) extreme K/D cross: 131 events but only 15 episodes; `-1.47%`; block intervals `[-4.93%, +2.11%]`, `[-4.78%, +2.14%]`, and `[-4.36%, +1.87%]`; raw `p=0.44617`; four-rule Holm `p=0.89234`; search-history Holm `p=1.0`; development effect `-3.24%`.
- MACD(12,26,9) opposite-zero signal cross: 76 events but only 15 episodes; `+0.36%`; block intervals `[-3.62%, +4.17%]`, `[-3.76%, +4.50%]`, and `[-3.84%, +4.32%]`; raw `p=0.18178`; four-rule Holm `p=0.72711`; search-history Holm `p=1.0`; development effect `+1.39%`.

The three canonical contrarian/re-entry indicators had negative primary point estimates. MACD was the least-bad candidate, but its effect was below the 1% practical threshold, every confidence interval crossed zero, its bearish direction was `-0.96%`, and its effect changed from `-0.72%` in `2022-2024` to `+2.11%` in `2025+`. Secondary horizons do not supply a stable alternative: MACD was `+0.38%` at 14 days but negative at 7/60/90 days; RSI was `+0.85%` at 60 days but negative at 7/14/30/90 days and strongly negative in development. These are diagnostics, not candidate rescues.

The outcome is consistent with the online evidence: large BTC technical-rule studies find time-varying, selection-sensitive results, and pure out-of-sample Bitcoin profitability often disappears. OBV was not tested because the repository audit found materially less stable aggregate-volume provenance; CCI, ATR, divergence, and parameter variants were excluded before outcomes to avoid an open-ended search.

Independent validation used a separate Python implementation and exactly reproduced all development/holdout eligible-day counts, event/up/down counts, 30-day episode counts, unconditional drift, and primary effects. It confirmed the Wilder RSI, Bollinger, stochastic, and MACD formulas; prefix safety; next-open alignment; target maturity; block bootstrap; joint within-year shifts; 11-rule Holm correction; and gates. Verdict: keep the rejection. The final JSON pins the prior MA artifact SHA-256 used in the global correction and the implementation file hashes. It also discloses that the reported HEAD does not contain uncommitted experiment files and that the stratified-shift p-value is an approximate alignment rank test, not a directly centered test of `D=0`.

Validation commands:

- `npm run backtest:indicator-reversal` — deterministic verdict `rejected-no-confirmed-signal`.
- `npm test -- --run src/lib/__tests__/technicalReversal.test.ts src/lib/__tests__/trendReversal.test.ts` — 13 focused tests passed, including direct threshold/equality event fixtures.
- `npm test -- --run` — 28 files and 110 tests passed after the final amendment.
- `npm run lint` — passed after the final amendment.
- `npm run backtest` — forecast quality gate and robustness audit passed; this experiment did not change runtime forecasts.

### Rerun criteria

Rerun the frozen family only after genuinely new observations mature, an independent exchange-grade candle dataset is pre-registered, or source/candle semantics change. Do not search adjacent RSI, band, stochastic, or MACD parameters on the 2022+ outcomes.

### Next better experiment

If every rule fails, keep these indicators as chart context only and prospectively accumulate observations. If one rule clears all gates, independently reproduce it on exchange candles and run the forecast regression gates before considering a separately scoped integration.

---

## 2026-08-07 — Median structure ablation

Status: `planned — registered before implementation; report-only`

### Hypothesis

The shipped median's deterministic structural terms cost accuracy rather than adding it. Under the strict point-in-time benchmark the reconstructed policy loses to `naive-current-price` at all four gated horizons (`+1.48%` at 14d, `+2.56%` at 30d, `+0.16%` at 60d, `+0.33%` at 90d MALE). Deleting one structural term at a time — the horizon growth ratio `B(t_fut)/B(t_now)`, the four-year sinusoid, or both — will identify which term is responsible. Precedent: `no-future-pivots`, a deletion, produced the largest improvement recorded in this repo.

### Data/source changes

None. Checked-in daily UTC BTC OHLCV only. No new source, feature, or interval change.

### Validation setup

- PRD: `docs/PRDs/2026-08-07/E1_MEDIAN_STRUCTURE_ABLATION.md`.
- Arms, frozen: `A0` shipped policy; `A1` growth ratio set to 1; `A2` `c1 = c2 = 0`; `A3` full deletion (must reproduce `naive-current-price` to 1e-12, a correctness control, not a candidate); `A4` = `A1` + `A2`.
- `tau` is frozen at 210 in every arm. This is explicitly **not** a tau search; 60/90/120/150/300/420, volatility-conditional tau, and adaptive AR(1) tau remain blocked. Any arm that alters tau invalidates the experiment.
- Harness: existing 458-origin point-in-time schedule, five benchmarks, unchanged `PIT_SEED`.
- Primary metric: paired MALE improvement vs `A0`. Secondary: median absolute log error, bias, direction hit rate, plus CRPS/Winkler/PIT once P1 lands.
- Dependence/multiplicity: moving-block bootstrap, block `max(horizon, spacing)`, 1,000 iterations, Holm across four arms x four horizons (16 comparisons).
- Gate: >= 2% relative MALE improvement at a promoted horizon; Holm p < 0.05 with positive bootstrap 95% lower bound; <= 0.5% regression elsewhere; the arm must also beat `naive-current-price`; sign stability in every regime bucket with >= 5 samples; coverage loss <= 2 points.
- Blocked by `docs/PRDs/2026-08-02/EVALUATION_INTEGRITY_AND_PROPER_SCORING.md` Phases 1-2 (D3 improper pinball, D4 unapplied embargo).

### Report artifacts

- Planning artifact: `docs/PRDs/2026-08-07/E1_MEDIAN_STRUCTURE_ABLATION.md`.
- Planned results: `docs/reports/results/median-structure-ablation-YYYY-MM-DDTHH-MM-SS-sssZ.{json,md}`.
- Reproduction: `yarn backtest:median-ablation --arm A0..A4`.

### Result / verdict

Pending. No arm has been run. This entry registers the experiment before implementation or result inspection.

### Rerun criteria

Rerun only for a materially extended origin cohort (>= 60 new non-overlapping 90d outcomes), a change to the structural fit procedure, or a distinct pre-registered term decomposition. Do not rerun with adjusted tau, adjusted sinusoid period, or refitted coefficients on an inspected cohort.

### Next better experiment

If a deletion arm passes, freeze it into the prospective ledger and rerun the interval term-structure experiment on top of it, since the interval calibrates from this median's errors. If no arm passes, record that the median is at its noise floor at 60-90d and close median structure as a research direction.

---

## 2026-08-07 — Interval term structure and conformal calibration

Status: `planned — registered before implementation; ships disabled`

### Hypothesis

The interval's horizon term structure is mis-specified, independently of its shape. `sigma_base(H) = sigma_d * sqrt(SUM exp(-2k/210))` converges to `10.3 * sigma_d`, so dispersion stops growing with horizon, and `intervalMultiplierForHorizon` freezes at 0.59 above 365 days — the 10-year band equals the 1-year band. A fitted scaling law `sigma(H) = sigma_d * H^alpha`, split-conformal empirical quantiles on embargoed point-in-time errors, or their composition will produce simultaneous coverage at 80/90/95 that six fitted constants cannot.

### Data/source changes

None. `sigma_d` is frozen at the current blended estimator in every arm; dynamic volatility, EWMA/HAR, vol-of-vol and asymmetric widening remain blocked.

### Validation setup

- PRD: `docs/PRDs/2026-08-07/E2_INTERVAL_TERM_STRUCTURE_AND_CONFORMAL.md`.
- Arms, frozen: `B1` scaling law with `alpha` from `{0.35, 0.40, 0.45, 0.50, 0.55}` fitted on inner folds only; `B2` split-conformal quantiles on embargoed matured log errors with a minimum calibration count of 50 and explicit abstention below it; `B3` conformal on `B1`-standardised errors.
- q50 must be bit-identical in every arm.
- Primary metric: paired CRPS improvement vs baseline. Secondary: Winkler at 80/90/95, PIT KS, three-level coverage, mean log-width, width monotonicity in H.
- Holm correction is applied across the **combined** family of this experiment's arms and the fat-tail PRD's shape arm. Splitting the family across documents to weaken the correction is disallowed.
- Gate: >= 3% paired CRPS improvement at a promoted horizon; positive bootstrap 95% lower bound; Holm p < 0.05 in the combined family; PIT KS improved and not rejected at 5%; coverage within 2 points of nominal at all three levels simultaneously; width inflation <= 10% absent significant undercoverage correction; width strictly increasing 14 -> 3,650 days; parameter neighbours stable within 25%.
- Blocked by `docs/PRDs/2026-08-02/EVALUATION_INTEGRITY_AND_PROPER_SCORING.md` Phases 1-2.

### Report artifacts

- Planning artifact: `docs/PRDs/2026-08-07/E2_INTERVAL_TERM_STRUCTURE_AND_CONFORMAL.md`.
- Planned results: `docs/reports/results/interval-term-structure-YYYY-MM-DDTHH-MM-SS-sssZ.{json,md}`.
- Reproduction: `yarn backtest:interval-term-structure`.

### Result / verdict

Pending. This entry registers the experiment before implementation or result inspection.

### Rerun criteria

Rerun for a new outer-holdout cohort, a changed median (a promoted median-ablation arm requires a rerun), or a distinct pre-registered calibration mechanism. Do not search `alpha` off the frozen grid or tune the minimum calibration count on an inspected holdout.

### Next better experiment

If an arm passes it becomes the baseline for the implied-volatility experiment. If all arms fail, the binding constraint is `sigma_d` itself and the only untried input for it is forward-looking implied volatility.

---

## 2026-08-07 — Implied volatility as an interval input

Status: `planned — registered before implementation; report-only`

### Hypothesis

The interval scale is estimated entirely from trailing realised volatility. Deribit's DVOL index and ATM implied-volatility term structure are forward-looking estimates of that same quantity and have never been ingested. Substituting or blending implied volatility into `sigma_d` will improve CRPS at short horizons. No median adjustment is tested — directional constructions from risk reversal are blocked by existing rerun criteria and would be re-rejected.

### Data/source changes

New source: Deribit public `get_volatility_index_data` (BTC DVOL, daily) plus ATM IV by expiry where the availability audit permits. New `scripts/update-implied-vol-data.mjs`, `scripts/validate-implied-vol-data.mjs`, `src/data/implied-vol-history.json`, and a `check-data-freshness.ts` entry. Append-only merge, explicit `observation_start` with a first-date assertion, per-row `availableAfter` with a conservative publication lag, and `(series, as_of_date, observed_at, value)` storage — written specifically to avoid the D1 truncation and D2 bounded-lookback failures.

### Validation setup

- PRD: `docs/PRDs/2026-08-07/E3_IMPLIED_VOLATILITY_INTERVAL_INPUT.md`.
- Arms, frozen: `C0` baseline (whatever the term-structure/fat-tail work promoted, else current model); `C1` `sigma_d := DVOL / sqrt(365)`; `C2` `lambda * IV + (1 - lambda) * RV` with `lambda` from `{0.25, 0.5, 0.75}` on inner folds; `C3` IV term-structure slope scaling, run only if the audit finds usable multi-expiry data.
- Sample-size rule, frozen before the audit: DVOL history begins in 2021, so only 14d and 30d are eligible for promotion. 60d and 90d are development-signal-only regardless of outcome. If the audited first date is later than 2021-06-30, 30d also drops to development-only.
- q50 bit-identity is a gate.
- Gate: >= 3% paired CRPS improvement at 14d or 30d; Holm p < 0.05 across `{C1,C2,C3} x {14,30}` with positive bootstrap lower bound; >= 30 nominal non-overlapping matured outcomes at the promoted horizon within the DVOL era; coverage within 2 points at all three levels; PIT KS not rejected; `lambda` neighbours stable within 25%; no 60/90d CRPS regression beyond 0.5%; a tested fallback for missing or stale source days.
- Blocked by the evaluation-integrity PRD and by the vintage-archive PRD Phase 1.

### Report artifacts

- Planning artifact: `docs/PRDs/2026-08-07/E3_IMPLIED_VOLATILITY_INTERVAL_INPUT.md`.
- Planned results: `docs/reports/results/btc-implied-volatility-YYYY-MM-DDTHH-MM-SS-sssZ.{json,md}`.
- Reproduction: `node scripts/update-implied-vol-data.mjs --audit-only`, then `yarn backtest:implied-vol`.

### Result / verdict

Pending. This entry registers the experiment before implementation or result inspection. A Phase 1 audit failure against the availability contract is a complete and recordable outcome.

### Rerun criteria

Rerun when a development-only horizon accumulates >= 30 additional non-overlapping outcomes, when the baseline changes, or for a distinct pre-registered IV construction. Do not re-search `lambda` on an inspected holdout and do not appeal a rejection by adding expiry buckets after seeing results.

### Next better experiment

If implied volatility wins at 14/30d, test the variance risk premium (`IV - RV`) as a regime label for the conformal calibration set — using IV without ever placing it in the median. If it loses, close the input-class question for the interval scale.

---

## 2026-08-07 — Prospective ledger activation (protocol v2)

Status: `planned — process change; no forecast behaviour change`

### Hypothesis

Nothing in this repository can be promoted, under its own rules, for years. `src/data/prospective-forecast-ledger.json` has been hash-bound and empty since 2026-07-10; protocol `yellow-line-prospective-v1` Rule 2 admits only `YL-1`/`YL-2`, both rejected at Holm `p=1.0`, and Rule 5 requires 30 non-overlapping outcomes at the longest proposed horizon — roughly 7.4 years at 90d, versus ~14 months at 14d. Opening the candidate registry, allowing each horizon to promote on its own evidence, and automating the daily append will start the clock without weakening any statistical gate.

### Data/source changes

None to forecast inputs. New `workers/prospective-ledger-append` scheduled job running after the existing 23:15 UTC market-quote refresh; new `docs/reports/results/prospective-protocol-v2.md`; v2 genesis hash for the (empty) ledger.

### Validation setup

- PRD: `docs/PRDs/2026-08-07/E4_PROSPECTIVE_LEDGER_ACTIVATION.md`.
- Protocol v2 diff from v1 is limited to: Rule 2 open candidate registry (candidate id + config hash + backlog commit sha predating the freeze); Rule 5 per-horizon independent stopping rule; Rule 6 per-horizon review firing once; new Rule 9 daily automated append with gap rows and no backfill; new Rule 10 pre-registered safety stop on non-finite values, inverted intervals, or coverage collapse below 50% of nominal over 30 consecutive matured rows.
- Effect sizes, Holm correction, coverage tolerances, the 30-outcome count, the non-overlap counting rule, the no-outcome-driven-change rule, hash chaining, and interim-suppression are carried over verbatim. This is not a weakening of any gate.
- Acceptance is integrity, not accuracy: chain verification, per-origin idempotency, hand-checked non-overlap counting, horizon independence, suppression of interim comparisons, freeze-timestamp ordering, gap handling with backfill rejection, and a firing safety stop.
- Phase 4 freezes one candidate per horizon from the median-ablation, term-structure, or fat-tail work. If none produces a development signal, freeze the baseline-equivalent comparison (current policy vs `naive-current-price`) so the clock starts and the harness is proven in production.

### Report artifacts

- Planning artifact: `docs/PRDs/2026-08-07/E4_PROSPECTIVE_LEDGER_ACTIVATION.md`.
- Planned protocol: `docs/reports/results/prospective-protocol-v2.md`.
- Reproduction: `yarn evaluate:prospective-forecast` reports per-horizon pending counts.

### Result / verdict

Pending. The v1 protocol document is retained unmodified for provenance and will be marked superseded, not edited.

### Rerun criteria

The protocol is versioned rather than rerun. Any future change requires a v3 document and a new genesis, and may never be applied to a ledger that already contains rows.

### Next better experiment

Once rows mature, drive the public reliability surface from matured prospective outcomes rather than from backtests. The 14d horizon reaches its stopping rule roughly 14 months after the first freeze, which is the earliest any current accuracy work can reach production.

---

## 2026-08-15 — S&P 500 crisis challenger v2 context tab

Status: `completed — positive locked-holdout signal with uncertainty; context-only shadow integration`

### Hypothesis

A low-dimensional spline/logistic mapper applied to the existing S&P 500 base
classifier's temporally out-of-sample raw probability can improve calibration
for the target of crossing 15% below the recent 252-session high within the next
63 trading days, while leaving the base feature engine unchanged.

### Data/source changes

Source archive: the supplied `sp500-crisis-model-v2.zip` package, containing
`data/oos_predictions.csv`, `artifacts/current_score.json`,
`artifacts/comparison.json`, `MODEL_CARD.md`, and a Python/joblib deployment
bundle. The planned browser snapshot uses only deterministic JSON/CSV-derived
outputs; it does not add a live API or execute joblib in the web app. The VOO
history remains the existing S&P 500 price-context source.

### Validation setup

- PRD: `docs/PRDs/2026-08-15/SP500_CRISIS_MODEL_V2_TAB.md`.
- Strict development cutoff: `2015-09-23`, with last usable development row
  `2015-09-18`; locked comparison: `2016-2025`.
- Candidate selection: 126 fixed linear/spline mappers, expanding annual
  forward validation from 2006 through 2015, 100-calendar-day embargo, primary
  objective minimum Brier score.
- Holdout: 438 rows and 43 positive outcomes; paired calendar-year bootstrap
  uncertainty is retained from the supplied artifact.
- Runtime gate: show the challenger as imported shadow/context only. Do not
  change the accepted VOO price forecast or any shared forecast probability
  until a new registered validation experiment authorizes promotion.

### Report artifacts

- Planning artifact: `docs/PRDs/2026-08-15/SP500_CRISIS_MODEL_V2_TAB.md`.
- Preserved result summary: `docs/reports/results/sp500-crisis-model-v2-2026-08-15.md`.
- Machine-readable result: `docs/reports/results/sp500-crisis-model-v2-2026-08-15.json`.
- Source package: `sp500-crisis-model-v2.zip`.

### Result / verdict

The challenger improves average precision from `0.225161` to `0.248045`, ROC
AUC from `0.658993` to `0.660583`, Brier score from `0.084333` to `0.082754`,
and log loss from `0.310601` to `0.303813` on the locked holdout. The result is
promising but not statistically conclusive: the reported 95% intervals cross
zero, only four distinct crisis crossings occur, and both models miss the
March 2020 jump. Verdict: `context-only-shadow`; promotion is not authorized.

### Rerun criteria

Rerun before promotion for a genuinely unseen time period or crisis, a refreshed
base-model score snapshot, or a separately registered challenger/calibration
mechanism. Do not tune thresholds, spline shape, or deployment wording against
the inspected 2016-2025 holdout.

### Next better experiment

Accumulate a prospective score ledger tied to future base-model snapshots and
evaluate the challenger on a new, frozen period with at least one additional
independent crisis crossing. Promote only if the pre-registered proper-scoring,
calibration, event-warning, and uncertainty gates pass without changing the
existing VOO price forecast.


## 2026-09-09 — Production candle continuity and forecast integrity audit

- **Status:** Report-only diagnostic; production continuity defect confirmed. No model or data-source promotion.
- **Hypothesis:** The apparent price jump is missing historical candles at the bundle/runtime boundary, contaminating daily-return forecast inputs rather than a forecast anchor error.
- **Data/source changes:** None to runtime or tracked source datasets. Diagnostic copy inserts 15 missing Yahoo BTC-USD candles into captured production inputs, preserving the same latest quote; raw comparison and all three asset API responses are preserved.
- **Validation setup:** Inspect deployed bundle and live market/forecast endpoints; compare calendar continuity; recompute unchanged BTC forecasts at 14/30/90/180/365 days with and without missing candles; run `npm run backtest`, `npm test`, and `npm run lint`; replay failing fixtures using original commit `d1353bf` data.
- **Report artifacts:** `docs/reports/results/production-gap-audit-2026-09-09.md`, matching `.json`, `-tests.txt`, and `-lint.txt`; `docs/reports/results/backtest-2026-09-09T23-16-33-267Z.md` and `.json`.
- **Result/verdict:** API truncation to eight candles omits August 18–September 1 for BTC and nine sessions for each ETF. Inserting missing BTC candles reduces daily volatility from 2.60% to 2.12%; median remains unchanged but probabilities/bands change. BTC bundled-data accuracy and robustness gates pass; type checking passes; 186 tests pass and two fail from mutable fixtures (original input replay matches expectations). Production forecasts cannot receive a clean sign-off until continuity is repaired. This is diagnostic evidence, not validated alpha or permission to promote any experimental model.
- **Rerun criteria:** After candle pagination/backfill, continuity validation, browser/server repair parity, or frozen fixture changes; retain exact source provenance and verify the newly hydrated production inputs.
- **Next better experiment:** Registered repair validation with a bundle older than eight candles, an outage exceeding seven days, calendar-aware completeness, full browser/server forecast parity, and the existing backtest/regression gates.


## 2026-09-09 — Production candle continuity repair validation

- **Status:** `completed` — repair implemented and validated on bundled data; no model or data-source promotion.
- **Hypothesis:** The August 18 – September 1 price jump is caused by incomplete API reads at the bundle/runtime boundary, not by the forecast model. Returning the full requested interval, applying the same repair merge in browser and server, and refusing to treat a discontinuous series as current will remove the jump and restore honest daily-return inputs without touching any forecast constant.
- **Data/source changes:** None to tracked market datasets or forecast constants. New shared modules `shared/market-continuity.mjs` (calendar-aware gap assessment, contiguity guard, bounded backfill window) and `shared/market-data-smoke.mjs` (deployment health evaluation); typed wrapper `src/lib/marketContinuity.ts`. `functions/_shared/marketDataRepository.ts` replaces `ORDER BY date DESC LIMIT 8` with bounded ascending pagination (200 rows per page, 8 pages max). `src/lib/marketDataClient.ts` now merges every valid repair row, not only rows newer than the bundle tail, and applies the identical guard. The refresh worker widens its source window from a fixed seven days to the first hole or stored tail, clamped to `MAX_BACKFILL_DAYS = 400`, and reads Yahoo daily history when a bitcoin window exceeds the CoinGecko hourly range. Frozen test fixtures `src/lib/__tests__/fixtures/btc-history-last900-2026-07-15.json` and `voo-history-through-2017-01-03.json` (original inputs from commit `d1353bf`) replace mutable live history in the two golden tests.
- **Validation setup:** Red → green. Red run `npx vitest run` captured 7 failed files / 13 failed tests / 184 passed. New suites cover bitcoin daily gaps, ETF session gaps that ignore weekends and observed holidays, bounded enumeration of a ten-year gap, truncation at the last contiguous candle, forecast anchoring on contiguous history, bounded pagination limits, browser/server parity across three repair shapes, adaptive worker backfill (contiguous, outage older than the repair window, internal hole, equity sessions, bootstrap, clamp, long-window source switch), and the production smoke evaluator. Gates: `npx vitest run`, `npm run lint`, `npm run backtest`, `npm run build`.
- **Report artifacts:** `docs/reports/results/price-gap-fix-red.txt`, `docs/reports/results/price-gap-fix-green.txt`, `docs/reports/results/price-gap-fix-green-lint.txt`, `docs/reports/results/backtest-2026-09-09T23-47-45-101Z.md` and `.json`. Prior diagnosis: `docs/reports/results/production-gap-audit-2026-09-09.md`.
- **Result/verdict:** Green. 37 test files / 226 tests pass, typecheck passes, build passes, and the BTC backtest quality gate and block-bootstrap robustness audit pass unchanged (median absolute log error 0.05134 at 14d, 0.08216 at 30d, 0.13665 at 60d, 0.15113 at 90d, every challenger comparison positive at the bootstrap lower 95% bound). No forecast constant and no tracked market dataset changed. The speculative authenticated HTTP backfill endpoint proposed by the red worker tests was deliberately not implemented: the present incident needs complete reads, production D1 already holds the missing candles, and the scheduled refresh now recovers an outage on its own without exposing a new writable surface. This is an integrity repair, not validated alpha.
- **Review outcome:** An independent review of the diff found one defect the repair itself introduced and one it left open. `7ce1f3f`: the market calendar knew only recurring holidays, so an unscheduled NYSE closure looked like a missing candle and the guard would have truncated everything after it (assessed end to end, tracked VOO stopped at 2012-10-26 and GLD at 2006-12-29); the closure table is now pinned by a test asserting all three tracked datasets stay contiguous. `8f83802`: a repair window wider than 31 days reads bitcoin from Yahoo, and the refresh wrote every returned row, so closing a long hole would have restated correct CoinGecko candles in another provider's aggregation and left a seam mid-series — the same artifact class this work removes; behind the routine window a run now writes only missing dates. Also fixed there: an ETag that could serve a stale body while a hole was open, `observedLatestDate` taken from the paged read rather than the store, and the production check's undetected duplication of the worker's staleness thresholds.
- **Rerun criteria:** Rerun on any change to the market-data pagination, the continuity guard, the browser/server merge, the refresh worker's source window, or the frozen fixtures. Re-verify against production after each deployment with `npm run market-quotes:smoke`.
- **Next better experiment:** Re-audit forecast calibration on a fully contiguous live series once several weeks of repaired production data exist, since the recorded 2.60% blended daily volatility was inflated roughly 22.6% by the gap. A point-in-time VOO/GLD backtest on repaired history remains outstanding.

---

## 2026-10-26 — Yellow forecast path day-over-day stability diagnostic

- **Date:** 2026-10-26
- **Status:** `completed` (report-only diagnostic, no runtime change)
- **Hypothesis:** The jagged amber forecast path (`stochasticTraces[0]`, toggle "Forecast path") is re-drawn from a new random seed each day, so its shape for a fixed future date changes by more than any new information justifies.
- **Data/source changes:** None. Bundled `src/data/btc-history.json`, truncated to five consecutive origins (2026-08-12 → 2026-08-17).
- **Validation setup:** Build the BTC 90-day forecast with `buildMarketForecast` at origin N and N+1 and compare the primary trace on the 89 shared future dates. Metric: mean absolute log change per shared date. Run for `production-baseline` and `prefix-stable-v1`. Ad-hoc `tsx` script, not kept.
- **Report artifacts:** None kept. Numbers are recorded here.
- **Result/verdict:** Confirmed. Mean change per shared date between consecutive origins: `production-baseline` 6.2%–15.0%, `prefix-stable-v1` 9.4%–26.7%. One example: the 2026-11-12 point moved from 58,756 to 49,552 after one new candle. Cause: the seed depends on the origin (`anchorIndex` in baseline, origin date plus data hash in `prefix-stable-v1`), so every new candle re-rolls the full path. `prefix-stable-v1` fixes horizon stability only, not origin stability. Nothing persists a published path: `src/data/prospective-forecast-ledger.json` has 0 rows and the planned daily append worker (`E4_PROSPECTIVE_LEDGER_ACTIVATION`) does not exist under `workers/`. The UI toggle description "Show the median forecast path" is also wrong: the path is one sampled scenario, not the median.
- **Rerun criteria:** Rerun after any change to trace seeding, block bootstrap, or primary-trace selection.
- **Next better experiment:** Pre-register a date-keyed common-random-numbers generator (innovation blocks keyed by target calendar block and trace index, not by origin), so consecutive origins reuse the same shocks and the path moves only with the new close. Gate it on (1) day-over-day path change, and (2) terminal distribution non-inferiority under the rolling-origin path diagnostics required for `prefix-stable-v1`. Separately, build the E4 daily append so published forecasts persist and can be scored.

---

## 2026-10-26 — Date-keyed yellow forecast path (`date-keyed-v1`)

- **Date:** 2026-10-26
- **Status:** `rejected — persistence gain real, realism gates failed; report-only`
- **Hypothesis:** The BTC yellow path re-rolls every day because its seed depends on the origin. If each future calendar block (14 days, aligned to the UTC epoch) takes its bootstrap source block through rendezvous hashing over source dates, keyed by trace index and target block only, consecutive origins replay the same shocks. Then the path changes only with the new close and rare source-window edge changes, while every innovation is still a 14-day block of the same rescaled 730-day residual history. So the path keeps its distribution.
- **Data/source changes:** None. Bundled `src/data/btc-history.json`. Median, interval, heatmap, and candle models stay unchanged. BTC only. S&P 500 and gold need their own verdict.
- **Validation setup (frozen before results):** Script `scripts/analyze-forecast-path-persistence.ts`. Origins every 7 days from 2022-01-01 to the last origin with a matured 90-day target. Horizons 30 and 90 days. Paired comparison of `production-baseline` and `date-keyed-v1`.
  - Primary gate (persistence): mean absolute log change of trace 0 on shared future dates between origin N and N+1. Candidate must cut it by at least 50%.
  - Safety gates (all 12 traces, terminal values): realized-price coverage of the 12-trace min–max range must stay within 2 percentage points of baseline. Ensemble CRPS (relative to price) must not get worse by more than 2%.
  - Path realism (medians over origins and traces): daily log-return volatility, lag-1 autocorrelation of absolute returns, and max drawdown must stay within 10% relative of baseline.
  - Regression: `npm run backtest` unchanged, related tests, typecheck, build, and a visual chart check.
  - Pass → BTC runtime default moves to `date-keyed-v1`. Fail → candidate stays report-only.
- **Report artifacts:** `docs/reports/results/forecast-path-persistence-2026-10-26.md` and `.json`.
- **Result/verdict:** Fail on the frozen gates; keep production on `production-baseline`. Persistence passed: mean day-over-day change of trace 0 fell from 11.77% to 2.36% at 30d and from 16.83% to 2.24% at 90d. CRPS, daily volatility, and drawdown passed at both horizons. Failed at 30d: range coverage 86.50% vs 83.97% (gap 2.53 pp, limit 2 pp, candidate better) and |r| ACF(1) 0.039 vs 0.023 (limit 10% relative). 90d passed every gate. The gates are not tuned after the fact. Artifacts: `docs/reports/results/forecast-path-persistence-2026-10-26.md` and `.json` (run at `7767d7b+dirty`). Policy is reachable only through the explicit `pathPolicy` option, like `prefix-stable-v1`. Red-green test: `forecastPathStability.test.ts`, "should keep the BTC date-keyed path when one new candle arrives".
- **Rerun criteria:** Rerun on any change to the BTC trace generator, lookback window, block length, or innovation scaling. Do not loosen the 30d gates against these outcomes.
- **Next better experiment:** Pre-register the |r| ACF(1) gate as an absolute tolerance (0.02) instead of 10% relative, since both values are near zero, and make coverage one-sided (candidate no worse than baseline minus 2 pp). Apply this to a new origin cohort only. This is a new pre-registration, not a rerun.


---

## 2026-10-26 — Median forecast line as the main amber line (precision)

- **Date:** 2026-10-26
- **Status:** `completed — UI change authorized by measured out-of-sample gap; no forecast model change`
- **Hypothesis:** The jagged amber path (`stochasticTraces[0]`) is one random sample around the median, so its error exceeds the median's. Showing the existing median as the main line is more precise without changing any forecast number.
- **Data/source changes:** None. Bundled `src/data/btc-history.json`.
- **Validation setup:** Weekly origins from 2022-01-01. Mean absolute log error (MALE) at the terminal date for the median (`forecast`), trace 0, and the most central trace (smallest mean `|log(trace/forecast)|` over the first 14 forecast rows). Horizons 14, 30, 90. Ad-hoc script (not kept). 229–240 origins per cell.
- **Report artifacts:** Numbers recorded here.
- **Result/verdict:** Median MALE 0.068 / 0.102 / 0.160 at 14/30/90d. Trace 0 (production-baseline) 0.106 / 0.143 / 0.211. Trace 0 (`date-keyed-v1`) 0.111 / 0.157 / 0.268. Most central trace 0.073 / 0.142 / 0.220 (baseline). The median beats every visible path at every horizon (path error is 30-55% higher). Shipped: the smooth median line is visible with "Forecast path" and drawn thick; trace 0 is thin and faint behind it; the toggle text no longer calls the sample a median. `npm run backtest` does not apply: the median and the interval are unchanged. The 2026-07-10 "keep the jagged line primary" constraint is reversed at the owner's request, 2026-10-26.
- **Rerun criteria:** Rerun if the median model or the trace generator changes.
- **Next better experiment:** Run the existing `npm run backtest -- --cycle-suite` (never run, `docs/reports/results/backtest-2026-09-09T23-47-45-101Z.md:213`) and a frozen-offset median calibration candidate: one offset per horizon fitted on 2017-2021 errors only, gated by `npm run backtest`.

---

## 2026-10-27 — Critical-area bug scan repairs (13 findings, red → green each)

- **Date:** 2026-10-27
- **Status:** `completed — integrity repairs only; no forecast constant, no tracked dataset, and no validated-alpha claim changed`
- **Hypothesis:** Every finding in `docs/reports/critical-bug-scan-2026-10-26.md` is reproducible as a failing test, and the listed smallest fix removes the defect without moving any accepted model output. Two findings had to be scoped as consistency repairs rather than model changes: the S&P 500 summary now uses the chart's interpolated CSR curve at every accepted horizon (anchors unchanged), and both non-BTC heatmaps now simulate the distribution their own summary publishes.
- **Data/source changes:** None to tracked datasets. `.github/workflows/forecast-data-update.yml` stops staging the nonexistent `package-lock.json`. `scripts/update-btc-data.mjs` merges repairs by date, refuses to write when a date is uncovered, and persists through tmp+rename; exporting `mergeRepairCandles` adds the import guard both update scripts needed. `shared/us-market-calendar.mjs` gains `isCompletedCandleDate` (shared by `scripts/update-market-data.mjs` and the refresh worker's Yahoo normalizer), caches holidays per year, and normalizes an intraday `throughDate`. `src/lib/csrV1.ts` walks the shared exchange calendar instead of a private weekday/holiday ladder. `src/lib/marketForecast.ts` and `src/lib/data.ts` gained `buildGenericModelInputs`, `genericHeatmapDriftIncrements`, `genericHeatmapLogVarianceIncrements`, `heatmapIntervalLogVariances`, and `buildMarketForecastSummary`. `src/lib/forecastInterval.ts` exports the existing `effectiveSigmaScaleForHorizon`. `functions/api/market-data.ts` validates on the response body. `src/lib/marketDataClient.ts` and `functions/_shared/marketDataRepository.ts` reuse `applyContinuityGuard`/`withOHLCV`.
- **Validation setup:** Red → green per finding, one runnable check each. New/extended suites: `scriptGuards` (staged workflow paths exist), `updateBtcData` (sparse successful repair preserves cached dates; an uncovered date is reported before a write), `marketCandleCompletion` (production cron 14:15 UTC and the worker's 23:15 UTC cron, both providers), `csrV1` (summary equals the rendered path at 60/120/200 days; session counts equal the shared calendar across the Carter and Sandy closures), `heatmapDistribution` (gold heatmap median and width equal its summary at 30/365/3650; S&P heatmap terminal variance equals the projection's, including the retained 180-day width; BTC heatmap terminal log width equals the published interval sigma at 365/1825/3650 within a declared 12% sampling tolerance), `marketDataClient` (offline gapped bundle anchors on its last contiguous candle), `usMarketCalendar` (date string, midnight and intraday Date give identical counts), `market-api` (304 on an unchanged body, 200 with the correction after an OHLCV repair), `forecastSummaryPath` (a summary request generates zero chart rows and zero heatmap cells; summary equals the full build for BTC 180, S&P 500 60, gold 365), `marketQuoteDerivation` (BTC cap doubles with the repaired close on both merge paths; ETF proxies stay zero). Gates run: `npx vitest run` (42 files / 253 tests pass), `npm run lint`, `npm run build`, `npm run backtest`, `npm run backtest:market`.
- **Report artifacts:** `docs/reports/critical-bug-scan-2026-10-26.md` (the audit), `docs/reports/results/backtest-2026-10-27T00-14-32-492Z.md` and `.json` (BTC quality gate and block-bootstrap audit, unchanged: 0.05134 / 0.08216 / 0.13665 / 0.15113 median absolute log error at 14/30/60/90 days, every challenger positive at the bootstrap lower 95% bound).
- **Result/verdict:** All 13 findings closed. The two P1 defects are the ones that mattered: the scheduled workflow could not commit or deploy, and a sparse successful BTC repair replaced the cache with a subset of it (the recorded reproduction deleted three valid dates; the merge test asserts they survive). S&P 500 summary and chart now agree at every accepted horizon — an off-anchor 60-day request moves from `$729.27` to the chart's `$720.88` median. Gold's 3,650-day heatmap median moves from the double-corrected `$1,629.25` to the declared `$2,959.22`. The S&P heatmap regains the retained 180-day variance it was missing (0.008442 → 0.012354, i.e. 68.3% → 100%). The BTC heatmap now widens with the published long-horizon policy instead of saturating. `npm run backtest` is bit-identical to the prior run (the median and interval models are untouched) and `npm run backtest:market` passes at every horizon (S&P 500 improvement 10.24/20.54/24.39% at 30/90/180; gold 1.36/7.65/8.54%; cov90 within 88.2–92.3%). The one intentionally visible output change is the BTC heatmap width at 180–365 days, which previously over-widened against the calibrated 0.59 multiplier: it is now the published interval, not an independent one.
- **Rerun criteria:** Rerun on any change to the ingestion completion rule, the continuity guard, the ETag/validators, the heatmap generators, the CSR session ladder, or the summary path. Re-run `npm run backtest` and `npm run backtest:market` after any forecast-path change, since `backtest` scores only the median and cannot catch a heatmap distribution regression.
- **Next better experiment:** Add a distribution-level gate — simulated terminal quantiles versus the published interval with a declared sampling tolerance, for all three assets — to `npm run backtest`. Today the heatmap/interval mismatch in findings 5–7 survived because nothing scored the heatmap. Separately, the gold and S&P 500 heatmaps still derive their median from the base path while the summary uses a horizon-specific median for gold at 365 days; a horizon-consistent median is a candidate, not a repair.

## 2026-10-30 — Projected chart candles: date-keyed noise around the median

- **Status:** Shipped (display only).
- **Hypothesis:** The projected candles drew scenario trace 0, a free random walk whose seed includes the horizon. It re-rolled on every horizon change and, over multi-year views, fell far below the power-law floor (owner report, 2026-10-30). Candles drawn as the median path plus bounded, date-keyed noise stay deterministic across horizons and stay near the most probable price.
- **Data/source changes:** None to the forecast. `projectCandles` in `src/components/chart/dataTransforms.ts`: daily shock = 90-day realized daily vol × N(0,1) seeded by calendar date; the gap to the median decays with a 30-day half-life; closes bounce off the floor with the existing `projectTraceAboveLowerBound`. The model line is one solid curve (`powerLawModel`) through history and forecast; no bending to the last close. Sampled traces now show only with the scenarios toggle.
- **Validation setup:** Red → green. `forecastPathStability.test.ts` "should draw the same projected candles on shared dates when the horizon changes" (BTC, S&P 500, gold; 30→90, 90→180, 180→365) fails on the trace-based candles and passes now. `Chart.test.ts` covers trace independence, wick containment, the floor, and model-line continuity. Visual check at 6M and 5Y.
- **Report artifacts:** None. `npm run backtest` does not apply: median, interval and heatmap are unchanged.
- **Result/verdict:** Pass. Candles no longer change with the horizon, and nothing falls below the floor in the 5Y BTC view.
- **Rerun criteria:** Any change to the median path, the floor model, or the candle noise parameters.
- **Next better experiment:** Calibrate the noise scale against realized 30–90 day path roughness (volatility and ACF), so the texture matches the statistics as well as the scale.

## 2026-11-05 — S&P 500 and gold session volatility term structure

- **Status:** Promoted (forecast width only, both assets).
- **Hypothesis:** One realized volatility times the square root of the horizon misprices width. It ignores that volatility clusters and reverts, and gold applied a per-session volatility per calendar day. An EWMA spot variance that reverts geometrically to a long-run level, summed over market sessions, gives a better quantile forecast.
- **Data/source changes:** None at runtime: price-only, from the bundled and live OHLCV. Research only: S&P 500 index (^GSPC), VIX (^VIX) and gold futures (GC=F) daily closes from Yahoo, fetched by `scripts/research-market-volatility.ts`. `src/lib/marketForecast.ts` adds `SP500_VOL_TERM_STRUCTURE` (half-life 21, persistence 0.995, long-run daily vol 0.0106, c 0.86) and `GOLD_VOL_TERM_STRUCTURE` (42, 0.97, 0.0115, 1.0). `genericLogScaleAtDay` routes the band, the heatmap and the summary through them. The median, the stochastic traces, the channel and the gold 365-day ridge width are unchanged.
- **Validation setup:** Parameters were searched on origins before 2019 only (`npm run research:market-volatility`). The gate is `npm run backtest:market-production`: production code at every 5th session, calendar-day horizons 7-365, and an incumbent arm with the same inputs minus the term structure. Holdout is origins from 2019 on. Metrics are pinball loss over q05-q95, 80%/90% coverage and Brier, with Newey-West t statistics. Gate: no holdout horizon regresses, mean gain ≥ 1%, 90% coverage within 85-95% or no worse than the incumbent. Red → green: `volTermStructure.test.ts`, 5 of 6 tests fail on HEAD.
- **Report artifacts:** `docs/reports/results/market-vol-term-structure-2026-11-05.md` and `.json`.
- **Result/verdict:** Pass for both assets. S&P 500 holdout pinball improves +2.8% to +7.6% at every horizon (t 1.3-3.3; 7, 14, 90 and 365 days have t > 2.5). Coverage moves to nominal (80% band 78.6-86.1% instead of 83.9-88.5%). Gold improves +6.5% to +7.9% on train (t 2.4-8.4) and +0.8% to +2.8% on holdout (t 0.5-3.1). Its 80% band moves from 86-87% to 79-82%. Caveat: gold c = 1 was chosen after the pre-2019 optimum c = 0.86 failed holdout calibration.
- **Rerun criteria:** A volatility regime outside 2008-2026, a change to the median models (CSR v1, gold momentum or the ridge), or a source swap for VOO/GLD.
- **Next better experiment:** Feed VIX through the market-quote worker so the S&P width can use it fresh. Implied vol scored +9.0% mean holdout gain against +5.3% price-only (see the next entry). After that, test asymmetric S&P quantiles for the negative skew.

## 2026-11-05 — Implied-volatility width and gold median variants

- **Status:** Report-only (implied vol); rejected (gold median variants, gold c = 0.86).
- **Hypothesis:** (a) VIX/GVZ predict forecast width better than realized volatility. (b) Gold forecasts improve with a session-unit median, a zero or expanding-mean median, or other momentum weights and caps. (c) The pre-2019 optimal gold width (c = 0.86) holds on 2019+.
- **Data/source changes:** Research only. ^VIX from Yahoo, lagged one session. GVZ from `gold-macro-history.json`, lagged one session.
- **Validation setup:** The same split and metrics as the entry above, scored against the cached production incumbent. Parameters were chosen on pre-2019 data.
- **Report artifacts:** `docs/reports/results/market-vol-term-structure-2026-11-05.md` ("Tried and not promoted").
- **Result/verdict:** (a) VIX, c = 0.70: S&P holdout +5.6% to +11.6% at every horizon (t 1.9-5.5). This is the strongest signal found, but it stays report-only. Production has no fresh VIX: bundles refresh about monthly and live VOO candles run past them. Superseded for S&P 500 VIX by the 2026-11-05 live VIX feed entry. GVZ adds nothing over EWMA for gold. (b) No gold median beats the calendar-day momentum incumbent on both periods. The session-unit fix scores MAE train +0 to +3.9% and holdout −0.1 to −4.2%, all |t| ≤ 1.6. A zero median loses 21.6% holdout pinball. (c) c = 0.86 under-covers 2019+: 90% band 84.7-87.1%, 80% band 74-78%.
- **Rerun criteria:** (a) once VIX is in the D1 quote store with daily refresh. (b) New gold predictors, for example central-bank demand or real-rate surprises, with a fresh holdout.
- **Next better experiment:** Add ^VIX to `workers/market-quote-refresh` and the runtime merge. Then gate the VIX width with `backtest:market-production`, falling back to EWMA when VIX is stale.

## 2026-11-05 — S&P 500 width from a live VIX feed

- **Status:** Promoted (S&P 500 width only; worker and D1 deploy pending owner approval).
- **Hypothesis:** VIX implied variance predicts S&P 500 forecast width better than realized volatility, and a daily refreshed feed removes the staleness that kept the earlier VIX study report-only. The price-only EWMA covers days with no fresh VIX close.
- **Data/source changes:** `workers/market-quote-refresh` refreshes `^VIX` into D1 as series `vix`; `/api/market-data` returns `impliedVolRows` for S&P 500 and the client merges them. `src/data/vix-history.json` is bundled (2010-09-09 to 2026-11-04) and written by `scripts/update-market-data.mjs`. `src/lib/marketForecast.ts` adds `SP500_VIX_TERM_STRUCTURE` (horizon 365 days, persistence 0.998, long-run daily vol 0.0106, c 0.7). Spot is `(VIX/100)^2/252` from the VIX close of the session before the origin. A stale VIX is never carried forward; the model falls back to the price-only EWMA term structure, and past 365 days it adds the price-only term-structure increments. Worker and D1 are not deployed.
- **Validation setup:** Research fit on origins before 2019 only (^GSPC 1991-2018). The gate is `npm run backtest:market-production`: production code every 5th session, calendar-day horizons 7-365, challenger arm VIX and incumbent arm price-only EWMA on the same inputs. Holdout is 2019 on. Metrics are pinball over q05-q95, 80%/90% coverage and Brier, with Newey-West t. Gate: no holdout horizon regresses, mean gain ≥ 1%, 90% coverage within 85-95% or no worse than the incumbent.
- **Report artifacts:** `docs/reports/results/sp500-vix-width-2026-11-05.md` and `.json`.
- **Result/verdict:** Pass. Three gates pass (S&P 500 vs legacy, S&P 500 vs priceOnly, gold vs legacy). S&P 500 holdout pinball improves +2.8% to +4.9% at every horizon vs priceOnly (t 1.5-3.9), mean +3.9%, and 90% coverage stays at 86.4-90.3%. Train at 180 days is negative (−3.0%, t −1.12). At long horizons c = 0.70 is too narrow (730 days −2.6%, 1,825 days −7.4%, 90% coverage 68%), which is why VIX stops at 365 days.
- **Rerun criteria:** A volatility regime outside 2008-2026, a VIX source swap, a change to the quote worker or D1 series, or a change to the S&P median.
- **Next better experiment:** Use the VIX term structure (VIX3M/VIX6M) for the 90-365 day range, so the width follows the implied curve instead of flat VIX.

## 2026-11-05 — Gold long-horizon median and projected channel

- **Status:** Promoted.
- **Hypothesis:** Extrapolating recent momentum forever overstates gold medians beyond one year. Capping momentum at 365 calendar days and continuing at a long-run 4%/yr drift cuts 5-10 year MAE. A projected channel trend built from a rolling SMA of the horizon-independent reference path also removes the floor that sat above the median for 10 years.
- **Data/source changes:** `src/lib/marketForecast.ts` adds `GOLD_MOMENTUM_DAYS = 365` and `GOLD_LONG_RUN_DRIFT = Math.log(1.04) / 365` per calendar day. `genericMedianLogReturnAtDay` owns the median curve; the stochastic traces, the heatmap increments and `computeGenericProbabilityForecast` use it. The projected channel trend is now a rolling SMA of the reference path, with the history window (gold 252 days, S&P 500 126). Days ≤ 365 are unchanged. Research data: monthly spot gold 1972-2026 from datahub.io/core/gold-prices.
- **Validation setup:** `npx tsx scripts/research-gold-long-median.ts --csv <monthly.csv>` scores the MAE of the log return against the momentum-forever incumbent at 12/24/60/120 months, for origins 1975-2003 and 2004+, with Newey-West t on the per-origin error difference. The gate is `npm run backtest:market-production`; its horizons stop at 365 days, where the median is unchanged.
- **Report artifacts:** `docs/reports/results/gold-long-horizon-median-2026-11-05.md`, `scripts/research-gold-long-median.ts`.
- **Result/verdict:** Pass. Chosen E (1 year momentum, then 4%/yr) gains +12%/+31%/+42% at 2/5/10 years in 1975-2003 (t 2.5/3.0/2.6) and +7%/+18%/+63% in 2004+ (t 1.1/0.8/4.2); 1 year ties by construction. All three gate arms pass. Live 10Y median $760 (+106%) → $564 (+53%), 10Y p(up) 0.89 → 0.77. Caveats: 4%/yr is a round prior, not fit; the 365-day ridge median (+33%) is still steeper than the 2Y path; the research data is spot gold, not GLD.
- **Rerun criteria:** New gold source or holdout, a change to `GOLD_MOMENTUM_DAYS`, `GOLD_LONG_RUN_DRIFT` or the channel window, or retirement of the 365-day ridge.
- **Next better experiment:** Fit the long-run drift on real rates or inflation, or retire the 365-day ridge in favour of a smooth momentum decay.

---

## 2026-11-17 — Frozen BTC median offset replay

- **Status:** `rejected (report-only; registered before scoring)`
- **Hypothesis:** A fixed log-price offset learned from pre-2022 endpoint errors reduces the shipped BTC median's out-of-sample absolute log error without degrading interval calibration.
- **Data/source changes:** Use the refreshed bundled BTC UTC daily close series. The candidate introduces no inputs. The current-policy replay uses today's fixed power-law coefficients, so applying it to earlier dates has a historical vintage limitation. Treat the historical windows as development evidence only.
- **Validation setup:** One candidate at each of 14/30/60/90 days. Fit the median of `log(actual / incumbent q50)` on weekly origins from 2017-01-01 whose targets mature by 2021-12-31. Shift all incumbent quantiles by `exp(offset)` and retain log width. Evaluate a fixed weekly schedule starting 2022-01-01 against the incumbent and current-price/GBM driftless baselines. The refreshed outcomes whose target dates are after 2026-11-05 are reported separately and are underpowered. A clean confirmation begins with origins after 2026-11-17.
- **Gate:** At least 2% lower paired mean absolute log error at a useful horizon and lower error than price persistence. Require positive 95% circular moving-block bootstrap lower bound (5,000 replicates, block length `ceil(horizon / 7)`), Holm-adjusted one-sided centered-null p < 0.05 across four horizons, positive results in both 2022–2024 and 2025+ and no more than 0.5% MALE regression at any other horizon. Approximate CRPS must be no more than 0.5% worse than incumbent, with no greater than two percentage points of loss in 80/90/95% empirical coverage. Require the canonical backtest and 30 non-overlapping prospective outcomes before promotion.
- **Report artifacts:** [Replay report](results/btc-frozen-offset-2026-11-17.md), [metrics](results/btc-frozen-offset-2026-11-17.json), and [canonical backtest](results/backtest-2026-11-18T03-22-20-396Z.md). Reproduce with `npm exec -- tsx scripts/research-btc-frozen-offset.ts`.
- **Result/verdict:** `rejected`. Relative MALE gains at 14/30/60/90 days were +0.04%/−0.32%/−1.54%/−3.14%. All four confidence intervals crossed zero and all Holm p-values were 1.00. Both CRPS and coverage failed the non-inferiority gates at 60 and 90 days. The incumbent passed the canonical median gate and lost bootstrap support against persistence at 14 and 30 days.
- **Rerun criteria:** Freeze the same offsets and evaluate on a materially new prospective cohort. Do not retune on the historical replay.
- **Next better experiment:** If the replay is encouraging, verify whether the sign and effect survive a causal reconstruction of the median and then freeze a prospective comparison with price persistence.

---

## 2026-11-17 — Refreshed BTC heatmap median diagnostic

- **Status:** `completed (report-only)`
- **Hypothesis:** The observed discrepancy between simulated and analytic medians depends on the origin's residual distribution and persists with more Monte Carlo samples.
- **Data/source changes:** Existing CoinGecko BTC OHLCV, refreshed to November 17 as described in the [refresh report](results/btc-frozen-offset-2026-11-17.md).
- **Validation setup:** At several fixed historical origins, compare `simulateHeatmapPrices` terminal medians with `powerLawForecast` in absolute log units at 30/90/180/365 days on 1,400 trailing rows, using 5,000 and 25,000 simulations and 120 price bands. The replay uses the existing deterministic seeds and keeps the simulation policy fixed.
- **Report artifacts:** [Refresh regression checks](results/btc-frozen-offset-2026-11-17.md#refresh-regression-checks).
- **Result/verdict:** On November 17 the 365-day gap is 1.13% at 5,000 simulations and 1.28% at 25,000. November 5 reaches 2.44% at 25,000, and the August 17 replay stays within 0.45%. This measures an origin-dependent difference, with no predictive accuracy gain established.
- **Rerun criteria:** Revisit on a fixed cohort across volatility regimes or when the simulated residual distribution changes.
- **Next better experiment:** Pre-register centering of the simulated median on a fixed development and prospective schedule, and require calibration and dependence checks before changing the heatmap.

---

## 2026-11-24 — BTC price-match study: which median tracks the real price (moving-average blends)

- **Date:** 2026-11-24
- **Status:** `completed — report-only; moving-average blends rejected; no production forecast or UI change`
- **Hypothesis:** Weighting the BTC median with moving averages (SMA50 or SMA200, blended in log space) makes the projected path match the later real price better than the base median alone.
- **Data/source changes:** None. Checked-in `src/data/btc-history.json` (5,971 daily candles, 2010-07-17 → 2026-11-20).
- **Validation setup:** `npx tsx scripts/research-btc-price-match.ts`. Weekly origins from 2017-01-01. Train: origins before 2022-01-01. Test: 2022-01-01+. Frozen: origins from 2026-07-06 (commit `2bd91ca`, the last change to the shipped median formula: constants since 2026-03-22, tau 210 since 2026-04-04, strategy routing on 2026-07-06), so this is the only slice of the shipped model without hindsight. Horizons 14/30/90/180/365 days. Metric: MALE `|ln(forecast/actual)|`, plus MdALE, bias, direction hit rate and wins per test year. Candidates: `naive` (last close), `shipped_hindsight` (`cycleAdjustedPowerLawForecast`, which is in-sample before 2026-07-06), `pit_powerlaw` (causal log OLS from 2013 refit at each origin, `fitCausalLogPowerLaw`), SMA20/50/200 levels, 200-day momentum, and six blends of {naive, shipped, pit_powerlaw} × {SMA50, SMA200}. Blend weights were picked on Train only (grid 0..1, step 0.05). Pre-registered gate: a blend passes only if it cuts its base's test MALE by ≥ 2% at ≥ 2 horizons and wins ≥ 3 of the 5 test years at those horizons.
- **Report artifacts:** [report](results/btc-price-match-2026-11-24.md) and [metrics](results/btc-price-match-2026-11-24.json).
- **Result/verdict:** `reject` for all six blends. The train-optimal weight was 0 for 29 of the 30 blend/horizon pairs, so the moving averages added nothing. The one exception, `pit_powerlaw+sma50` at 180 days (w=0.15), cut test MALE by 3.8% and won 4 of 5 years, but it passed at only one horizon. SMA levels and momentum alone lost to `naive` at every horizon on test (−2% to −116%).
  - Test MALE, naive / shipped (hindsight) / pit_powerlaw: 14d 0.074 / 0.071 / 0.077; 30d 0.115 / 0.108 / 0.117; 90d 0.217 / 0.167 / 0.222; 180d 0.342 / 0.177 / 0.318; 365d 0.527 / 0.145 / 0.348.
  - Frozen slice (no hindsight; tiny and overlapping: n = 17/15/6 at 14/30/90d, 0 at 180/365d; one bear regime), naive / shipped / pit_powerlaw: 14d 0.064 / 0.064 / 0.076; 30d 0.107 / 0.131 / 0.097; 90d 0.177 / 0.300 / 0.099. In the only no-hindsight slice, the shipped model did not beat naive. The sample is too small for any claim.
  - Reading: the shipped model's large 2022+ edge comes mostly from constants chosen with that history. An honest point-in-time power law matches naive up to 90 days and beats it at 180 days (+7%) and 365 days (+34%).
- **Rerun criteria:** Rerun when the frozen slice has at least 52 weekly origins per horizon up to 180 days (about 2027-08 for 14–90d and 2028-01 for 180d), or when a new median candidate is frozen.
- **Next better experiment:** Track the shipped model against naive and `pit_powerlaw` in the frozen slice through the prospective ledger, and do not tune on the 2022+ window again. If a moving-average signal is revisited, test it only as a short-horizon (≤ 30d) residual-momentum term with a frozen weight, not as a level blend.

---

## 2026-11-24 — BTC forecast-candle median race (prospective, `btc-candle-median-race-v1`)

- **Date:** 2026-11-24
- **Status:** `active — prospective recording; no production forecast or UI change; yellow model out of scope`
- **Hypothesis:** A challenger median (`naive` = origin close, or `pit_powerlaw` = causal log power law refit on prices up to each origin from 2013) matches the later real price better than `shipped` (`cycleAdjustedPowerLawForecast`), which the semi-transparent forecast candles center on today. Historical tests cannot decide this fairly because `shipped` constants were chosen with 2022–2026 in view (see the 2026-11-24 price-match study). Only forecasts recorded before their outcome can.
- **Data/source changes:** None. New append-only ledger `src/data/btc-candle-median-race-ledger.json`, filled from the checked-in `src/data/btc-history.json`.
- **Validation setup:** Frozen protocol `docs/reports/results/btc-candle-median-race-protocol-v1.md` (bound to the ledger by SHA-256, with the candidate code hashed as well). Weekly origins from 2026-11-20. Horizons 14/30/90/180/365 days. Late recording is allowed only while the 14-day outcome is unknown, and missed origins become gap rows. Status shows counts only until 52 matured origins exist per horizon. Decision at review: ≥ 2% lower MALE than `shipped`, a 95% moving-block bootstrap interval entirely below 0, and the relevant `npm run backtest` gate. Code: `src/lib/candleMedianRace.ts`, `scripts/btc-candle-median-race.ts`, tests in `src/lib/__tests__/candleMedianRace.test.ts`.
- **Report artifacts:** `docs/reports/results/btc-candle-median-race-protocol-v1.md`, `src/data/btc-candle-median-race-ledger.json`.
- **Result/verdict:** `pending`. The first origin (2026-11-20) was recorded on 2026-11-24.
- **Rerun criteria:** Run `npx tsx scripts/btc-candle-median-race.ts` at least every 13 days (weekly is best) after the BTC data refresh. The earliest reviews are 14d on 2027-11-26, 30d on 2027-12-12, 90d on 2028-02-10, 180d on 2028-05-10 and 365d on 2028-11-11.
- **Next better experiment:** Add the append to the daily data job so no origin is missed. If a new challenger is proposed, freeze it in a new race version, and do not edit v1.

---

## 2026-11-24 — BTC structural top & bottom corridor bands evaluation (`peakPowerLawPrice` / `floorPowerLawPrice`)

- **Date:** 2026-11-24
- **Status:** `completed — rejected for production promotion (report-only; no production forecast or UI change)`
- **Hypothesis:** The shipped BTC top (`peakPowerLawPrice`: `9.89e-7 * t^2.9379`) and bottom (`floorPowerLawPrice`: `min(e^-40.234 * t^5.847, 9.48e-10 * t^3.6702 * (1 - A))`) structural corridor bands have structural defects: the peak exponent (`2.9379`) is smaller than the base exponent (`3.6702`), causing the peak to invert below the base starting `2032-11-01` (`2,165` inverted days through `2045-12-31`), the floor switches slope with a piecewise kink on `2024-05-09`, and the peak suffered `109` intraday high breaches (`96` close breaches) in `2021`. Strictly causal corridor alternatives—quantile regression in `log(t)`, concave stretched-log OLS (`(log t)^gamma`) with constant or non-crossing decaying dispersion (`s_eff(t) = sqrt((t / 3650)^(-2*beta) + 0.20^2)`), causal lagged realized-volatility scaling, or non-crossing bands anchored on the shipped `3.6702` secular trend—may achieve zero structural inversions and better out-of-sample Winkler score / pinball calibration.
- **Data/source changes:** None. Used checked-in `src/data/btc-history.json` (`5,971` daily UTC candles `2010-07-17 → 2026-11-20`, `0` date gaps, `0` OHLC violations, SHA-256 `daec4e3d67166af39e965611e252635aebdc41d6ab3f8cd0dafb4213bff447e1`). Zero production forecast or UI files modified.
- **Validation setup:**
  - Pure library: `src/lib/btcStructuralBands.ts`; invariant/zero-leakage unit tests: `src/lib/__tests__/btcStructuralBands.test.ts`; harness: `scripts/research-btc-structural-bands.ts` (`npm run research:btc-structural-bands`).
  - Frozen arms: `B0_incumbent` (shipped `peakPowerLawPrice` / `basePowerLawPrice` / `floorPowerLawPrice`), `B1_logt_qr` (independent log-log quantile regression at `tauL/0.50/tauU`), `B2_stretched_log_const` (`gamma ∈ {0.35, 0.50, 0.65, 0.80, 1.00}` + constant empirical residual quantiles), `B3_stretched_log_decay` (`gamma` grid + `beta ∈ {0.0, 0.25, 0.50, 0.75, 1.00, 1.25}` on `s_eff(t)`), `B4_logt_decay` (`gamma = 1.0` + `beta` grid), `B5_stretched_log_rvol` (`gamma` grid + causal 1-day-lagged trailing volatility `W ∈ {365, 730}`, frozen at origin for forward projections, plus `B5_dynamic_lag1_diag` daily lagged diagnostic), and `B6_shipped_base_anchored` (same-vintage ablation keeping shipped secular trend `log(9.48e-10) + 3.6702 * log(t)` fixed + `s_eff(t)`).
  - Hyperparameters selected strictly via expanding purged inner calendar-year CV (`2016..2021`, `>= 1,095` prior rows) minimizing `alpha = 0.05` log-Winkler score.
  - **Protocol 1 (Locked Out-of-Sample Holdout):** Fit strictly on `2011-01-01 → 2021-12-31`, evaluate `2022-01-01 → 2026-11-20` (`n = 1,785` days; subperiods `2022–2024` & `2025–2026`) on `alpha = 0.05` close (primary), `alpha = 0.02` close, `alpha = 0.05` OHLC (`low`/`high`), plus `2013-01-01` training-start sensitivity and `B6` `2015-01-01` diagnostic. Dependence inference: 5,000-rep circular moving-block bootstrap (`B = 180` primary, `B = 365` sensitivity, `seed = 20261124`), Newey-West HAC DM `t` (`lag = 180`), Holm step-down across `B1..B5`.
  - **Protocol 2 (Causal 1Y-Ahead Walk-Forward):** Quarterly origins every 90 days (`37` origins `2017-01-01 → 2025-11-15`), refitting strictly on `2011-01-01 .. originDate` and scoring `[origin + 1d .. origin + 365d]`.
  - **Gate:** `0` structural inversions `2011–2045`, `>= 5%` paired Winkler improvement vs `B0` on `2022–2026` (`alpha = 0.05`) with positive `Boot180 Lo95` and `Holm p < 0.05`, positive improvement in both `2022–2024` and `2025–2026` and Protocol 2 (`2017–2026`), and `88–99.5%` holdout coverage.
- **Report artifacts:** [report](results/btc-structural-bands-2026-11-24.md) and [metrics](results/btc-structural-bands-2026-11-24.json).
- **Result/verdict:** `rejected` (`0/5` causal arms passed; `B6` same-vintage ablation also failed). No production forecast or UI change is authorized.
  - **Protocol 1 (`2022-01-01 → 2026-11-20`, `alpha = 0.05` close):** `B0_incumbent` scored `Winkler = 1.3816`, mean log-width `1.382`, `100.00%` coverage (`0` floor breaches, `0` peak breaches), pinball L/U `0.0171 / 0.0175`, tracking major cycle extremes tightly (`2022-11-21` low `$15,481` vs `$15,480` = `1.00x`; `2025-10-06` high `$125,894` vs `$131,915` = `0.95x`; `2026-06-25` low `$58,244` vs `$44,802` = `1.30x`). Every causal arm regressed sharply: `B1_logt_qr` `1.9837` (`-43.58%`, cov `90.98%`, `161/0` breaches, `Holm p = 1.000`, `3,342` future inversions from `2036-11-07`), `B2_stretched_log_const` `2.8084` (`-103.28%`, cov `96.69%`, width `2.772`), `B3_stretched_log_decay` & `B4_logt_decay` (both selected `gamma = 1.0, beta = 0.5`) `3.6110` (`-161.37%`, cov `69.47%`, `545/0` breaches), `B5_stretched_log_rvol` `2.4633` (`-78.30%`, cov `99.94%`, `B5_dynamic_lag1_diag` `2.8563` `-106.74%`). All secondary targets (`98%` close, `95%` OHLC, `2013+` training start) also regressed (`-10.15%` to `-431.77%`).
  - **Same-vintage centerline ablation (`B6_shipped_base_anchored`):** Even fixing the shipped `3.6702` secular centerline (`mu_shipped`), causal pre-2022 band fitting regressed (`-39.02%` from `2011–2021`, `Winkler = 1.9206`; `-11.77%` from `2015–2021`, `Winkler = 1.5441`), confirming that `B0` derives its `2022–2026` precision from post-2021-aware secular deceleration and asymmetric peak/floor squeezing—which cannot be learned causally from `2011–2021` alone (pre-2022 OLS slope `5.715` projects `$181k–$201k` centerlines in late 2026 vs `B0`'s `$58.7k` cyclic / `$95.1k` secular centerline).
  - **Protocol 2 (`2017–2026` 1Y-ahead walk-forward, `37` origins):** Only `B1` had a slight pre-2022 pocket (`+3.62%` on `2017–2021`), collapsing to `-35.84%` on `2022–2026` (`-8.07%` pooled). `B2..B6` scored `-43.04%` to `-82.10%` pooled (`Boot4Q Lo95` all `< -0.36`).
  - **Structural Future Audit (`2011–2045`):** `B0_incumbent` had `2,165` inverted days starting `2032-11-01` (e.g. `2045-01-01` center `$1,781,395` > peak `$1,247,088`). `B2..B6` guaranteed `0` inversions (`floor < center < peak` everywhere). On `2011–2026` full-history refit, `B3` selected `gamma = 0.35, beta = 0.5` (`0` inversions, `2026-11-20` `$66.3k / $121.1k / $324.2k`, `2035-01-01` `$477k / $792k / $1.81M`), while `B6` gave `2026-11-20` `$45.7k / $95.1k / $151.9k` and `2035-01-01` `$226k / $376k / $520k`.
  - **Caveat:** `2022–2026` spans only ~1.2 full BTC halving cycles (`~1` trough, `~1` peak), and `B0` benefits from hindsight coefficient selection across `2015–2022+`.
  - **Validation:** `npx vitest run src/lib/__tests__/btcStructuralBands.test.ts` (`6/6` passed), `npm run research:btc-structural-bands` (artifacts written), `npm run lint` (passed), `npm test` (`48/48` files, `311/311` tests passed).
- **Rerun criteria:** Revisit only after at least one additional completed 4-year BTC market cycle (`~2029–2030+`) provides genuine multi-cycle out-of-sample extremes, or if a purely non-predictive UI/extrapolation fix is scoped specifically to prevent `B0`'s post-2032 peak/base crossing without changing historical/near-term bands.
- **Next better experiment:** Keep `peakPowerLawPrice` and `floorPowerLawPrice` unchanged for now; if long-horizon (`2033+`) chart rendering needs consistency, consider a scoped structural guard (only active beyond `2032` or explicitly labeled as an extrapolation constraint) rather than replacing the near-term corridor with a wider causal curve.

---

## 2026-11-24 — Gold & S&P 500 long-horizon chart rendering and trust-copy fixes

- **Date:** 2026-11-24
- **Status:** `completed — presentation-only UI/chart fixes; forecast math and market backtests unchanged`
- **Hypothesis:** Five visual defects observed in the `10Y` Gold (`GLD`) screenshot—thick neon-green horizontal stripe along the chart floor, projected candles slamming against a sharp lower band, yellow forecast line trailing at odds with expected forward growth, and BTC coefficient-review banner text appearing under Gold—are caused by rendering, calendar-cadence, and tail-clamping bugs rather than the underlying forecast distribution alone.
- **Data/source changes:** None. Presentation and chart-transform fixes only across:
  - `src/lib/marketForecast.ts`: Fixed `processGenericData` so the 30-session projected channel SMA pushes once per US market session (`buildSessionLadder(last.date, horizon)`) instead of pushing on non-trading calendar gaps, and updated `generateGenericHeatmapData` (`[0.005, 0.995]` range) to skip out-of-range densities instead of clamping lower/upper extremes into the bottom/top pixel row.
  - `src/lib/data.ts`: Updated `generateHeatmapData` to skip out-of-range density bins (`idx < 0 || idx >= numPriceBands`) and added `assetForecastTrustCopy(assetId, horizon, ...)`.
  - `src/components/chart/dataTransforms.ts` & `src/components/Chart.tsx`: Added `{ useForecastMedianLine: !showBitcoinOverlays, clampCandlesToFloor: showBitcoinOverlays }` so non-BTC assets plot `forecast` directly instead of the lagging `sma30` curve and allow projected GLD/SP500 candles to move without hitting BTC-style floor clamping.
  - `src/App.tsx`: Switched non-BTC trust banner copy from BTC-only `coefficientStabilityTrustCopy` to `assetForecastTrustCopy`.
- **Validation setup:** Added regression tests in `src/lib/__tests__/heatmapDistribution.test.ts` (10Y GLD heatmap tail density non-saturation) and `src/components/__tests__/Chart.test.ts` (`useForecastMedianLine`, `clampCandlesToFloor`, and Gold/SP500 copy), executed via Vitest alongside full repo checks (`npm test`, `npm run lint`, `npm run build`, `npm run backtest:market-production`).
- **Report artifacts:** None separate; code and tests verified directly.
- **Result/verdict:** `verified` (presentation-only). Focused regression check passed (`6` files, `44/44` tests; 10Y Gold bottom-row high-density cells dropped from `374` clamped artifacts to `<= 5`). Forecast medians, interval widths, and daily/multi-horizon `GLD`/`^GSPC` backtest metrics remain completely untouched.
- **Rerun criteria:** Re-verify if chart heatmap binning bounds or `buildChartSeriesData` options are refactored.
- **Next better experiment:** Address Gold's actual long-horizon drift assumption separately via causal macro/valuation benchmarking (see the Gold long-horizon valuation anchor experiment below).

---

## 2026-11-24 — Gold long-horizon valuation anchor study (`G0..G5`)

- **Date:** 2026-11-24
- **Status:** `completed — passed gate (G4a_m2_ratio_mr, report-only; no production forecast or UI change yet)`
- **Hypothesis:** Replacing Gold's current `1Y momentum -> +4%/yr` long-horizon curve (`G0_incumbent`) with a post-1971 log-log power law (`G1_power_law_1971`), exponential trend (`G2_exponential_mr`), Erb & Harvey `Gold/CPI` real mean reversion (`G3_erb_harvey_cpi_mr`), US `Gold/M2` ratio mean reversion (`G4a_m2_ratio_mr`), 2-factor `M2+CPI` cointegration (`G4b_m2_cpi_coint`), or `5Y CPI + real-10Y rate` ridge drift (`G5_real_rate_cpi_drift`) improves out-of-sample 5Y (`60m`) and 10Y (`120m`) MALE over `2004–2026`.
- **Data/source changes:** Added research-only updater `scripts/update-gold-long-horizon-data.mjs` (`npm run update:gold-long-horizon`) caching `src/data/gold-long-horizon-monthly.json` (`682` contiguous monthly rows `1970-01..2026-10`; spot gold `datahub.io/core/gold-prices`, FRED `CPIAUCSL`, `M2SL`, `GS10`; dataset SHA-256 `aad0a6af5f8f...`; all 4 series populated through `2026-09`; missing FRED `CPIAUCSL` at `2025-10` stored as `null` and resolved causally backward `<= origin - macroLagMonths`, bounded at 2 months). Zero production UI/forecast files modified.
- **Validation setup:** Causal pure model library `src/lib/goldLongHorizonModel.ts`, unit causality/missing-CPI tests in `src/lib/__tests__/goldLongHorizonModel.test.ts` (`4/4` passed), and benchmark harness `scripts/research-gold-long-anchor.ts` (`npm run research:gold-long-anchor`). Expanding fits start `1972-01`; hyperparameters chosen strictly on purged pre-2004 dev (`origins >= 1975-01`, targets `<= 2003-12`); primary OOS holdout `origins >= 2004-01` (`n = 262 / 250 / 214 / 154` at `12m / 24m / 60m / 120m`, `macroLagMonths = 1` primary and `2` sensitivity); inference via 5,000-rep circular moving-block bootstrap (`blockLength = h`, `seed = 20261124`), Newey-West HAC DM (`lag = h - 1`), and Holm adjustment across 6 challengers per horizon. Pre-registered promotion gate: `120m deltaMALE <= -0.05`, `120m Boot CI upper < 0`, `120m Holm Boot p < 0.05`, `60m deltaMALE <= +0.03`, and preservation at `macroLagMonths = 2`.
- **Report artifacts:** [report](results/gold-long-anchor-2026-11-24.md) and [metrics](results/gold-long-anchor-2026-11-24.json).
- **Result/verdict:** `passed-gate (report-only)` — **`G4a_m2_ratio_mr`** passed all pre-registered criteria; all 5 other challengers (`G1_power_law_1971`, `G2_exponential_mr`, `G3_erb_harvey_cpi_mr`, `G4b_m2_cpi_coint`, `G5_real_rate_cpi_drift`) failed. Kept strictly report-only pending unified multi-horizon tuning and ALFRED vintage validation before touching `src/lib/marketForecast.ts`.
  - **`120m` (`10Y`, `n = 154`, `2004-01..2016-10`):** `G0_incumbent` MALE `0.3693` vs **`G4a_m2_ratio_mr`** (`lambda=1, tau=36`) `0.2132` (`deltaMALE = -0.1560`, 95% Boot CI `[-0.2897, -0.0263]`, Holm Boot `p = 0.0012`, NW DM `t = +1.73`, Holm NW `p = 0.2506`, hit rate `98.7%`), winning all 3 holdout sub-periods (`2004–2009`: `0.2250` vs `0.2984`; `2010–2015`: `0.1668` vs `0.3664`; `2016`: `0.4628` vs `0.9001`). By contrast, `G1_power_law_1971` (`0.5029`, `delta = +0.1337`, CI `[+0.0247, +0.2434]`, bias `-0.4884`), `G3_erb_harvey_cpi_mr` (`0.5875`, `delta = +0.2182`, hit rate `44.2%`), and `G5_real_rate_cpi_drift` (`0.4664`, `delta = +0.0971`) substantially underperformed `G0`, while `G2_exponential_mr` (`-0.0086`, Holm `p = 1.0`) and `G4b_m2_cpi_coint` (`-0.0144`, Holm `p = 1.0`) were near parity.
  - **`60m` (`5Y`, `n = 214`, `2004-01..2021-10`):** `G4a_m2_ratio_mr` (`lambda=0.25, tau=120`) `0.3271` vs `G0` `0.3847` (`deltaMALE = -0.0576`, 95% Boot CI `[-0.1202, +0.0139]`, Boot 1s `p = 0.0426`, Holm Boot `p = 0.2555`).
  - **`12m` & `24m`:** `G4a` near parity (`12m`: `0.1349` vs `0.1367`, `-0.0018`; `24m`: `0.2190` vs `0.2198`, `-0.0008`).
  - **`macroLagMonths = 2` sensitivity:** `G4a` preserved delta and Holm significance (`120m`: `-0.1551`, CI `[-0.2890, -0.0250]`, Holm `p = 0.0012`; `60m`: `-0.0575`).
  - **Live projection from `2026-10` (`$4,105.00/oz`, lagged `2026-09` `M2=23413.9`):** `G0` `$5,206.41` (5Y) / `$6,335.75` (10Y), `G1_power_law_1971` `$4,409.82` (5Y) / `$4,710.42` (10Y, `+1.39%/yr`), `G3_erb_harvey_cpi_mr` `$4,409.41` (5Y) / `$1,850.67` (10Y), `G4a_m2_ratio_mr` `$5,415.65` (5Y, `lambda=0.25, tau=120`) / `$5,143.07` (10Y, `lambda=1, tau=36`).
  - **Caveats:** Latest-revised FRED series (not point-in-time ALFRED vintages); Newey-West asymptotic `p` (`0.2506` Holm) reflects low decade count (`n = 154` overlapping 10Y windows) relative to block bootstrap; independent per-horizon `(lambda, tau)` selection causes a mild 5Y-vs-10Y non-monotonicity (`$5,415.65` vs `$5,143.07`) if used unsmoothed in production.
- **Rerun criteria:** Re-run with ALFRED point-in-time `M2SL` vintages and a single shared `(lambda, tau)` across horizons `1Y..10Y` before integrating into `src/lib/marketForecast.ts`.
- **Next better experiment:** Benchmark a unified-parameter `Gold/M2` anchor (`G4a` with shared `(lambda, tau)` and damped long M2 growth) plus daily/monthly `GLD` `backtest:market-production` gating and live FRED/R2 `M2SL` sourcing before promoting to production.

---

## 2026-11-24 — Promoted Gold 1Y+ causal `Gold/M2` valuation mean-reversion anchor (`lambda = 0.25, tau = 120m`)

- **Date:** 2026-11-24
- **Status:** `completed — PROMOTED to production Gold 1Y+ forecast path (all gates passed)`
- **Hypothesis:** Replacing pure `+4%/yr` post-1Y extrapolation on Gold (`GLD`) with a single unified-parameter, strictly causal `Gold/M2` valuation mean-reversion adjustment selected purely on pre-2004 data (`lambda = 0.25, tau = 120` months = `3652.5` days, keeping `+4%/yr` drift prior and keeping `day <= 365` identical) eliminates cross-horizon curve inversion, preserves horizon prefix stability, and significantly improves both 2004–2026 monthly holdout errors (`24m / 60m / 120m`) and daily `GLD` 2Y/5Y/10Y walk-forward MAE, Pinball, and Brier scores.
- **Data/source changes:**
  - Wired `src/data/gold-long-horizon-monthly.json` (monthly spot gold + FRED `M2SL` `1970-01..2026-10`) into the daily refresh workflow via `package.json` (`update:forecast-data` -> `run-optional-update.mjs src/data/gold-long-horizon-monthly.json node scripts/update-gold-long-horizon-data.mjs`).
  - Added pure runtime helper `src/lib/goldLongAnchor.ts` (`GOLD_M2_ANCHOR_CONFIG`, `computeGoldM2MeanReversion`) enforcing completed-month alignment (`ym < originYm`), expanding pre-origin historical mean `vBar = expandingMean(ln(Gold / M2_lag1))`, live `GLD`-to-spot scaling, and fail-closed `null` if `M2SL` is stale (`> 3` months behind `originYm`) or history `< 252` sessions.
  - Updated `src/lib/marketForecast.ts` (`genericMedianLogReturnAtDay`, `genericHeatmapDriftIncrements`, `generateGenericStochasticTraces`, `buildGenericModelInputs`) and `assetForecastTrustCopy` in `src/lib/data.ts`. Days `1..365` (including `7..180d` momentum and `365d` `gold365V2` ridge) are untouched.
- **Validation setup:**
  - Formal promotion gate harness `scripts/research-gold-m2-production-gate.ts` (`npm run research:gold-m2-gate`): pre-2004 pooled dev selection (`origins >= 1975-01`, `targets <= 2003-12` over `[24m, 60m, 120m]`), post-2004 monthly holdout (`lag = 1m` and `lag = 2m`, `5,000`-rep circular block bootstrap `seed = 20261124`, Newey-West HAC DM `t`), 6-decade sub-periods (`1975–2026`), and daily `GLD` (`src/data/gld-history.json`, origins `>= 1000`, step `10` sessions) walk-forward at `730d / 1825d / 3650d` measuring MAE, 5-quantile Pinball (`q05/q10/q50/q90/q95`), NW Pinball `t`, Cov80/Cov90, and Brier score.
  - Unit & contract tests: `src/lib/__tests__/goldLongAnchor.test.ts` (`4/4` passed) and updated `src/lib/__tests__/volTermStructure.test.ts`, plus full test/lint/build/backtest/guard gates.
- **Report artifacts:** [report](results/gold-m2-production-gate-2026-11-24.md) and [metrics](results/gold-m2-production-gate-2026-11-24.json).
- **Result/verdict:** `PASS` across every gate criterion:
  - **Pre-2004 pooled dev selection:** `lambda = 0.25, tau = 120m` ranked #1 out of 24 grid combinations (`devRatio = 0.9999` vs `G0`).
  - **Monthly 2004–2026 OOS holdout (`lag = 1m` / `lag = 2m`):**
    - `24m (n = 250)`: `0.2198 -> 0.2158` (`delta = -0.0040`, 95% Boot CI `[-0.0061, -0.0021]`, Boot 1s `p = 0.0002`, NW DM `t = +3.65`; `lag = 2`: `-0.0040`, `p = 0.0002`, `t = +3.70`).
    - `60m (n = 214)`: `0.3847 -> 0.3655` (`delta = -0.0192`, 95% Boot CI `[-0.0257, -0.0142]`, Boot 1s `p = 0.0002`, NW DM `t = +6.06`; `lag = 2`: `-0.0191`, `p = 0.0002`, `t = +6.00`).
    - `120m (n = 154)`: `0.3693 -> 0.3347` (`delta = -0.0346`, 95% Boot CI `[-0.0460, -0.0229]`, Boot 1s `p = 0.0002`, NW DM `t = +4.00`; `lag = 2`: `-0.0346`, `p = 0.0002`, `t = +3.99`).
    - Won `5/6` regimes from `1975–2026` at both `60m` (`-0.0129, +0.0162, -0.0322, -0.0229, -0.0179, -0.0166`) and `120m` (`-0.0320, +0.0357, -0.0832, -0.0396, -0.0309, -0.0247`).
  - **Daily `GLD` Walk-Forward (2009–2026 origins, step 10 sessions):**
    - `730d (2Y, n = 404)`: MAE `0.2223 -> 0.2198` (`+1.1%`), Pinball `0.05530 -> 0.05452` (`+1.4%`, NW `t = +2.67`), Cov90 `82.7% -> 83.9%`, Cov80 `69.6% -> 70.5%`, Brier `0.220 -> 0.215`.
    - `1825d (5Y, n = 329)`: MAE `0.3119 -> 0.2957` (`+5.2%`), Pinball `0.07016 -> 0.06740` (`+3.9%`, NW `t = +4.15`), Cov90 `94.2% -> 95.4%`, Cov80 `83.0% -> 85.4%`, Brier `0.226 -> 0.214`.
    - `3650d (10Y, n = 203)`: MAE `0.3878 -> 0.3625` (`+6.5%`), Pinball `0.09297 -> 0.08933` (`+3.9%`, NW `t = +3.53`), Cov90 `94.6% -> 95.6%`, Cov80 `86.7% -> 87.7%`, Brier `0.097 -> 0.096`.
  - **Live GLD Snapshot (`2026-11-20`, GLD `$322.87`):** `M2 = 2026-09`, `gap = +0.3312` (`1.39x` vs expanding historical mean), `amplitude = 0.0828`.
- **Rerun criteria:** Re-verify if FRED `M2SL` undergoes structural re-definition or if `gold-long-horizon-monthly.json` stops updating (fail-closed at `> 3` months lag automatically preserves safe `+4%/yr` fallback).
- **Next better experiment:** Track prospective 2Y/5Y/10Y calibration once live `2026+` origins mature, and evaluate ALFRED point-in-time `M2SL` release vintages plus global M2 breadth if an international M2 feed is added.

---

## 2026-11-27 — BTC "peak ~500+ days after halving" overlay check

- **Date:** 2026-11-27
- **Status:** `completed — report-only; no overlay, forecast or UI change`
- **Hypothesis:** A halving-anchored clock (peak about 1.5 years after each halving, bottom about 1.4 years before the next) adds information the chart does not already show.
- **Data/source changes:** None. Checked-in `src/data/btc-history.json` (through 2026-11-20) and the chart's `HALVING_DATES` (H5 projected 2028-04-19).
- **Validation setup:** Retrospective, hindsight-selected cycle extrema. Days from halving to cycle ATH, and from cycle ATL to the next halving. Not walk-forward.
- **Report artifacts:** None (numbers below, scratch script only).
- **Result/verdict:** Peaks 366 / 526 / 548 / 534 days after H1–H4 (2013-11-29, 2017-12-17, 2021-11-10, 2025-10-06). Bottoms 542 / 513 / 516 days before H2–H4 (2015-01-14, 2018-12-15, 2022-11-21). Last three cycles: peak ≈ H+535 ± 11d. Projection: H5 + 535d ≈ 2029-10-05 ATH; H5 − ~515d ≈ 2026-11-21 ATL. The chart already draws halving lines plus the 1,428-day pivot clock (`src/lib/cycle.ts`: ATH 2029-09-05, ATL 2026-10-07), about 30 days from the halving clock. Same signal, n = 3 usable cycles. Rejected as a separate overlay: it duplicates the existing one.
- **Follow-up (same day): walk-forward + provenance.**
  - Walk-forward peak timing, prior cycles only. Halving + mean prior offset: errors −155 / −100 / −52 days (C2–C4). Prior peak + 1,460 days: −14 / +36 / +34 days. The plain 4-year clock beat the halving-offset mean on every cycle.
  - The one genuine forward hit: Rekt Capital's published (2023–2024) window "518–546 days after halving" gave 2025-09-20 → 2025-10-18. The 2025-10-06 peak landed inside it. That is n = 1.
  - The chart's `ATL_TO_ATH_DAYS = 1064` entered git on 2026-04-04, after the 2025 peak. Its 2-day hit on 2025-10-08 is hindsight, not a forecast.
  - Public bottom calls for this cycle cluster in Sep–Dec 2026 (CryptoQuant, Cowen ~912–922 days after H4, Willy Woo templates). No confirmed low yet.
  - UI action (context-only, no forecast change): the existing cycle overlay got a "Halving cycle" on/off switch in Chart settings, default on. Deployed 2026-11-27.
- **Rerun criteria:** After the H5 cycle ATH is confirmed (~2029–2030), compare halving-anchored vs 1,428-day pivot timing error on that new cycle.
- **Next better experiment:** Same as the 2026-11-21 1,430-day audit: a frozen, origin-safe cycle-timing challenger scored on new cycles only.

## 2026-12-15 — BTC floor breach and forecast coverage

- **Completed, report only.** Tested whether the December breach was intraday only and whether the chart’s 95% intervals still covered daily closes.
- **Data and validation.** Used btc-history.json through Nov 20 and Yahoo BTC-USD daily candles from Nov 21 through Dec 14 in memory, with Coinbase BTC-USD as a spot check. Verified 5,995 consecutive UTC days. Replayed the current candle model with data through each origin, using 1.96 times interval sigma for 30 overlapping targets ending Dec 14. Excluded Dec 15.
- **Results recorded here.** Ten of eleven closes from Dec 4 fell below floorPowerLawPrice. The preceding breach was Oct 19, 2010 under today's formula. Counts below the lower interval were 16/30 at 14 days, 15/30 at 30, 9/30 at 90 and zero at 180 and 365. No upper misses. The Dec 14 close of $45,697 missed the 14-day range ($49,580–$68,463) and fell inside the 180-day range ($37,515–$73,261).
- **Verdict and follow-up.** Recent short-term downside was underestimated. Overlap and hindsight prevent a long-term calibration verdict. Repeat after 30 more closes and test downside coverage on non-overlapping, prospectively logged intervals. No model or data changes.

## 2026-12-15 — BTC lower boundary after the December breach

- **Completed, both rejected for replacement.** Test whether a slowing log trend with shrinking dispersion (B3) or the shipped secular trend with fitted shrinking dispersion (B6) improves daily downside estimates. Freeze the Nov 24 formulas and grids. Compare against the unchanged floor and the prior 365 closes’ 2.5th percentile.
- **Protocol before scoring.** Fit annually on Jan 1 using 2011 through the previous Dec 31. Evaluate 2014–2025 daily UTC closes, including 2014–15, 2018 and 2022 separately. Treat 2026 through Dec 14 as a known stress case. Reserve Dec 15–Jan 13 for fresh observation. Use local BTC through Nov 20 and Yahoo BTC-USD thereafter. No runtime data changes.
- **Gate.** Require ≥5% lower mean log pinball at 2.5% against both baselines, paired circular 90-day block bootstrap (5,000 draws, seed 20261124), positive lower 95% limits and one-sided Holm p < .05 across four contrasts. Require improvement over shipped in two of three past bear episodes and 2026. Report breach counts and 180-day block sensitivity. Shipped constants include hindsight. This test cannot authorize rollout.

### Results and reproducibility

Mean log pinball loss and closes below each floor appear together. Lower loss is better. For a log price gap u = ln(close / floor), the score is 0.025u above the floor and −0.975u below it. This penalizes an excessively low boundary even on days without breaches. The 2.5% level is an evaluation target, not a probability promised by the structural line.

| UTC period | Days | Shipped | Prior year quantile | B3 | B6 |
|---|---:|---:|---:|---:|---:|
| 2014–25 | 4383 | .023728 / 0 | .024608 / 156 | .058611 / 480 | .025604 / 0 |
| 2014–15 | 730 | .029692 / 0 | .025600 / 19 | .232278 / 351 | .031475 / 0 |
| 2018 | 365 | .036427 / 0 | .043733 / 33 | .036964 / 0 | .032342 / 0 |
| 2022 | 365 | .017566 / 0 | .020571 / 94 | .054121 / 107 | .028251 / 0 |
| 2026 through Dec 14 | 348 | .013510 / 10 | .018107 / 77 | .040651 / 108 | .014193 / 3 |
| Dec 4–14 only | 11 | .053073 / 10 | .208331 / 11 | .471100 / 11 | .009306 / 3 |

- B3 increased historical loss 147.0%, B6 increased it 7.9%. Only B6 won a bear episode (2018). Dec 14 closed at $45,696.64 below all three structural lines ($49,395.88 shipped, $76,116.61 B3, $46,376.60 B6). B6 narrowed the December miss but still lost across 2026. These results do not establish a change in trend growth.
- Paired 90-day 95% intervals for baseline minus candidate loss against shipped and trailing respectively were [−.07365, −.00422] and [−.07309, −.00296] for B3, [−.00318, −.00061] and [−.00452, .00269] for B6. All four Holm p-values for improvement were 1.0 at both block sizes. At 180 days the B3 interval against shipped crossed zero. Dependence beyond the block length and few bear markets limit inference.
- Annual fits receive prior years only. Inner selection uses the existing corridor score, so this checks existing alternatives only. The quantile uses completed prior closes. Both shipped and B6 inherit the secular curve’s hindsight. No forecast, API, chart, ledger or shipped data edits. The chart independently forces simulated BTC closes above the floor in projectCandles. This can create a simulated bounce and does not affect the observed closes scored here.
- Independent review verified gate arithmetic, splits and rejection. All 6 tests passed via `npm test -- src/lib/__tests__/btcStructuralBands.test.ts`. Research only, no production backtest gate run.
- **Rerun and next test.** A local user timer `btc-floor-20261215.timer` checks completed Yahoo closes at 01:15 UTC, Dec 16 through Jan 14, using frozen Dec 15–Jan 13 floor values (2026 fits held through January). Review with `journalctl --user -u btc-floor-20261215.service`. A 30-day cluster is descriptive. Next compare lower-tail-specific fits on fresh, disjoint windows before considering a replacement.
- **Artifact.** This entry includes the replay. Use checkout `992613e5d5c50ede5cc7fe7739f0ec6b242c35db` for local inputs. The extension contains the 24 consecutive completed [Yahoo BTC-USD closes](https://finance.yahoo.com/quote/BTC-USD/history/) rounded to cents. Run the block from the repository root with `node_modules/.bin/tsx -e` passing the block as one argument.

<!-- btc-floor-replay -->
```ts
import assert from 'node:assert/strict'
import hist from './src/data/btc-history.json'
import {floorPowerLawPrice} from './src/lib/powerLaw'
import {addUtcDaysStr,utcDaysSinceGenesis,empiricalQuantile,fitStructuralBandArm,pinballLossLog,circularBlockBootstrapMeanDiff,holmAdjust} from './src/lib/btcStructuralBands'
const extra=[60094.09,61161.91,61210.98,59747.77,60378.20,60494.71,59866.37,59321.42,59959.48,59535.66,59621.58,58867.99,52760.89,45358.29,43018.34,46408.95,47403.43,47297.52,50420.13,46876.63,46930.45,47602.06,47585.77,45696.64]
const data=[...hist.filter(r=>r.date<='2026-11-20'),...extra.map((close,i)=>({date:addUtcDaysStr('2026-11-21',i),close}))]
data.forEach(({date,close},i)=>assert(close>0&&date===addUtcDaysStr('2010-07-17',i)))
const scores=[]
for(let y=2014;y<=2026;y++){
  const end=(y-1)+'-12-31'
  const fits=['B3_stretched_log_decay','B6_shipped_base_anchored'].map(id=>
    fitStructuralBandArm(id,hist.filter(r=>r.date<=end),{trainStartDate:'2011-01-01',trainEndDate:end}))
  data.forEach(({date,close},i)=>{
    if(!date.startsWith(String(y)))return
    const t=utcDaysSinceGenesis(date)
    const f=[floorPowerLawPrice(t),empiricalQuantile(data.slice(i-365,i).map(r=>r.close),.025),...fits.map(m=>m.evaluate(t).floor)]
    assert(f.every(x=>x>0&&Number.isFinite(x)))
    scores.push({date,f,close,l:f.map(x=>pinballLossLog(x,close,.025))})
  })
}
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length
assert.equal(scores.length,4731)
for(const [start,end] of [['2014','2026'],['2014','2016'],['2018','2019'],['2022','2023'],['2026','2027'],['2026-12-04','2027']]){
  const a=scores.filter(r=>r.date>=start&&r.date<end)
  console.log(start,end,a.length,[0,1,2,3].map(j=>[mean(a.map(r=>r.l[j])).toFixed(6),a.filter(r=>r.close<r.f[j]).length]))
  if(a.length!==4383)continue
  for(const block of [90,180]){
    const tests=[2,3].flatMap(j=>[0,1].map(k=>circularBlockBootstrapMeanDiff(a.map(r=>r.l[k]-r.l[j]),block)))
    console.log(tests,holmAdjust(tests.map(s=>s.pOneSided)))
  }
}
console.log(scores.at(-1))
```

## 2026-12-15 — Cross-asset forecast audit and historical return blend

- **Completed, rejected for rollout.** Can a fixed 50% blend with empirical returns reduce interval errors across BTC, GLD and VOO? Use each Friday close from 2019 through Nov 20, 2026. Match each 7/14/30/90/180/365 calendar-day target to the last close on or before it through Dec 14. Use the preceding 1,095 days of completed matching-horizon returns at each origin, pooling all sessions by return end date. Blend q10 and q90 in log space. Compare with production and pure empirical ranges. No fit or tuning. Compare mean absolute log errors of forecast medians against unchanged price and Brier scores against 50% separately.
- **Screen.** Require ≥5% lower mean 80% log interval score versus both controls with positive paired 95% block-bootstrap limits, Holm one-sided p < .05 across 36 comparisons, gains in 2019–21 and 2022+ and coverage 75–85%. Block length max(8, ceil(horizon/7)) Friday observations, 5,000 draws, seed 20261124. Review post-Aug 14, 2026 origins separately. For 2/5/10 years inspect descriptive accuracy only, using Fridays since 2015 with at least 1,000 rows. Historical fitted artifacts preclude promotion. Reserve origins from Dec 15 forward for independent confirmation.

### Follow-up registered after seeing the first screen

- **Completed, exploratory, rejected.** Instead of moving the center, widen only when the last 104 matured Friday forecasts have missed too often. Multiply both log half-widths by max(1, empirical 80th percentile of absolute log error divided by the corresponding original half-width). Only outcomes with calendar target strictly before the origin qualify. Keep the same dates, 18 short-horizon cells, comparisons and gate, with extra warm-up from 2015. Account for both screens together using Holm across 72 tests. Do not tune against December. Verify the original results again in the same replay.

- **Result and artifact.** [Full audit and executable replay](results/cross-asset-audit-2026-12-15.md). Local histories through Nov 20 plus Yahoo target closes through Dec 14 in memory. Across 18 asset/horizon pairs per screen, no candidate passed. VOO 180-day blending improved scores 12.3% versus production and 9.2% versus empirical ranges, but Holm p = .403 and 1.000 jointly. BTC 90-day widening raised coverage from 66.4% to 77.9% but worsened score 1.2% in 2022+. No production changes.
- **Rerun and next experiments.** Use historical refits and new forecasts recorded before outcomes from December 15. Check asymmetric BTC downside adjustments and reduced GLD/VOO directional drift on fresh data. Do not treat overlapping post-training results as independent.

## 2026-12-15 — Five forecast tests across BTC, GLD and VOO

**Completed, research only.** Use the versioned histories at 2fd4326 and existing forecast functions, with no new data feeds. Friday origins from 2019 (2015 for long horizons), ≥1,000 prior rows, through Nov 20, 2026. Use only closes available at each origin, lagged VIX for VOO and last session on or before each matured calendar target. Use earlier Fridays from 2015 for warm-up. Treat December as known stress, historical artifacts as hindsight and future origins as the only fresh test.

1. **Crash risk.** Forecast BTC closing ≥20% lower after 30 days. When down ≥15% from the highest of the last 30 closes, widen only the lower log half by 25%. Compare Brier loss against shipped and expanding matured Friday event frequency. Check lower decile loss, misses and independent events.
2. **Adaptive bands.** For 30/90/180 days on each asset, move log offsets halfway toward the last 104 settled weekly standardized errors’ 10th and 90th percentiles, retaining the median. Compare 80% log interval score against production and the unscaled empirical return interval of those same origins.
3. **Trend disagreement.** On opposite signs of 21 and 126 session returns halve forecast log drift, otherwise keep it. Compare mean absolute log error and secondary direction Brier against production and flat price (50%) at 30/90/180 days.
4. **Rebounds.** On first BTC close within 10% above the shipped floor or lower from 2014, require an exit and ≥90 days before reentry. Count +15% close rebounds within 30 days and terminal return, compare matched calendar-year unconditional windows and the same seeded chart paths with and without clamping. Inspect pending breach separately. Descriptive below ten distinct episodes.
5. **Diminishing returns.** Halve forecast log returns toward spot at 1/2/5 years across assets. Compare mean absolute log error against production, flat and expanding mean log drift per calendar day. Treat 5Y as descriptive.

**Gate.** Require ≥5% gain against every control, positive paired 95% circular block bootstrap lower bounds (5,000 draws, seed 20261124, blocks max of eight Fridays or horizon in weeks), Holm one-sided p < .05 across all primary contrasts and gains both before and from 2022. Require ≥10 independent crash events, ≥30 non-overlapping targets for adoption, 75–85% adaptive coverage and no directional Brier regression when changing short medians. Treat signals as exploratory pending origin-safe refits, fresh data and production backtests. Record results in docs/reports/results/forecast-five-2026-12-15.md. Rerun after independent outcomes accrue. Next test should target the strongest repeatable residual.

**Additional test registered after the initial screen.** Isolate BTC maturity from cyclical recovery. At age t days, let the secular exponent at future age s decline as b × t/s. Integrated secular growth becomes b × h/(t+h) in log space instead of b × log(1+h/t). Keep all other components fixed. Use the same long-horizon controls, gate and splits as track 5. Add six 1Y/2Y comparisons to the 56 primary tests, leaving all 5Y comparisons descriptive. Report the first actual breach since 2014 separately from entry into the 10% neighborhood.

**Results.** [Five-track report and all contrasts](results/forecast-five-2026-12-15.md), reproducible via `npx tsx scripts/research-forecast-five.ts`. Reject the drawdown warning (9/34 hits, Brier worse), trend adjustment (≤0.5% best gain), blanket long-horizon shrinkage and BTC taper (later-period losses). Adaptive VOO 180d reduced score 6.9% but its interval includes zero. Keep research-only. Two completed BTC floor approaches are insufficient for rebound inference. The December breach matures January 3, 2027. Repeat after same-source outcomes and test VOO 180d with rolling historical refits and new recorded forecasts. Baseline backtest passed. No production changes.

## 2026-12-15 — Incremental BTC crash risk from leverage, liquidity and selling pressure

**Completed, rejected for production.** Follow up the June 26 funding and stablecoin studies and Dec 15 drawdown warning. Test conditional crash probabilities instead of median shifts. Use BTC, stablecoins and funding from 2fd4326. Add archived Binance USD-M BTCUSDT metrics (2020-09-01 through 2026-11-18) and separately audit COIN-M BTCUSD_PERP liquidation snapshots (2023-06-25 through 2024-10-14). Use UTC, two-day external lag, available-after guards, no imputation.

- **Targets and splits.** Daily origins from 2021, holdout Jan 2024 through Nov 20, 2026 with complete outcomes. Primary ≥20% terminal decline after 30 days. Secondary ≥10% after seven days. Monthly expanding fits on targets strictly before the first of each month. Use the same complete rows for every arm. Historical artifacts and previously seen crash dates preclude a prospective claim.
- **Controls and challengers.** Compare shipped lognormal crash probability, expanding event rate and shipped plus a ridge correction for 30-close drawdown and realized volatility. Add (1) seven-day BTC open-interest growth and seven-day funding, (2) 30-day stablecoin supply change, (3) their interaction via seven-day funding times negative liquidity growth, (4) trailing seven-day forced-selling proxy or (5) all features. Proxy is maximum five-minute fractional OI contraction when taker sell volume exceeds buy. Require consecutive observations and ≥90% of five-minute slots. Correct event-minus-shipped probability using the existing normalized ridge, fixed penalty 10 × horizon days to reduce overlap effects, clip corrected probabilities to [0,1].
- **Validation.** Require ≥5% Brier improvement versus all three controls, positive 95% paired circular bootstrap lower limits (60 calendar days as 60 daily observations, 5,000 draws, seed 20261124), Holm one-sided p < .05 over 30 contrasts, gains in 2024 and 2025+, ≥10 disjoint positive windows and ≥30 disjoint targets. Report missed events, offsets and missing rows. Inspect recorded COIN-M sell liquidations versus USD-M proxy and subsequent risk separately, descriptive only. Do not infer actual forced trades from OI. No runtime data changes.
- **Artifacts and rerun.** See docs/reports/results/crash-indicators-2026-12-15.md. Rerun on genuinely fresh episodes with vintage inputs and complete same-contract liquidation history. Next test depends on whether selling pressure predicts continuation or exhaustion.

**Diagnostics fixed before scoring.** Compare positive-fill SELL snapshot counts against same-day proxy ranks. For high selling days (top quarter of observed COIN-M counts, exploratory only) report event frequency from two days later versus remaining dates. Use a 20% probability alert for hit and false-alert counts, and count winning calendar offsets versus the price control. Bootstrap with the shared paired routine and check robustness to double block length. Missing external inputs exclude an origin from all paired comparisons.

**Diagnostic after scoring.** The fixed 20% threshold issued no alerts, so report maximum probabilities and retrospective average precision without selecting a new cutoff. Separately replay the December 4 floor breach from Nov 4 and Nov 27. For Nov 27 alone extend archived metrics through Nov 25 and use Binance BTCUSDT Nov 19–25 funding. Keep evaluation and fitted coefficients unchanged. No live or prospective claim.

**Sensitivity check.** Remove all targets from December 2026 to check whether the latest selloff dominates the incremental Brier result. No refitting, threshold selection or new adoption gate.

**Verdict.** [Full crash report](results/crash-indicators-2026-12-15.md) and [frozen archive](results/crash-archive-2026-12-15.csv). All five challengers failed. Joint improved 30-day Brier loss 1.10% against price-only, down to 0.40% without December targets. Leverage improved seven-day loss 1.82% against price-only, adjusted p = .6959. Only five disjoint 30-day crash windows. The December 4 monthly replay rose from 10.43% shipped to 15.84% joint, below the 20% alert rule. Direct liquidation snapshots were incomplete and ended in 2024. Next test frozen leverage rankings on new independent episodes with same-contract data. No production change.
