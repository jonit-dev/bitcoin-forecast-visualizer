import { COINGECKO_HOURLY_MAX_DAYS, REPAIR_LOOKBACK_DAYS, type AssetConfig } from './assets';
import { normalizeCoinGecko, normalizeYahoo, type CanonicalCandle } from './normalize';

const DAY_MS = 86_400_000;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchJson(url: string, fetcher: typeof fetch = fetch, attempts = 3): Promise<unknown> {
  let lastError: Error | undefined;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetcher(url, { signal: controller.signal, headers: { Accept: 'application/json', 'User-Agent': 'bitcoin-forecast-visualizer/1.0' } });
      if (response.ok) return await response.json();
      const error = new Error(`${response.status} ${response.statusText}`);
      if (response.status < 500 && response.status !== 429) throw error;
      lastError = error;
      if (response.status === 429 && attempt < attempts - 1) {
        const retryAfterSeconds = Number(response.headers.get('retry-after'));
        const retryDelay = Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
          ? Math.min(30_000, retryAfterSeconds * 1_000)
          : 1_500 * (attempt + 1);
        await sleep(retryDelay + Math.floor(Math.random() * 250));
        continue;
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (lastError.message.match(/^4\d\d /) && !lastError.message.startsWith('429 ')) throw lastError;
    } finally { clearTimeout(timeout); }
    if (attempt < attempts - 1) await sleep(150 * 2 ** attempt + Math.floor(Math.random() * 100));
  }
  throw lastError ?? new Error('Source request failed');
}

export async function fetchYahooCandles(asset: AssetConfig, from: number, to: number, now: Date, fetcher: typeof fetch, attempts = 3): Promise<CanonicalCandle[]> {
  const yahoo = asset.source === 'coingecko' ? { ...asset, source: 'yahoo' as const, symbol: 'BTC-USD' } : asset;
  const payload = await fetchJson(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahoo.symbol)}?period1=${from}&period2=${to}&interval=1d&events=history&includeAdjustedClose=true`, fetcher, attempts);
  return normalizeYahoo(yahoo, payload, now);
}

/**
 * Read one asset's candles for the window opening at `since` (UTC date). The
 * window widens only as far as recovery needs; ordinary runs stay at the
 * seven-day repair lookback.
 */
export async function fetchAssetCandles(asset: AssetConfig, now = new Date(), fetcher: typeof fetch = fetch, since?: string): Promise<CanonicalCandle[]> {
  const fromMs = since ? Date.parse(`${since}T00:00:00Z`) : now.getTime() - REPAIR_LOOKBACK_DAYS * DAY_MS;
  const from = Math.floor(fromMs / 1000);
  const to = Math.floor(now.getTime() / 1000);
  const windowDays = (now.getTime() - fromMs) / DAY_MS;
  if (asset.source === 'coingecko' && windowDays <= COINGECKO_HOURLY_MAX_DAYS) {
    const base = `https://api.coingecko.com/api/v3/coins/${asset.symbol}/market_chart/range?vs_currency=usd&from=${from}&to=${to}`;
    try {
      const hourly = await fetchJson(`${base}&interval=hourly`, fetcher);
      return normalizeCoinGecko(asset, hourly, hourly, now);
    } catch (error) {
      if (!(error instanceof Error) || !error.message.startsWith('429 ')) throw error;
      return fetchYahooCandles(asset, from, to, now, fetcher);
    }
  }
  // Bitcoin over a long window, and every ETF, comes from Yahoo daily history.
  return fetchYahooCandles(asset, from, to, now, fetcher);
}
