import { test, expect } from '@playwright/test';
import { waitForHeader } from '../helpers/ready.js';

const PAGES = [
  { path: '/', title: 'J Visual Studio | Premium Photography & Editing' },
  { path: '/services', title: 'Our Services | J Visual Studio', h1: 'Our Services' },
  { path: '/gallery', h1: 'Our Gallery' },
  { path: '/frames', title: 'Custom Frame Calculator | J Visual Studio', h1: 'Custom Frame Calculator' },
  { path: '/about', h1: 'Our Story' },
  { path: '/contact', title: 'Contact Us | J Visual Studio' },
  { path: '/faq', h1: 'Frequently Asked Questions' },
];

const SERVICE_SLUGS = ['wedding', 'birthday', 'candid', 'traditional', 'outdoor', 'editing'];

async function openMenuIfMobile(page) {
  const hamburger = page.getByRole('button', { name: 'Toggle menu' });
  if (await hamburger.isVisible()) await hamburger.click();
}

test.describe('Page loading', () => {
  for (const { path, title, h1 } of PAGES) {
    test(`${path} loads with expected content`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      if (title) await expect(page).toHaveTitle(title);
      if (h1) await expect(page.getByRole('heading', { level: 1, name: h1 })).toBeVisible();
    });
  }

  for (const slug of SERVICE_SLUGS) {
    test(`service detail page /services/${slug} loads`, async ({ page }) => {
      const response = await page.goto(`/services/${slug}`);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }

  test('unknown route returns the 404 page', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
  });
});

test.describe('Header navigation', () => {
  const links = [
    { name: 'Services', url: /\/services$/ },
    { name: 'Gallery', url: /\/gallery$/ },
    { name: 'Posts', url: /\/posts$/ },
    { name: 'Contact', url: /\/contact$/ },
  ];

  for (const { name, url } of links) {
    test(`"${name}" link navigates correctly @mobile`, async ({ page }) => {
      await page.goto('/');
      await waitForHeader(page);
      await openMenuIfMobile(page);
      await page.locator('header').getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(url);
    });
  }

  test('"Book Now" button goes to the contact page', async ({ page }) => {
    await page.goto('/');
    await waitForHeader(page);
    await page.locator('header').getByRole('link', { name: 'Book Now' }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test('logo returns to the home page', async ({ page }) => {
    await page.goto('/gallery');
    await waitForHeader(page);
    await page.locator('header').getByRole('link', { name: /J VISUAL/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
