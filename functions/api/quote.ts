import { MARKET_ASSET_IDS, type MarketAssetId } from '../../workers/market-quote-refresh/src/assets';
import { fetchSpotQuote, readSpotQuote } from '../../workers/market-quote-refresh/src/spotQuotes';
import type { MarketDataEnv } from '../_shared/marketDataRepository';

const headers = { 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=30, s-maxage=60' };
const unavailableHeaders = { ...headers, 'cache-control': 'no-store' };

export async function onRequestGet({ request, env }: { request: Request; env: MarketDataEnv }) {
  const asset = new URL(request.url).searchParams.get('asset') as MarketAssetId;
  if (!MARKET_ASSET_IDS.includes(asset)) return Response.json({ error: `asset must be one of ${MARKET_ASSET_IDS.join(', ')}` }, { status: 400, headers });
  try {
    const quote = env.MARKET_QUOTES_DB ? await readSpotQuote(env.MARKET_QUOTES_DB, asset) : await fetchSpotQuote(asset);
    if (!quote) return Response.json({ error: 'Waiting for a scheduled quote' }, { status: 503, headers: unavailableHeaders });
    return Response.json({ asset, ...quote }, { headers });
  } catch {
    return Response.json({ error: 'Quote unavailable' }, { status: 503, headers: unavailableHeaders });
  }
}
