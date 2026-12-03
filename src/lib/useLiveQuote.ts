import { useEffect, useState } from 'react';
import type { MarketAssetId } from './api';
import type { SpotQuote as SpotQuotePayload } from '../../workers/market-quote-refresh/src/spotQuotes';

export interface SpotQuote extends SpotQuotePayload { isLive: boolean }

/** Display-only spot price from /api/quote, refreshed every minute. The forecast does not read it. */
export function useLiveQuote(assetId: MarketAssetId, quoteRefreshCount: number) {
  const [quote, setQuote] = useState<(Omit<SpotQuote, 'isLive'> & { assetId: MarketAssetId }) | null>(null);
  useEffect(() => {
    let cancelled = false;
    const clearQuote = () => {
      if (!cancelled) setQuote(null);
    };
    const load = () => fetch(`/api/quote?asset=${assetId}`, { cache: 'no-cache' }).then((response) => (response.ok ? response.json() : null)).then((body) => {
      if (!cancelled && body?.asset === assetId && Number.isFinite(body.price) && body.price > 0 && Number.isFinite(Date.parse(body.time))) {
        setQuote((current) => current?.assetId === assetId && current.time > body.time ? current : { assetId, price: body.price, time: body.time, candle: body.candle });
      } else {
        clearQuote();
      }
    }).catch(clearQuote);
    load();
    const timer = setInterval(load, 60_000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [assetId, quoteRefreshCount]);
  return quote?.assetId === assetId
    ? { ...quote, isLive: Date.now() - Date.parse(quote.time) < 15 * 60_000 }
    : null;
}
