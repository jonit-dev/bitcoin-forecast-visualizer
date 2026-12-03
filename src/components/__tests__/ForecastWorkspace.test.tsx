import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MarketBar } from '../workspace/MarketBar';
import { useLiveQuote } from '../../lib/useLiveQuote';
import { ForecastControls } from '../workspace/ForecastControls';
import { MARKET_ASSETS } from '../../lib/marketForecast';

afterEach(cleanup);
const assets = [{ id: 'btc' as const, label: 'Bitcoin', shortLabel: 'BTC', ticker: 'BTC' }, { id: 'sp500' as const, label: 'S&P 500', shortLabel: 'S&P', ticker: 'VOO' }, { id: 'gold' as const, label: 'Gold', shortLabel: 'Gold', ticker: 'GLD' }];

describe('forecast workspace header', () => {
  it('navigates assets as a semantic tablist', () => {
    const onChange = vi.fn(); render(<MarketBar assets={assets} activeId="btc" onChange={onChange} quoteDate="2026-07-10" status="current" live={null} />);
    expect(screen.getAllByRole('tablist')).toHaveLength(1);
    const btc = screen.getByRole('tab', { name: 'BTC' }); expect(btc.getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(btc, { key: 'ArrowRight' }); expect(onChange).toHaveBeenCalledWith('sp500');
  });

  it('shows the live spot price from the quote endpoint', async () => {
    const recent = new Date().toISOString();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ asset: 'btc', price: 60020.26, time: '2026-11-21T14:00:00.000Z' }))
      .mockResolvedValueOnce(Response.json({ asset: 'btc', price: 60021.27, time: recent }));
    vi.stubGlobal('fetch', fetchMock);
    try {
      const props = { assets, activeId: 'btc' as const, onChange: vi.fn(), quoteDate: '2026-11-20', status: 'current' as const };
      function LiveMarketBar({ refreshCount }: { refreshCount: number }) {
        return <MarketBar {...props} live={useLiveQuote('btc', refreshCount)} />;
      }
      const { rerender } = render(<LiveMarketBar refreshCount={0} />);
      expect(await screen.findByText('$60,020.26')).toBeTruthy();
      expect(screen.getByText('Last trade')).toBeTruthy();
      rerender(<LiveMarketBar refreshCount={1} />);
      expect(await screen.findByText('$60,021.27')).toBeTruthy();
      expect(screen.getByText('Live')).toBeTruthy();
    } finally { vi.unstubAllGlobals(); }
  });

  it('keeps BTC first and exposes no standalone crisis tab', () => {
    const onChange = vi.fn();
    render(<MarketBar assets={MARKET_ASSETS} activeId="btc" onChange={onChange} quoteDate="2026-07-15" status="fallback" live={null} />);

    expect(screen.getByRole('tab', { name: 'BTC' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.queryByRole('tab', { name: 'Crisis' })).toBeNull();
    // Crisis risk is an indicator pane on the S&P 500 surface, not its own asset.
    expect(MARKET_ASSETS.map((asset) => asset.id)).toEqual(['btc', 'sp500', 'gold']);
    fireEvent.click(screen.getByRole('tab', { name: 'S&P 500' }));
    expect(onChange).toHaveBeenCalledWith('sp500');
  });

  it('changes horizon and confidence without losing accessible names', () => {
    const horizon = vi.fn(); const confidence = vi.fn();
    render(<ForecastControls horizon={180} options={[{ value: 180, label: '6M' }, { value: 365, label: '1Y' }]} confidence={0.95} confidenceLabel="Interval band" trustCopy="Scenario range" busy={false} onHorizon={horizon} onConfidence={confidence} onRefresh={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: '1Y' })); expect(horizon).toHaveBeenCalledWith(365);
    fireEvent.change(screen.getByRole('combobox', { name: 'Confidence interval' }), { target: { value: '0.9' } }); expect(confidence).toHaveBeenCalledWith(.9);
  });

  it('announces the quote check', () => {
    render(<ForecastControls horizon={180} options={[]} confidence={0.95} confidenceLabel="Interval band" trustCopy="Scenario range" busy onHorizon={() => {}} onConfidence={() => {}} onRefresh={() => {}} />);
    expect(screen.getByRole('status').textContent).toContain('Checking for completed quotes');
  });
});
