import { test, expect } from '@playwright/test';

test.describe('SEO and metadata', () => {
  test('home page has a meta description', async ({ page }) => {
    await page.goto('/');
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();
    expect(description.length).toBeGreaterThan(50);
  });

  test('home page embeds LocalBusiness JSON-LD', async ({ page }) => {
    await page.goto('/');
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(raw);
    expect(data['@type']).toBe('LocalBusiness');
    expect(data.name).toBe('J Visual Studio');
  });

  test('robots.txt is served and points to a sitemap', async ({ request }) => {
    const res = await request.get('/robots.txt');
    expect(res.status()).toBe(200);
    expect(await res.text()).toMatch(/sitemap/i);
  });

  test('sitemap.xml is served', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('<urlset');
  });
});

test.describe('Runtime health', () => {
  for (const path of ['/', '/gallery', '/frames', '/contact']) {
    test(`${path} has no uncaught JavaScript errors`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      await page.goto(path);
      await page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {});
      expect(errors).toEqual([]);
    });
  }
});
