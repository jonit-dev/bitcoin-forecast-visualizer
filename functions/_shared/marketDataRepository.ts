import { loadMarketData, mergeOHLCVRows, withOHLCV, type MarketAssetId, type OHLCVData } from '../../src/lib/api';
import { applyContinuityGuard, repairWindowStart, type ContinuityAssessment } from '../../src/lib/marketContinuity';
import type { D1Database } from '../../workers/market-quote-refresh/src/repository';
import { MARKET_ASSET_REGISTRY, REPAIR_LOOKBACK_DAYS, type SeriesId } from '../../workers/market-quote-refresh/src/assets';
import { validateCandle } from '../../workers/market-quote-refresh/src/normalize';
import { isCompletedCandleDate } from '../../shared/us-market-calendar.mjs';
import { isExpectedCandleDate, MAX_BACKFILL_DAYS, shiftDate } from '../../shared/market-continuity.mjs';
import { fetchYahooCandles } from '../../workers/market-quote-refresh/src/sources';

export interface MarketDataEnv { MARKET_QUOTES_DB?: D1Database }
export type MarketDataStatus = 'current' | 'delayed' | 'fallback' | 'unavailable';
export interface RuntimeMarketData {
  /**
   * Repair candles after `since`, unguarded and in store order. `latestDate` and
   * `continuity` describe the guarded merge of these rows with the bundled
   * history, so `rows` may extend past `latestDate` while a hole is open.
   * Consumers must merge them into the bundle and guard the result -- assessing
   * `rows` alone reports a leading hole as complete, because `rows` starts after
   * `since` by construction.
   */
  rows: OHLCVData[];
  /** Newest candle safe to anchor on: the last one reachable without a hole. */
  latestDate: string;
  /**
   * Newest candle the store holds, even when continuity forced an older anchor.
   * Equal to `latestDate` on a contiguous series; ahead of it while a hole is open.
   */
  observedLatestDate: string;
  source: string;
  refreshedAt: string | null;
  status: MarketDataStatus;
  runStatus: string | null;
  continuity: ContinuityAssessment;
  /** S&P 500 only: stored VIX candles after `since`, merged into `MarketData.impliedVol`. */
  impliedVolRows?: OHLCVData[];
}

// D1 caps a single result set, and an unbounded read would grow with history.
// Pages are read ascending from the requested `since` until the interval is
// exhausted or the page budget is spent.
export const RUNTIME_PAGE_SIZE = 200;
export const RUNTIME_MAX_PAGES = 8;

const CANDLE_PAGE_SQL = `SELECT asset_id, date, open, high, low, close, volume, source, source_timestamp, ingested_at
      FROM market_candles WHERE asset_id = ? AND date > ? ORDER BY date ASC LIMIT ?`;

const toOhlcv = (row: any): OHLCVData => ({ date: row.date, open: row.open, high: row.high, low: row.low, close: row.close, volume: row.volume });
function latestCompletedDate(assetId: MarketAssetId, now: Date) {
  let date = now.toISOString().slice(0, 10);
  while (!isExpectedCandleDate(assetId, date) || !isCompletedCandleDate(assetId, date, now)) date = shiftDate(date, -1);
  return date;
}

export function mergeMarketRows(bundle: OHLCVData[], runtime: OHLCVData[]): OHLCVData[] {
  const merged = new Map(bundle.map((row) => [row.date, row]));
  for (const row of runtime) merged.set(row.date, row);
  return [...merged.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export const defaultRepairWindow = (assetId: MarketAssetId) =>
  repairWindowStart(loadMarketData(assetId).ohlcv.at(-1)!.date, REPAIR_LOOKBACK_DAYS);

/** Read every stored candle after `since`, one bounded page at a time. */
async function readCandlePages(db: D1Database, assetId: SeriesId, since: string): Promise<OHLCVData[]> {
  const rows: OHLCVData[] = [];
  let cursor = since;
  for (let page = 0; page < RUNTIME_MAX_PAGES; page += 1) {
    const result = (await db.prepare(CANDLE_PAGE_SQL).bind(assetId, cursor, RUNTIME_PAGE_SIZE).all<any>()).results ?? [];
    for (const row of result) {
      validateCandle({ assetId, ...toOhlcv(row), source: row.source, sourceTimestamp: row.source_timestamp, ingestedAt: row.ingested_at });
      rows.push(toOhlcv(row));
    }
    if (result.length < RUNTIME_PAGE_SIZE) break;
    cursor = result[result.length - 1].date;
  }
  return rows;
}

export async function readRuntimeMarketData(env: MarketDataEnv, assetId: MarketAssetId, since?: string): Promise<RuntimeMarketData> {
  const bundled = loadMarketData(assetId).ohlcv;
  const latestBundle = bundled.at(-1)!;
  const windowStart = since ?? repairWindowStart(latestBundle.date, REPAIR_LOOKBACK_DAYS);
  const bundleOnly = (runStatus: string | null): RuntimeMarketData => {
    const guarded = applyContinuityGuard(assetId, bundled, windowStart);
    const latest = guarded.rows.at(-1) ?? latestBundle;
    return {
      rows: guarded.rows.filter((row) => row.date > windowStart),
      latestDate: latest.date,
      observedLatestDate: latestBundle.date,
      source: 'bundle',
      refreshedAt: null,
      status: 'fallback',
      runStatus,
      continuity: guarded.continuity,
    };
  };
  if (!env.MARKET_QUOTES_DB) return bundleOnly(null);
  try {
    const repairRows = await readCandlePages(env.MARKET_QUOTES_DB, assetId, windowStart);
    const latestDb = await env.MARKET_QUOTES_DB.prepare('SELECT date, source, ingested_at FROM market_candles WHERE asset_id = ? ORDER BY date DESC LIMIT 1').bind(assetId).first<any>();
    const latestRun = await env.MARKET_QUOTES_DB.prepare('SELECT status FROM refresh_runs ORDER BY started_at DESC LIMIT 1').first<{ status: string }>();
    if (!latestDb) return bundleOnly(latestRun?.status ?? null);
    // A VIX read failure costs only the VIX width, never the price history.
    const impliedVolRows = assetId === 'sp500'
      ? await readCandlePages(env.MARKET_QUOTES_DB, 'vix', windowStart).catch(() => [])
      : undefined;

    // Continuity is judged on what a consumer actually renders — the bundle
    // merged with the repair rows — not on the repair rows alone.
    const merged = mergeMarketRows(bundled, repairRows);
    const guarded = applyContinuityGuard(assetId, merged, windowStart);
    const latestDate = guarded.rows.at(-1)!.date;
    // From the store's own newest row, not the paged read, so a page budget that
    // truncated a very long interval still reports the true newest candle.
    const mergedLatest = merged.at(-1)!.date;
    const observedLatestDate = latestDb.date > mergedLatest ? latestDb.date : mergedLatest;
    const ageStatus: MarketDataStatus = latestDate < latestCompletedDate(assetId, new Date()) ? 'delayed' : 'current';
    return {
      rows: repairRows,
      latestDate,
      observedLatestDate,
      source: latestDb.source,
      refreshedAt: latestDb.ingested_at,
      // An interval with holes is never current: the newest candle is real but
      // the series behind it cannot carry daily returns.
      status: guarded.continuity.complete ? ageStatus : 'delayed',
      runStatus: latestRun?.status ?? null,
      continuity: guarded.continuity,
      ...(impliedVolRows ? { impliedVolRows } : {}),
    };
  } catch {
    return bundleOnly(null);
  }
}

export async function repairRuntimeMarketData(assetId: MarketAssetId, since: string, runtime: RuntimeMarketData): Promise<RuntimeMarketData> {
  const now = new Date();
  const targetDate = latestCompletedDate(assetId, now);
  if (runtime.continuity.complete && runtime.latestDate >= targetDate) return runtime;

  const floor = repairWindowStart(targetDate, MAX_BACKFILL_DAYS);
  const from = Math.max(Date.parse(`${floor}T00:00:00Z`), Date.parse(`${defaultRepairWindow(assetId)}T00:00:00Z`)) / 1000;
  // Keep one upstream URL per asset and minute, regardless of the caller's since date.
  const to = Math.floor(now.getTime() / 60_000) * 60;
  try {
    const timeout = AbortSignal.timeout(4_000);
    const candles = await fetchYahooCandles(MARKET_ASSET_REGISTRY[assetId], from, to, now, (input, init) => {
      const options = { ...init, signal: timeout, cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 60, '400-599': 15 } } };
      return fetch(input, options);
    }, 1);
    const baseline = mergeMarketRows(loadMarketData(assetId).ohlcv, runtime.rows);
    const knownDates = new Set(baseline.map((row) => row.date));
    const repairs = candles
      .filter(({ date }) => date > since && date <= targetDate && isExpectedCandleDate(assetId, date) && !knownDates.has(date))
      .map(toOhlcv);
    if (repairs.length === 0) return runtime;

    const updated = mergeMarketRows(baseline, repairs);
    const guarded = applyContinuityGuard(assetId, updated, since);
    const latestDate = guarded.rows.at(-1)!.date;
    return {
      ...runtime,
      rows: mergeMarketRows(runtime.rows, repairs),
      latestDate,
      observedLatestDate: updated.at(-1)!.date > runtime.observedLatestDate ? updated.at(-1)!.date : runtime.observedLatestDate,
      source: 'yahoo',
      refreshedAt: now.toISOString(),
      continuity: guarded.continuity,
      status: guarded.continuity.complete && latestDate >= targetDate ? 'current' : 'delayed',
    };
  } catch {
    return runtime;
  }
}

export async function loadMergedMarketData(env: MarketDataEnv, assetId: MarketAssetId) {
  const bundled = loadMarketData(assetId);
  const windowStart = repairWindowStart(bundled.ohlcv.at(-1)!.date, REPAIR_LOOKBACK_DAYS);
  const runtime = await readRuntimeMarketData(env, assetId, windowStart);
  const merged = runtime.status === 'fallback' ? bundled.ohlcv : mergeMarketRows(bundled.ohlcv, runtime.rows);
  const ohlcv = applyContinuityGuard(assetId, merged, windowStart).rows;
  const impliedVol = bundled.impliedVol && runtime.impliedVolRows
    ? mergeOHLCVRows(bundled.impliedVol, runtime.impliedVolRows)
    : bundled.impliedVol;
  // One derivation path for price, change, volume and capitalization.
  return { marketData: withOHLCV({ ...bundled, impliedVol }, ohlcv), freshness: runtime };
}
