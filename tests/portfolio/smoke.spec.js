import { test, expect } from '@playwright/test';

test.describe('Portfolio smoke tests', () => {
  test('page loads successfully', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
  });

  test('has the expected title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Hariharan N/);
    await expect(page).toHaveTitle(/Full Stack Developer/);
  });

  test('has a meta description mentioning key skills', async ({ page }) => {
    await page.goto('/');
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toMatch(/React/);
    expect(description).toMatch(/PostgreSQL/);
  });

  test('has Open Graph tags for link previews', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Hariharan N/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /.+/);
  });

  test('renders visible content without JavaScript errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect((await page.locator('body').innerText()).trim().length).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });

  // Crawlers and ATS tools often read the raw HTML. This test documents whether
  // real text exists before JavaScript runs. It is marked fixme because it fails
  // until a <noscript> fallback or pre-rendering is added to the portfolio.
  test.fixme('raw HTML contains readable content for crawlers', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const visibleText = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<head[\s\S]*?<\/head>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    expect(visibleText).toMatch(/Hariharan|Full Stack|React/i);
  });
});
