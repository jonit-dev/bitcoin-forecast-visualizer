# PRD-crash-indicators — Test incremental information about BTC crashes

**Status:** IN PROGRESS
**Priority:** P1 — Avoid repeating rejected funding tests
**Complexity:** 3 (LOW)

#### Phase 1 — Data and replay
**Status:** IN PROGRESS
- [ ] Verify daily Binance observations, missingness, contract definitions and source timing. Proof via archive extraction and replay assertions.
- [ ] Compare paired probabilities on matured observations. Proof via `npx tsx scripts/research-crash-indicators.ts`.
## Acceptance criteria
- [ ] Separate recorded liquidation snapshots from proxies and distinguish new data from prior experiments. Proof via report and backlog.
- [ ] Preserve production unless a validated candidate passes its gate. Proof via diff and tests.
## Blocked on
None. Dashboard offline.
