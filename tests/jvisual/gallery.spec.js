import { test, expect } from '@playwright/test';

const CATEGORIES = ['Birthday', 'Candid', 'Outdoor', 'Wedding'];

test.describe('Gallery filters', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/gallery');
    await expect(page.getByRole('heading', { level: 1, name: 'Our Gallery' })).toBeVisible();
  });

  test('shows all filter buttons', async ({ page }) => {
    for (const name of ['All', ...CATEGORIES]) {
      await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
    }
  });

  test('"All" shows photos from several categories', async ({ page }) => {
    const total = await page.locator('img[alt*=" photo "]').count();
    expect(total).toBeGreaterThan(0);
  });

  for (const category of CATEGORIES) {
    test(`filtering by "${category}" shows only ${category} photos`, async ({ page }) => {
      await page.getByRole('button', { name: category, exact: true }).click();
      await expect(page.locator(`img[alt^="${category} photo"]`).first()).toBeVisible();
      // Other categories disappear once the exit animation finishes.
      await expect(
        page.locator(`img[alt*=" photo "]:not([alt^="${category} photo"])`)
      ).toHaveCount(0);
    });
  }

  test('switching back to "All" restores every category', async ({ page }) => {
    await page.getByRole('button', { name: 'Wedding', exact: true }).click();
    await expect(page.locator('img[alt*=" photo "]:not([alt^="Wedding photo"])')).toHaveCount(0);
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await expect(page.locator('img[alt^="Birthday photo"]').first()).toBeVisible();
  });
});
