# Would derivatives have warned of the BTC crash?

**Decision · December 15, 2026.** Keep the signals in research. For the December 4 breach, the combined model raised the replayed probability of a 20% monthly loss from 10.43% to 15.84%. The price-only correction already reached 13.44%. A week ahead, the probability of a 10% loss barely moved from 5.54% to 5.75%. No arm ever reached the registered 20% alert threshold. These were retrospective estimates and were unavailable to traders at the time.

The June 26 [funding and premium study](../experiments-backlog.md#2026-06-26--binance-derivatives-tail-risk--bounce-risk-follow-up) rejected broad interval widening. This [new test](../experiments-backlog.md#2026-12-15--incremental-btc-crash-risk-from-leverage-liquidity-and-selling-pressure) adds six years of archived open interest and asks about specific terminal losses. The strongest leads are small.

- **30 days.** The joint correction reduced Brier loss 4.07% against shipped and 1.10% against the price control. Without December 2026 targets the latter fell to 0.40%. Only five disjoint positive windows exist. Data from the same decline account for multiple labels.
- **Seven days.** Funding and open interest improved on the price control by 1.82%. The result reversed in 2024 and failed multiplicity correction. The seven-day evaluation stops before the December selloff.
- **Forced selling.** Pressure correlated with reported liquidation activity on the same day. It did not consistently improve future crash forecasts. The COIN-M data alone contain only one qualifying 30-day outcome. They cannot establish the risk following an extreme day.
- **Next test.** Freeze leverage features and evaluate their ranking on new, independent episodes with same-contract liquidation data. Do not reduce the alert threshold using the known December crash. Require fresh, timestamped inputs and the production gate before use.

## Data and replay

Run `npx tsx scripts/research-crash-indicators.ts` on the PR snapshot. BTC, funding and stablecoin source files are from 2fd4326. The [daily aggregate](crash-archive-2026-12-15.csv) freezes new inputs. Its SHA-256 is `c716402569abc4fc01812f5054d81e0bedb6119765d58c98da109a675a7915d5`. To independently rebuild it, run `python3 scripts/extract-crash-archive.py > /tmp/btc-archive.csv` and compare against the frozen file. This makes 2,749 public requests. The optional cache argument reads um/YYYY-MM-DD.zip and cm/YYYY-MM-DD.zip. Revised archives can differ.

1. [Binance USD-M BTCUSDT](https://data.binance.vision/?prefix=data/futures/um/daily/metrics/BTCUSDT/) supplies five-minute observations. Use the last valid OI in BTC and require ≥260 of 288 distinct valid slots. Of 2,270 primary dates, 141 fail. Duplicate observations count once. Pressure is the largest five-minute fractional contraction in OI when the taker buy/sell volume ratio is below one, floored at zero. Use only consecutive slots within each UTC day. Voluntary closures can cause the same pattern.
2. [Binance COIN-M BTCUSD_PERP](https://data.binance.vision/?prefix=data/futures/cm/daily/liquidationSnapshot/BTCUSD_PERP/) supplies 472 days between June 25, 2023 and October 14, 2024, with six dates missing. Count distinct SELL snapshot rows with positive accumulated fills. Identical rows are deduplicated, but missing order IDs prevent identifying distinct orders. The contract differs from USD-M. Use 466 overlapping valid days for the descriptive check. The high group uses the full sample upper quartile and cannot be used as a live rule.
3. Use funding from Binance and aggregate supply from [DeFiLlama](https://stablecoins.llama.fi/stablecoincharts/all), lagged two days with availability checks. Leverage uses seven-day log OI growth and seven-day summed funding. Liquidity uses 30-day supply change. Interaction uses funding times negative supply growth. Pressure uses the maximum of seven daily readings. Joint includes all. For the Nov 27 diagnostic only, extend OI through Nov 25 and freeze the [21 funding observations](https://fapi.binance.com/fapi/v1/fundingRate?symbol=BTCUSDT&startTime=1795046400000&endTime=1795651199999&limit=100) for Nov 19–25, totaling 0.00063307. The additional dates do not enter the scored sample.

## Evaluation

Each origin forecasts the closing loss exactly seven or 30 days later. Intraday troughs and interim recoveries are outside the target. The shipped probability is the lognormal CDF at the loss threshold, reconstructed from the forecast median and 10th/90th percentiles. The expanding rate uses matched training dates. The price control adds a normalized ridge correction to the shipped probability using drawdown from the 30-close high and root mean squared daily log returns over 30 days. Each challenger adds its listed features to that same correction. The regression target is event indicator minus shipped probability. Penalty is ten times horizon days. Clip probabilities to [0,1].

Training begins in 2021. Each holdout month from January 2024 refits using only outcomes strictly before that month. Missing data exclude the same origins across all models. Brier loss averages squared probability error. Positive Δ means control loss minus challenger loss. Intervals use 5,000 circular bootstrap draws of paired differences with seed 20261124, 60 eligible daily observations per block, plus a 120-observation sensitivity. Gaps can lengthen calendar spans. One-sided Holm correction covers 30 comparisons. Offsets count improved subsamples by calendar day modulo horizon. Disjoint counts exclude overlapping endpoints and do not ensure statistical independence.

Require at least 5% lower loss than each control, positive lower limits, adjusted p below .05, gains in both eras, ≥30 disjoint targets and ≥10 disjoint events. Average precision and maximum probability were added after the alert threshold produced zero hits. Average precision weights precision by recall increments, grouping ties. Neither metric selected a candidate. Archived release times, revised stablecoin history, shipped constants and prior exploration limit inference. Independent review checked time alignment and event counts. No current risk estimate, runtime feed, UI or model change.

## 30-day terminal loss ≥20%

1028 of 1048 eligible calendar dates through 2026-11-13. 76 positives, 5 disjoint positive windows, 34 disjoint targets.

Dec 4 replay from 2026-11-04. Shipped 10.43%, price control 13.44%, leverage 15.02%, joint 15.84%. Actual return -43.00%.

| Arm | Brier | Hits | Missed | False alerts | Max risk | Average precision |
|---|---:|---:|---:|---:|---:|---:|
| shipped | 0.06653 | 0 | 76 | 0 | 12.13% | 23.52% |
| frequency | 0.06927 | 0 | 76 | 0 | 7.99% | 6.59% |
| price | 0.06453 | 0 | 76 | 0 | 15.30% | 47.76% |
| leverage | 0.06408 | 0 | 76 | 0 | 16.67% | 49.89% |
| liquidity | 0.06455 | 0 | 76 | 0 | 15.39% | 46.71% |
| interaction | 0.06421 | 0 | 76 | 0 | 15.83% | 50.19% |
| pressure | 0.06437 | 0 | 76 | 0 | 15.66% | 46.54% |
| joint | 0.06382 | 0 | 76 | 0 | 16.97% | 49.43% |

Gain over price control excluding December 2026 targets: leverage 0.33%, liquidity 0.04%, interaction 0.47%, pressure 0.14%, joint 0.40%.

## 7-day terminal loss ≥10%

1035 of 1055 eligible calendar dates through 2026-11-20. 51 positives, 17 disjoint positive windows, 131 disjoint targets.

Dec 4 replay from 2026-11-27. Shipped 5.54%, price control 3.65%, leverage 4.98%, joint 5.75%. Actual return -22.99%.

| Arm | Brier | Hits | Missed | False alerts | Max risk | Average precision |
|---|---:|---:|---:|---:|---:|---:|
| shipped | 0.04750 | 0 | 51 | 0 | 9.35% | 4.29% |
| frequency | 0.04759 | 0 | 51 | 0 | 8.55% | 3.92% |
| price | 0.04781 | 0 | 51 | 0 | 9.53% | 4.73% |
| leverage | 0.04694 | 0 | 51 | 0 | 11.04% | 9.33% |
| liquidity | 0.04781 | 0 | 51 | 0 | 9.81% | 4.91% |
| interaction | 0.04735 | 0 | 51 | 0 | 10.20% | 6.54% |
| pressure | 0.04789 | 0 | 51 | 0 | 9.48% | 4.60% |
| joint | 0.04708 | 0 | 51 | 0 | 10.93% | 9.97% |

Gain over price control excluding December 2026 targets: leverage 1.82%, liquidity -0.00%, interaction 0.96%, pressure -0.16%, joint 1.52%.

## Paired Brier comparisons

| Arm / control | Gain | 95% Δ interval | 120d lower | Holm p | 2024 Δ | 2025+ Δ | Offsets won |
|---|---:|---:|---:|---:|---:|---:|---:|
| 30d leverage / price | 0.70% | [-0.00040, 0.00157] | -0.00040 | 1.0000 | -0.00009 | 0.00072 | 19/30 |
| 30d leverage / shipped | 3.68% | [-0.00030, 0.00708] | -0.00026 | 1.0000 | 0.00011 | 0.00364 | 29/30 |
| 30d leverage / frequency | 7.49% | [0.00004, 0.01342] | -0.00032 | 1.0000 | 0.00422 | 0.00568 | 30/30 |
| 30d liquidity / price | -0.03% | [-0.00010, 0.00003] | -0.00009 | 1.0000 | -0.00001 | -0.00002 | 15/30 |
| 30d liquidity / shipped | 2.98% | [-0.00019, 0.00563] | -0.00011 | 1.0000 | 0.00019 | 0.00289 | 30/30 |
| 30d liquidity / frequency | 6.82% | [-0.00016, 0.01211] | -0.00042 | 1.0000 | 0.00431 | 0.00493 | 29/30 |
| 30d interaction / price | 0.49% | [-0.00001, 0.00077] | -0.00004 | 1.0000 | -0.00002 | 0.00048 | 30/30 |
| 30d interaction / shipped | 3.48% | [-0.00008, 0.00638] | 0.00003 | 1.0000 | 0.00018 | 0.00340 | 30/30 |
| 30d interaction / frequency | 7.30% | [0.00012, 0.01278] | -0.00016 | 1.0000 | 0.00430 | 0.00544 | 30/30 |
| 30d pressure / price | 0.24% | [-0.00014, 0.00055] | -0.00011 | 1.0000 | -0.00001 | 0.00024 | 24/30 |
| 30d pressure / shipped | 3.24% | [-0.00025, 0.00622] | -0.00013 | 1.0000 | 0.00019 | 0.00315 | 29/30 |
| 30d pressure / frequency | 7.07% | [-0.00009, 0.01264] | -0.00037 | 1.0000 | 0.00431 | 0.00520 | 29/30 |
| 30d joint / price | 1.10% | [-0.00066, 0.00257] | -0.00065 | 1.0000 | -0.00007 | 0.00110 | 21/30 |
| 30d joint / shipped | 4.07% | [-0.00057, 0.00810] | -0.00048 | 1.0000 | 0.00013 | 0.00401 | 28/30 |
| 30d joint / frequency | 7.86% | [-0.00002, 0.01429] | -0.00038 | 1.0000 | 0.00424 | 0.00606 | 29/30 |
| 7d leverage / price | 1.82% | [0.00009, 0.00173] | 0.00003 | 0.6959 | -0.00053 | 0.00158 | 7/7 |
| 7d leverage / shipped | 1.19% | [-0.00061, 0.00174] | -0.00058 | 1.0000 | -0.00049 | 0.00109 | 6/7 |
| 7d leverage / frequency | 1.37% | [-0.00161, 0.00251] | -0.00141 | 1.0000 | 0.00091 | 0.00052 | 5/7 |
| 7d liquidity / price | -0.00% | [-0.00063, 0.00068] | -0.00063 | 1.0000 | -0.00011 | 0.00006 | 3/7 |
| 7d liquidity / shipped | -0.65% | [-0.00143, 0.00071] | -0.00145 | 1.0000 | -0.00007 | -0.00042 | 1/7 |
| 7d liquidity / frequency | -0.46% | [-0.00249, 0.00159] | -0.00235 | 1.0000 | 0.00133 | -0.00100 | 2/7 |
| 7d interaction / price | 0.96% | [-0.00010, 0.00109] | -0.00015 | 1.0000 | -0.00043 | 0.00091 | 6/7 |
| 7d interaction / shipped | 0.32% | [-0.00085, 0.00116] | -0.00080 | 1.0000 | -0.00039 | 0.00042 | 3/7 |
| 7d interaction / frequency | 0.50% | [-0.00195, 0.00204] | -0.00176 | 1.0000 | 0.00101 | -0.00015 | 3/7 |
| 7d pressure / price | -0.16% | [-0.00019, 0.00005] | -0.00017 | 1.0000 | -0.00021 | -0.00001 | 1/7 |
| 7d pressure / shipped | -0.81% | [-0.00126, 0.00037] | -0.00126 | 1.0000 | -0.00017 | -0.00049 | 1/7 |
| 7d pressure / frequency | -0.63% | [-0.00254, 0.00158] | -0.00242 | 1.0000 | 0.00124 | -0.00107 | 1/7 |
| 7d joint / price | 1.52% | [-0.00020, 0.00181] | -0.00027 | 1.0000 | -0.00080 | 0.00149 | 7/7 |
| 7d joint / shipped | 0.89% | [-0.00066, 0.00166] | -0.00066 | 1.0000 | -0.00076 | 0.00101 | 5/7 |
| 7d joint / frequency | 1.07% | [-0.00150, 0.00225] | -0.00134 | 1.0000 | 0.00065 | 0.00044 | 4/7 |

## Direct liquidation diagnostic

466 paired snapshot days. Spearman correlation with same-day pressure: 0.561. High group starts at 87 sell snapshots.

- High group, 120 dates. 30d events 0, 7d events 3.
- Other group, 346 dates. 30d events 1, 7d events 13.
