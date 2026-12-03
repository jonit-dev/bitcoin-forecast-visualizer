import { MARKET_ASSET_IDS, MARKET_ASSET_REGISTRY, type MarketAssetId } from './assets';
import type { D1Database } from './repository';
import { fetchJson } from './sources';

export interface SpotCandle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface SpotQuote {
  price: number;
  time: string;
  candle?: SpotCandle;
}

export async function readSpotQuote(db: D1Database, asset: MarketAssetId): Promise<SpotQuote | null> {
  const row = await db.prepare('SELECT price, time, candle FROM spot_quotes WHERE asset_id = ?').bind(asset)
    .first<{ price: number; time: string; candle: string | null }>();
  if (!row) return null;
  const { price, time, candle } = row;
  if (!candle) return { price, time };
  const { date, open, high, low } = JSON.parse(candle) as SpotCandle;
  return { price, time, candle: { date, open, high: Math.max(high, price), low: Math.min(low, price), close: price } };
}

export async function fetchSpotQuote(asset: MarketAssetId, fetcher: typeof fetch = fetch): Promise<SpotQuote> {
  const symbol = asset === 'btc' ? 'BTC-USD' : MARKET_ASSET_REGISTRY[asset].symbol;
  const payload = await fetchJson(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`, fetcher, 2) as {
    chart?: { result?: Array<{
      meta?: { regularMarketPrice?: number; regularMarketTime?: number };
      timestamp?: number[];
      indicators?: { quote?: Array<{ open?: number[]; high?: number[]; low?: number[] }> };
    }> };
  };
  const result = payload.chart?.result?.[0];
  const price = result?.meta?.regularMarketPrice;
  const timestamp = result?.meta?.regularMarketTime;
  if (price === undefined || !Number.isFinite(price) || price <= 0 || timestamp === undefined || !Number.isFinite(timestamp) || timestamp <= 0) {
    throw new Error(`Invalid spot quote for ${asset}`);
  }
  const time = new Date(timestamp * 1000).toISOString();
  const date = time.slice(0, 10);
  const timestamps = result?.timestamp ?? [];
  const index = timestamps.length - 1;
  const barTime = timestamps[index];
  const bar = result?.indicators?.quote?.[0];
  const open = bar?.open?.[index];
  const high = bar?.high?.[index];
  const low = bar?.low?.[index];
  if (!Number.isFinite(barTime) || new Date(barTime * 1000).toISOString().slice(0, 10) !== date
      || typeof open !== 'number' || !Number.isFinite(open) || open <= 0
      || typeof high !== 'number' || !Number.isFinite(high) || high < open
      || typeof low !== 'number' || !Number.isFinite(low) || low <= 0 || low > open) {
    return { price, time };
  }
  return { price, time, candle: { date, open, high: Math.max(high, price), low: Math.min(low, price), close: price } };
}

export async function refreshSpotQuotes(db: D1Database) {
  const results = await Promise.allSettled(MARKET_ASSET_IDS.map(async (asset) => {
    const { price, time, candle } = await fetchSpotQuote(asset);
    await db.prepare(`INSERT INTO spot_quotes (asset_id, price, time, candle) VALUES (?, ?, ?, ?)
      ON CONFLICT(asset_id) DO UPDATE SET price = excluded.price, time = excluded.time,
        candle = CASE WHEN excluded.candle IS NULL AND substr(excluded.time, 1, 10) = substr(spot_quotes.time, 1, 10)
          THEN spot_quotes.candle ELSE excluded.candle END
      WHERE excluded.time > spot_quotes.time OR (excluded.time = spot_quotes.time AND spot_quotes.candle IS NULL AND excluded.candle IS NOT NULL)`)
      .bind(asset, price, time, candle ? JSON.stringify(candle) : null).run();
  }));
  const failures = results.flatMap((result) => result.status === 'rejected' ? [result.reason] : []);
  if (failures.length) throw new AggregateError(failures, 'Spot quote refresh failed');
}
