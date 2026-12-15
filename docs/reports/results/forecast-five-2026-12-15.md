# BTC, gold and S&P 500 forecast research · December 15, 2026

**Decision — keep production unchanged.** No challenger cleared the [registered gate](../experiments-backlog.md#2026-12-15--five-forecast-tests-across-btc-gld-and-voo). A lower forecast error in the replay does not establish a tradable signal.

| Track | What changed | Decision |
|---|---|---|
| BTC crashes | Widen only the downside after a 15% drawdown. | Reject. Of 78 flagged Fridays, 9 preceded a ≥20% terminal loss. The flag missed 25 of 34 qualifying targets. Probability error rose 0.3%. |
| Adaptive ranges | Move both endpoints halfway toward recently observed errors. | Keep VOO 180d for further research. Its interval score improved 6.9% with unchanged 79.8% coverage, but the confidence interval crosses zero and only 15 windows are disjoint. BTC 90d coverage rose from 66.7% to 71.9% while score worsened. |
| Direction during conflicting trends | Halve forecast log returns when 21 and 126 session returns disagree. | Reject. No asset reached 5% improvement over production. The best gain was 0.5% for GLD 90d. |
| BTC rebounds | Test whether approaching the floor precedes a 15% gain within 30 days. | Insufficient evidence. Only two prior completed visits qualified. Both ended higher but neither gained 15% on a closing basis during the window. No completed actual breach since 2014 in this sample. |
| Diminishing returns | Compare halving long-run returns with slowing only BTC's underlying power-law growth. | Reject. The BTC taper reduced 1Y/2Y error by 1.0%/2.8%, with losses in the later period, and increased 5Y error by 29.1%. Blanket halving worsened 2Y and 5Y forecasts for every asset. |

## How to interpret the floor

December 3 was an approach to the line. December 4 was the first close below it in this study. A rebound from a later low is a different question. The chart forces simulated closes above the line, so a simulated rebound cannot establish a recovery probability. The matched-year rate is descriptive, using all completed windows including those after entry. Each simulated path uses one deterministic seed sequence. A live quote may replace a projected candle on its date.

## Method and limitations

- Use `npx tsx scripts/research-forecast-five.ts` on this PR with histories from commit `2fd4326c8e827965ca0b470d37e9e536700386fb`. The tables below are stdout. GLD represents gold and VOO represents the S&P 500. BTC uses the versioned hourly aggregate, which differs from live quotes. No series were spliced. VIX uses the existing prior-session lookup.
- Score Friday origins through November 20, 2026. Use the last observed close on or before the UTC calendar target. Only calibration outcomes with target strictly before the origin are available. Warm up on eligible Fridays from 2015. Evaluate short horizons from 2019 and long horizons from 2015. Disjoint counts greedily skip origins through each previous target. They do not guarantee independence.
- A crash means the **terminal** 30-day close fell at least 20%. For the lower half only, scale the lognormal dispersion by 1.25 when the drawdown flag fires. Brier loss is mean squared probability error. A constant 50% has loss 0.25. The crash baseline uses the expanding event frequency. Lower-decile loss uses log pinball at 0.10.
- Score 80% intervals by log width plus ten times distance outside in logs. On the last 104 settled forecasts, compute log errors relative to the median divided by the original log standard deviation. Average their 10th/90th percentiles with the standard normal offsets, retaining the median inside. The empirical baseline uses return quantiles on identical past dates. Median tests use mean absolute log error. Recompute up probabilities at unchanged dispersion when the median shifts. BTC taper integrates the declining slope b·t/s over log age s, so log growth becomes b·h/(t+h) at age t and horizon h.
- Pair losses within origin. Use 5,000 circular block resamples with seed 20261124, block length max(8, ceil(days/7)). Intervals are unadjusted 95% limits for control loss minus candidate loss. Holm adjusts 62 one-sided tests. Twelve five-year comparisons are descriptive with only two disjoint windows each and no 2022+ origins. The fixed BTC parameters, VOO residuals, GLD annual weights and revised macro data embed hindsight. The episode and December checks cannot serve as independent validation.

## Checks and next test

The baseline `npm run backtest` passed quality and robustness. This checks the shipped model only. TypeScript passed with `tsc --noEmit`. All 66 tests in the chart, structural band, CSR, forecast interval, gold 365, gold anchor, market channel and volatility term structure suites passed. An independent review confirmed the 34 crash outcomes, 14 disjoint event windows, two mature floor entries and prior-target filtering. The replay asserts dates, positive prices, quantile order, settled counts, floor enforcement and comparison counts. No UI, API, model or data changes.

Next, freeze the VOO 180-day adaptive rule and score against historical refits and fresh forecasts. Recheck the current BTC approach after January 2 and the actual breach after January 3, 2027, using the same close convention. One extra episode will still be insufficient to estimate a reliable probability.

## Frozen inputs

- btc · 5994 closes through 2026-12-13 · SHA-256 of parsed JSON 59e1597804555aa8dcc410ab226fd46767c2120ee7d10fb1524274c2ac7f4a95
- gold · 5552 closes through 2026-12-14 · SHA-256 of parsed JSON 95a08c6ef36d3a9b75278aba9d9de0f7c4b2405d04532269e9975ded0b804348
- sp500 · 4091 closes through 2026-12-14 · SHA-256 of parsed JSON 936e6086f445993b8ea171a5feedba9fea43c3c3556b783be529162279c79fa8

## BTC crash warning

Of 411 origins, 34 ended down at least 20% (14 non-overlapping). The drawdown flag fired 78 times, including 9 hits. It missed 25 crash targets.

- 1× downside width on flagged dates. Overall lower-decile loss 0.03141, misses 48. Mean crash probability on flagged dates 9.9%.
- 1.25× downside width on flagged dates. Overall lower-decile loss 0.03178, misses 47. Mean crash probability on flagged dates 14.4%.

## BTC floor episodes

A hit is a close at least 15% above entry within 30 days. The year column uses all matured windows in that entry year. Chart paths share identical seeds. Pending events are excluded from realized rates.

| Entry | Price | Hit | Day 30 return | Year hit rate | Chart hit with / without clamp |
|---|---:|---|---:|---:|---|
| 2015-08-23 | 226.75 | false | 1.4% | 41.6% | true / true |
| 2022-11-09 | 15820.02 | false | 8.3% | 20.8% | false / false |
| 2026-12-03 | 53662.05 | pending | — | — | false / false |

2 completed episodes. Hit rate 0.0% versus 31.2% same-year average. Median day-30 return 4.8%.

First close below the line since 2014: 2026-12-04 at $45979.27. Maximum closing gain over 9 available days: 9.5%. Full 30-day target: 2027-01-03.

For the 2026-12-13 snapshot at $47804.52, next simulated close with floor enforcement was $50633.85 versus $46286.57 without. This is a projection, not a recorded outcome.

## Sampling and calibration

| Market | Origins | Disjoint | 80% coverage shipped / adaptive | Brier shipped / trend |
|---|---:|---:|---:|---:|
| btc 30d | 411 | 83 | 77.4% / 75.4% | 0.22785 / 0.23025 |
| btc 90d | 402 | 31 | 66.7% / 71.9% | 0.18856 / 0.18853 |
| btc 180d | 389 | 15 | 67.4% / 73.3% | 0.14248 / 0.14136 |
| btc 365d | 572 | 11 | — | — |
| btc 730d | 520 | 5 | — | — |
| btc 1825d | 363 | 2 | — | — |
| gold 30d | 396 | 82 | 81.3% / 78.0% | 0.24170 / 0.24246 |
| gold 90d | 387 | 31 | 83.2% / 78.8% | 0.23003 / 0.22872 |
| gold 180d | 376 | 15 | 77.4% / 69.4% | 0.22706 / 0.22589 |
| gold 365d | 553 | 11 | — | — |
| gold 730d | 503 | 5 | — | — |
| gold 1825d | 350 | 2 | — | — |
| sp500 30d | 396 | 82 | 82.6% / 80.8% | 0.21521 / 0.21773 |
| sp500 90d | 387 | 31 | 85.5% / 86.6% | 0.17519 / 0.18105 |
| sp500 180d | 376 | 15 | 79.8% / 79.8% | 0.18975 / 0.19483 |
| sp500 365d | 553 | 11 | — | — |
| sp500 730d | 503 | 5 | — | — |
| sp500 1825d | 350 | 2 | — | — |

## Paired comparisons

Gain is the percentage reduction in loss. Positive differences favor the candidate. The last two columns of differences separate origins before 2022 from later origins.

| Candidate / control | Loss | Control loss | Gain | 95% difference interval | Early Δ | Late Δ | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| BTC crash / shipped | 0.07358 | 0.07339 | -0.3% | [-0.00188, 0.00173] | -0.00167 | 0.00073 | 1.0000 |
| BTC crash / frequency | 0.07358 | 0.07655 | 3.9% | [-0.00353, 0.01060] | -0.00098 | 0.00540 | 1.0000 |
| btc 30d bands / shipped | 0.64246 | 0.62656 | -2.5% | [-0.02699, -0.00477] | -0.02433 | -0.01069 | 1.0000 |
| btc 30d bands / empirical | 0.64246 | 0.69638 | 7.7% | [-0.01438, 0.11902] | -0.04879 | 0.11741 | 1.0000 |
| btc 30d trend / shipped | 0.13055 | 0.12852 | -1.6% | [-0.00524, 0.00109] | -0.00284 | -0.00154 | 1.0000 |
| btc 30d trend / flat | 0.13055 | 0.13864 | 5.8% | [-0.00181, 0.01872] | 0.01199 | 0.00568 | 1.0000 |
| btc 90d bands / shipped | 1.02998 | 1.02789 | -0.2% | [-0.05031, 0.05224] | 0.02025 | -0.01641 | 1.0000 |
| btc 90d bands / empirical | 1.02998 | 1.35111 | 23.8% | [0.10722, 0.52794] | 0.17686 | 0.41358 | 0.0848 |
| btc 90d trend / shipped | 0.23563 | 0.23618 | 0.2% | [-0.01228, 0.01407] | 0.01427 | -0.00824 | 1.0000 |
| btc 90d trend / flat | 0.23563 | 0.28219 | 16.5% | [0.00890, 0.08556] | 0.04817 | 0.04553 | 0.4487 |
| btc 180d bands / shipped | 1.30284 | 1.23213 | -5.7% | [-0.13194, -0.01677] | -0.09459 | -0.05454 | 1.0000 |
| btc 180d bands / empirical | 1.30284 | 2.46985 | 47.3% | [0.47601, 1.92232] | 0.57031 | 1.57081 | 0.0936 |
| btc 180d trend / shipped | 0.27727 | 0.26516 | -4.6% | [-0.03981, 0.02006] | 0.00258 | -0.02205 | 1.0000 |
| btc 180d trend / flat | 0.27727 | 0.40764 | 32.0% | [0.03572, 0.22548] | 0.11682 | 0.13953 | 0.1862 |
| btc 365d shrink / shipped | 0.45864 | 0.46943 | 2.3% | [-0.24101, 0.30613] | 0.09586 | -0.14036 | 1.0000 |
| btc 365d shrink / flat | 0.45864 | 0.79914 | 42.6% | [0.21736, 0.49635] | 0.39512 | 0.24345 | 0.0124 |
| btc 365d shrink / drift | 0.45864 | 0.94310 | 51.4% | [0.15633, 0.81575] | 0.47967 | 0.49295 | 0.1300 |
| btc 365d taper / shipped | 0.46497 | 0.46943 | 1.0% | [-0.00207, 0.01210] | 0.00783 | -0.00152 | 1.0000 |
| btc 365d taper / flat | 0.46497 | 0.79914 | 41.8% | [0.00554, 0.66064] | 0.30709 | 0.38228 | 0.8638 |
| btc 365d taper / drift | 0.46497 | 0.94310 | 50.7% | [0.09037, 0.86794] | 0.39164 | 0.63178 | 0.3779 |
| btc 730d shrink / shipped | 0.59668 | 0.34328 | -73.8% | [-0.46999, -0.02257] | -0.23908 | -0.28743 | 1.0000 |
| btc 730d shrink / flat | 0.59668 | 1.22958 | 51.5% | [0.40255, 0.93224] | 0.73562 | 0.38876 | 0.0124 |
| btc 730d shrink / drift | 0.59668 | 1.58744 | 62.4% | [0.40272, 1.58494] | 1.03215 | 0.89237 | 0.0220 |
| btc 730d taper / shipped | 0.33384 | 0.34328 | 2.8% | [-0.00889, 0.02949] | 0.01514 | -0.00410 | 1.0000 |
| btc 730d taper / flat | 0.33384 | 1.22958 | 72.8% | [0.52957, 1.33227] | 0.98984 | 0.67209 | 0.0124 |
| btc 730d taper / drift | 0.33384 | 1.58744 | 79.0% | [0.79086, 1.74262] | 1.28637 | 1.17571 | 0.0124 |
| btc 1825d shrink / shipped | 1.17636 | 0.24933 | -371.8% | — | -0.92703 | — | — |
| btc 1825d shrink / flat | 1.17636 | 2.40226 | 51.0% | — | 1.22590 | — | — |
| btc 1825d shrink / drift | 1.17636 | 4.87064 | 75.8% | — | 3.69428 | — | — |
| btc 1825d taper / shipped | 0.32194 | 0.24933 | -29.1% | — | -0.07261 | — | — |
| btc 1825d taper / flat | 0.32194 | 2.40226 | 86.6% | — | 2.08032 | — | — |
| btc 1825d taper / drift | 0.32194 | 4.87064 | 93.4% | — | 4.54870 | — | — |
| gold 30d bands / shipped | 0.15557 | 0.15378 | -1.2% | [-0.00816, 0.00380] | -0.00170 | -0.00183 | 1.0000 |
| gold 30d bands / empirical | 0.15557 | 0.16542 | 6.0% | [0.00037, 0.02042] | 0.00621 | 0.01208 | 1.0000 |
| gold 30d trend / shipped | 0.03499 | 0.03511 | 0.3% | [-0.00022, 0.00048] | 0.00007 | 0.00015 | 1.0000 |
| gold 30d trend / flat | 0.03499 | 0.03588 | 2.5% | [-0.00066, 0.00260] | -0.00044 | 0.00170 | 1.0000 |
| gold 90d bands / shipped | 0.28895 | 0.28042 | -3.0% | [-0.03919, 0.01396] | -0.00348 | -0.01172 | 1.0000 |
| gold 90d bands / empirical | 0.28895 | 0.33224 | 13.0% | [0.01341, 0.08298] | 0.01246 | 0.06280 | 0.6887 |
| gold 90d trend / shipped | 0.06698 | 0.06735 | 0.5% | [-0.00155, 0.00245] | 0.00065 | 0.00019 | 1.0000 |
| gold 90d trend / flat | 0.06698 | 0.07095 | 5.6% | [-0.00235, 0.01069] | -0.00035 | 0.00670 | 1.0000 |
| gold 180d bands / shipped | 0.49738 | 0.41616 | -19.5% | [-0.21671, 0.01233] | -0.03648 | -0.11092 | 1.0000 |
| gold 180d bands / empirical | 0.49738 | 0.60019 | 17.1% | [0.02144, 0.19624] | 0.04090 | 0.14389 | 0.6383 |
| gold 180d trend / shipped | 0.10277 | 0.10229 | -0.5% | [-0.00488, 0.00423] | 0.00108 | -0.00150 | 1.0000 |
| gold 180d trend / flat | 0.10277 | 0.11514 | 10.7% | [-0.00776, 0.03357] | 0.00177 | 0.01942 | 1.0000 |
| gold 365d shrink / shipped | 0.10492 | 0.07912 | -32.6% | [-0.05703, -0.00085] | -0.00531 | -0.06167 | 1.0000 |
| gold 365d shrink / flat | 0.10492 | 0.14448 | 27.4% | [0.01418, 0.07005] | 0.01266 | 0.08666 | 0.2575 |
| gold 365d shrink / drift | 0.10492 | 0.12545 | 16.4% | [0.00330, 0.03652] | 0.01681 | 0.02706 | 0.2112 |
| gold 730d shrink / shipped | 0.22260 | 0.20901 | -6.5% | [-0.03454, 0.00757] | -0.00011 | -0.04500 | 1.0000 |
| gold 730d shrink / flat | 0.22260 | 0.24439 | 8.9% | [0.00640, 0.03752] | 0.01060 | 0.04789 | 0.1224 |
| gold 730d shrink / drift | 0.22260 | 0.18814 | -18.3% | [-0.08105, 0.01222] | -0.00830 | -0.09544 | 1.0000 |
| gold 1825d shrink / shipped | 0.39531 | 0.29322 | -34.8% | — | -0.10209 | — | — |
| gold 1825d shrink / flat | 0.39531 | 0.49740 | 20.5% | — | 0.10209 | — | — |
| gold 1825d shrink / drift | 0.39531 | 0.17145 | -130.6% | — | -0.22386 | — | — |
| sp500 30d bands / shipped | 0.15940 | 0.16599 | 4.0% | [0.00015, 0.01390] | 0.00373 | 0.00833 | 1.0000 |
| sp500 30d bands / empirical | 0.15940 | 0.17791 | 10.4% | [0.00679, 0.03409] | 0.02588 | 0.01400 | 0.5073 |
| sp500 30d trend / shipped | 0.03200 | 0.03106 | -3.1% | [-0.00194, -0.00001] | -0.00206 | -0.00027 | 1.0000 |
| sp500 30d trend / flat | 0.03200 | 0.03641 | 12.1% | [0.00172, 0.00703] | 0.00682 | 0.00293 | 0.0540 |
| sp500 90d bands / shipped | 0.25131 | 0.26547 | 5.3% | [-0.00342, 0.03348] | 0.00089 | 0.02255 | 1.0000 |
| sp500 90d bands / empirical | 0.25131 | 0.29929 | 16.0% | [0.01880, 0.08151] | 0.04597 | 0.04924 | 0.2112 |
| sp500 90d trend / shipped | 0.04869 | 0.04490 | -8.4% | [-0.00699, -0.00079] | -0.00705 | -0.00173 | 1.0000 |
| sp500 90d trend / flat | 0.04869 | 0.06763 | 28.0% | [0.00876, 0.02868] | 0.02735 | 0.01362 | 0.0124 |
| sp500 180d bands / shipped | 0.37102 | 0.39870 | 6.9% | [-0.02310, 0.08919] | 0.04490 | 0.01625 | 1.0000 |
| sp500 180d bands / empirical | 0.37102 | 0.39487 | 6.0% | [-0.03081, 0.08964] | 0.02841 | 0.02084 | 1.0000 |
| sp500 180d trend / shipped | 0.08301 | 0.07848 | -5.8% | [-0.01098, 0.00252] | -0.00522 | -0.00406 | 1.0000 |
| sp500 180d trend / flat | 0.08301 | 0.10034 | 17.3% | [-0.01305, 0.04498] | 0.01397 | 0.01957 | 1.0000 |
| sp500 365d shrink / shipped | 0.10122 | 0.07300 | -38.7% | [-0.05432, -0.00060] | -0.01961 | -0.04331 | 1.0000 |
| sp500 365d shrink / flat | 0.10122 | 0.15360 | 34.1% | [0.02711, 0.07380] | 0.04706 | 0.06170 | 0.0124 |
| sp500 365d shrink / drift | 0.10122 | 0.09469 | -6.9% | [-0.02909, 0.01633] | 0.00670 | -0.02969 | 1.0000 |
| sp500 730d shrink / shipped | 0.16428 | 0.11974 | -37.2% | [-0.08854, 0.00497] | -0.02026 | -0.10113 | 1.0000 |
| sp500 730d shrink / flat | 0.16428 | 0.27099 | 39.4% | [0.06781, 0.13008] | 0.09874 | 0.12526 | 0.0124 |
| sp500 730d shrink / drift | 0.16428 | 0.12380 | -32.7% | [-0.08643, 0.01105] | -0.01413 | -0.10192 | 1.0000 |
| sp500 1825d shrink / shipped | 0.31560 | 0.11797 | -167.5% | — | -0.19763 | — | — |
| sp500 1825d shrink / flat | 0.31560 | 0.64775 | 51.3% | — | 0.33216 | — | — |
| sp500 1825d shrink / drift | 0.31560 | 0.13234 | -138.5% | — | -0.18326 | — | — |
