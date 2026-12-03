import { useEffect, useState } from 'react';
import type { MarketAssetId } from './api';

export interface SpotQuote { price: number; time: string }

/** Display-only spot price from /api/quote, refreshed every minute. The forecast does not read it. */
export function useLiveQuote(assetId: MarketAssetId, quoteRefreshCount: number) {
  const [quote, setQuote] = useState<(SpotQuote & { assetId: MarketAssetId }) | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = () => fetch(`/api/quote?asset=${assetId}`, { cache: 'no-cache' }).then((response) => (response.ok ? response.json() : null)).then((body) => {
      if (!cancelled && body?.asset === assetId && Number.isFinite(body.price) && body.price > 0 && Number.isFinite(Date.parse(body.time))) {
        setQuote((current) => current?.assetId === assetId && current.time > body.time ? current : { assetId, price: body.price, time: body.time });
      }
    }).catch(() => undefined);
    load();
    const timer = setInterval(load, 60_000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [assetId, quoteRefreshCount]);
  return quote?.assetId === assetId ? quote : null;
}
