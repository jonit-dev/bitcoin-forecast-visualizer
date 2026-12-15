# PRD-forecast-five — Forecast accuracy across three markets

**Status:** IN PROGRESS
**Priority:** P1 — Separate measurable gains from hindsight
**Complexity:** 3 (LOW)

#### Phase 1 — Pre-register and reproduce
**Status:** IN PROGRESS
- [ ] Run all five registered research tracks from a single entry point. Proof via `npx tsx scripts/research-forecast-five.ts`.
- [ ] Check date ordering, target alignment, settled-only calibration and simulated rebound controls. Proof via assertions in the same replay.
#### Phase 2 — Evaluate
**Status:** NOT STARTED
- [ ] Record metrics, uncertainty, risks and decisions in the backlog and linked report. Proof via the replay and independent review.
## Acceptance criteria
- [ ] Account for every track, including negative or insufficient results. Proof via the result tables.
- [ ] Preserve runtime forecasts unless a validated result clears the production gate. Proof via `git diff --stat origin/master` and related tests.
## Blocked on
None. The dashboard was offline at registration.
