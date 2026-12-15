# PRD-crash-indicators — Test incremental information about BTC crashes

**Status:** DONE
**Priority:** P1 — Avoid repeating rejected funding tests
**Complexity:** 3 (LOW)

#### Phase 1 — Data and replay
**Status:** DONE
- [x] Verify daily Binance observations, missingness, contract definitions and source timing. Proof via archive extraction and replay assertions.
- [x] Compare paired probabilities on matured observations. Proof via `npx tsx scripts/research-crash-indicators.ts`.
## Acceptance criteria
- [x] Separate recorded liquidation snapshots from proxies and distinguish new data from prior experiments. Proof via report and backlog.
- [x] Preserve production unless a validated candidate passes its gate. Proof via diff and tests.
## Blocked on
None. Dashboard offline.
