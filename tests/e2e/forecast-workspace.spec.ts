import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const viewports = [{ name: 'mobile', width: 390, height: 844 }, { name: 'tablet', width: 768, height: 1024 }, { name: 'laptop', width: 1280, height: 900 }, { name: 'desktop', width: 1440, height: 900 }];

test('refreshes the displayed daily anchor and forecast from newly available candles', async ({ page }) => {
  const bundled = JSON.parse(readFileSync(new URL('../../src/data/btc-history.json', import.meta.url), 'utf8')).at(-1);
  const next = new Date(Date.parse(bundled.date) + 86_400_000).toISOString().slice(0, 10);
  const close = 123456;
  await page.route('**/api/market-data?*', (route) => {
    const params = new URL(route.request().url()).searchParams;
    const rows = params.get('asset') === 'btc' && params.get('refresh') === '1'
      ? [{ date: next, open: close, high: close, low: close, close, volume: 123 }]
      : [];
    return route.fulfill({ json: { status: 'current', rows } });
  });
  await page.clock.install({ time: new Date(`${next}T12:01:00.000Z`) });
  await page.route('**/api/quote?asset=btc', (route) => route.fulfill({ json: {
    asset: 'btc', price: 122456, time: `${next}T12:00:00.000Z`,
    candle: { date: next, open: 120000, high: 124000, low: 119000, close: 122456 },
  } }));
  await page.goto('/');
  const market = page.getByRole('region', { name: 'Market selection' });
  await expect(market).toContainText(bundled.date);
  const chart = page.getByRole('region', { name: 'Forecast chart' });
  await expect(chart.getByText('Live candle')).toBeVisible();
  await expect(chart).toContainText('122,456.00');
  await page.getByRole('button', { name: 'Refresh forecast' }).click();
  await expect(market).toContainText(next);
  await expect(chart).toContainText('123,456.00');
  await expect(chart.getByText('Live candle')).toHaveCount(0);
});

for (const viewport of viewports) {
  test(`completes the core forecast flow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('tablist', { name: 'Forecast asset' })).toBeVisible();
    await page.getByRole('tab', { name: 'S&P 500' }).click();
    await expect(page.getByText('S&P 500', { exact: true }).first()).toBeVisible();
    await page.getByRole('region', { name: 'Forecast controls' }).getByRole('button', { name: '1Y' }).click();
    await page.getByRole('button', { name: 'Chart settings' }).click();
    await expect(page.getByRole('dialog', { name: 'Chart settings' })).toBeVisible();
    await expect(page.getByRole('switch', { name: /MVRV/ })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Chart settings' })).toBeFocused();
    await page.getByRole(viewport.width < 768 ? 'button' : 'tab', { name: 'Model & risk' }).click();
    await expect(page.getByRole('heading', { name: 'Model trust' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

for (const viewport of [viewports[0], viewports[3]]) {
  test(`stacks the crisis indicator under the S&P 500 price at ${viewport.name} crisis`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    // Crisis risk is an indicator on the S&P 500 surface, not a tab of its own.
    await expect(page.getByRole('tab', { name: 'Crisis' })).toHaveCount(0);
    await page.getByRole('tab', { name: 'S&P 500' }).click();
    await expect(page.getByRole('heading', { name: 'S&P 500 / VOO Forward View' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Forecast chart' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Forecast controls' })).toBeVisible();
    await expect(page.getByTestId('crisis-indicator-readout')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Crisis summary' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Crisis risk context' })).toBeVisible();
    await expect(page.getByText('SHADOW MODE · NOT PROMOTED')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    // The indicator pane is removable from chart settings, like any TradingView indicator.
    await page.getByRole('button', { name: 'Chart settings' }).click();
    await page.getByRole('switch', { name: 'Crisis probability' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('crisis-indicator-readout')).toHaveCount(0);

    await page.getByRole('tab', { name: 'BTC' }).click();
    await expect(page.getByRole('region', { name: 'Crisis risk context' })).toHaveCount(0);
  });
}

test('supports keyboard-only navigation and visible focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/');
  const btc = page.getByRole('tab', { name: 'BTC' }); await btc.focus(); await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'S&P 500' })).toBeFocused();
  await page.getByRole('button', { name: 'Chart settings' }).focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Chart settings' })).toBeVisible(); await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Chart settings' })).toBeFocused();
});

test('uses accessible evidence accordions on mobile and remains usable at 200% zoom', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/');
  const accordion = page.getByRole('button', { name: 'Model & risk' });
  await expect(accordion).toHaveAttribute('aria-expanded', 'false'); await accordion.click(); await expect(accordion).toHaveAttribute('aria-expanded', 'true');
  await page.evaluate(() => { document.body.style.zoom = '2'; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('has no critical or serious accessibility violations', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/');
  const defaultResults = await new AxeBuilder({ page }).analyze();
  expect(defaultResults.violations.filter((item) => ['critical', 'serious'].includes(item.impact ?? ''))).toEqual([]);
  await page.getByRole('tab', { name: 'S&P 500' }).click();
  const crisisResults = await new AxeBuilder({ page }).analyze();
  expect(crisisResults.violations.filter((item) => ['critical', 'serious'].includes(item.impact ?? ''))).toEqual([]);
  await page.getByRole('tab', { name: 'BTC' }).click();
  await page.getByRole('button', { name: 'Chart settings' }).click();
  const dialogResults = await new AxeBuilder({ page }).include('.chart-settings').analyze();
  expect(dialogResults.violations.filter((item) => ['critical', 'serious'].includes(item.impact ?? ''))).toEqual([]);
});

test('captures stable workspace states', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/');
  await expect(page).toHaveScreenshot('forecast-workspace-desktop.png', { animations: 'disabled', fullPage: true, mask: [page.getByRole('status')] });
  await page.getByRole('button', { name: 'Chart settings' }).click();
  await expect(page).toHaveScreenshot('chart-settings-desktop.png', { animations: 'disabled', fullPage: true, mask: [page.getByRole('status')] });
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'Data & market' }).click();
  await expect(page).toHaveScreenshot('evidence-data-desktop.png', { animations: 'disabled', fullPage: true, mask: [page.getByRole('status')] });
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/');
  await page.getByRole('button', { name: 'Overview' }).click();
  await expect(page).toHaveScreenshot('forecast-workspace-mobile.png', { animations: 'disabled', fullPage: true, mask: [page.getByRole('status')] });
});
