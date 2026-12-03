import { MARKET_ASSET_IDS, MARKET_ASSET_REGISTRY, type MarketAssetId } from './assets';
import type { D1Database } from './repository';
import { fetchJson } from './sources';

export interface SpotQuote {
  price: number;
  time: string;
}

export function readSpotQuote(db: D1Database, asset: MarketAssetId) {
  return db.prepare('SELECT price, time FROM spot_quotes WHERE asset_id = ?').bind(asset).first<SpotQuote>();
}

export async function fetchSpotQuote(asset: MarketAssetId, fetcher: typeof fetch = fetch): Promise<SpotQuote> {
  const symbol = asset === 'btc' ? 'BTC-USD' : MARKET_ASSET_REGISTRY[asset].symbol;
  const payload = await fetchJson(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`, fetcher, 2) as {
    chart?: { result?: Array<{ meta?: { regularMarketPrice?: number; regularMarketTime?: number } }> };
  };
  const price = payload.chart?.result?.[0]?.meta?.regularMarketPrice;
  const timestamp = payload.chart?.result?.[0]?.meta?.regularMarketTime;
  if (price === undefined || !Number.isFinite(price) || price <= 0 || timestamp === undefined || !Number.isFinite(timestamp) || timestamp <= 0) {
    throw new Error(`Invalid spot quote for ${asset}`);
  }
  return { price, time: new Date(timestamp * 1000).toISOString() };
}

export async function refreshSpotQuotes(db: D1Database) {
  const results = await Promise.allSettled(MARKET_ASSET_IDS.map(async (asset) => {
    const { price, time } = await fetchSpotQuote(asset);
    await db.prepare(`INSERT INTO spot_quotes (asset_id, price, time) VALUES (?, ?, ?)
      ON CONFLICT(asset_id) DO UPDATE SET price = excluded.price, time = excluded.time
      WHERE excluded.time > spot_quotes.time`).bind(asset, price, time).run();
  }));
  const failures = results.flatMap((result) => result.status === 'rejected' ? [result.reason] : []);
  if (failures.length) throw new AggregateError(failures, 'Spot quote refresh failed');
}
