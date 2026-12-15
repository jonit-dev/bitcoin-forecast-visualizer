# What the December BTC floor breach tells us

**December 15, 2026 · Decision: retain the current forecasts.** The floor failed as a hard lower bound. The evidence does not support a reliable rebound date, a bottom price or a replacement formula.

## Reading the chart

BTC closed below the power-law floor on 10 of 11 days from December 4–14 in the Yahoo close series. This line is separate from the probability interval. The chart also forces simulated BTC candle closes above the floor. On the repository’s December 13 snapshot, the next simulated close rose to $50,634 with that rule and fell to $46,287 without it, using the same random inputs. The displayed bounce therefore cannot validate its own prediction.

Only two earlier approaches within 10% of the floor met the study’s separation rule since 2014. Their 30-day returns were +1.4% and +8.3%. Neither saw a closing gain of 15% within the window. The December 3 approach matures January 2, 2027. The December 4 breach matures January 3. Treat both as one market episode.

## What we tested

| Question | Evidence | Decision |
|---|---|---|
| Should we lower the floor? | The adaptive floor missed only 3 of 11 December closes, but its historical downside loss rose 7.9% over 2014–25. | [Keep the existing line as a reference.](experiments-backlog.md#2026-12-15--btc-lower-boundary-after-the-december-breach) |
| Could the model have warned us? | The combined signal raised the November 4 estimate of a ≥20% monthly decline from 10.43% to 15.84%. A week before the breach, the probability of a ≥10% weekly decline rose from 5.54% to 5.75%. Neither crossed the 20% alert threshold. | [Keep alerts experimental.](results/crash-indicators-2026-12-15.md) |
| Do other assets benefit from adaptive ranges? | The S&P 500 proxy’s 180-day interval score improved 6.9% in the adaptive test. Only 15 windows were disjoint and the confidence interval included zero. | [Retest with forecasts recorded before outcomes.](results/forecast-five-2026-12-15.md) |
| Does slowing BTC growth fix the problem? | A declining exponent reduced 1Y and 2Y error by 1.0% and 2.8% overall, but worsened both in the later period and raised 5Y error by 29.1%. | [Keep the current growth assumption under review.](results/forecast-five-2026-12-15.md) |
| How much confidence should the summary convey? | The summary uses the 10th and 90th percentiles even when 95% is selected for the chart. Recent BTC 30-day outcomes landed inside that 80% range only 5 times in 13. | [Interpret the summary as an 80% range.](results/cross-asset-audit-2026-12-15.md) |

## Evidence limits and next checks

The first [coverage audit](experiments-backlog.md#2026-12-15--btc-floor-breach-and-forecast-coverage) used Yahoo closes after November 20. Later studies kept a single repository vintage with BTC through December 13 and GLD and VOO through December 14. Exact prices differ by source. All estimates above are retrospective. Historical model parameters include hindsight, and overlapping forecasts often reflect the same shock.

Only five disjoint monthly crash windows were available. The six-year open-interest archive measures changes in positions. It cannot distinguish voluntary exits from forced sales. The separate direct liquidation snapshots cover another contract and end in October 2024.

Prioritize fresh, timestamped leverage observations and actual liquidation data for the same contract. Score them against a price-only control. Preserve the existing forecast until an improvement survives independent episodes and the production backtest.
