import { test, expect } from '@playwright/test';
import { stubWhatsApp, openedWhatsAppLinks, whatsappMessage } from '../helpers/whatsapp.js';

// Prices come from src/lib/constants.js of the J Visual Studio app.
// Default selection: 8×10 (₹599), Wood (+₹0), no matting, quantity 1.
const totalRow = (page) => page.locator('div', { hasText: /^Total₹\d+$/ }).last();
const mattingToggle = (page) => page.locator('label', { hasText: 'Add matting' });

test.describe('Custom frame configurator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/frames');
    await expect(page.getByRole('heading', { level: 1, name: 'Custom Frame Calculator' })).toBeVisible();
  });

  test('starts with the default price of ₹599', async ({ page }) => {
    await expect(totalRow(page)).toHaveText('Total₹599');
    await expect(page.getByRole('button', { name: /Inquire via WhatsApp — ₹599/ })).toBeVisible();
  });

  test('changing size updates the total', async ({ page }) => {
    await page.getByRole('button', { name: '4×6', exact: true }).click();
    await expect(totalRow(page)).toHaveText('Total₹299');
    await page.getByRole('button', { name: '16×20', exact: true }).click();
    await expect(totalRow(page)).toHaveText('Total₹1499');
  });

  test('metal material adds ₹200', async ({ page }) => {
    await page.getByRole('button', { name: /^Metal/ }).click();
    await expect(totalRow(page)).toHaveText('Total₹799');
  });

  test('matting toggle adds ₹150 and shows a breakdown row', async ({ page }) => {
    await mattingToggle(page).click();
    await expect(totalRow(page)).toHaveText('Total₹749');
    // The breakdown shows a plain "₹150" row (the toggle label shows "+₹150").
    await expect(page.getByText('₹150', { exact: true })).toBeVisible();
  });

  test('quantity multiplies the whole price', async ({ page }) => {
    await page.getByRole('button', { name: 'Increase quantity' }).click();
    await expect(totalRow(page)).toHaveText('Total₹1198');
    await page.getByRole('button', { name: 'Decrease quantity' }).click();
    await expect(totalRow(page)).toHaveText('Total₹599');
  });

  test('quantity cannot go below 1', async ({ page }) => {
    await page.getByRole('button', { name: 'Decrease quantity' }).click();
    await expect(totalRow(page)).toHaveText('Total₹599');
  });

  test('combined options calculate correctly', async ({ page }) => {
    // (599 + 200 metal + 150 matting) × 2 = 1898
    await page.getByRole('button', { name: /^Metal/ }).click();
    await mattingToggle(page).click();
    await page.getByRole('button', { name: 'Increase quantity' }).click();
    await expect(totalRow(page)).toHaveText('Total₹1898');
  });

  test('custom size shows width and height inputs', async ({ page }) => {
    await page.getByRole('button', { name: 'Custom', exact: true }).click();
    await expect(page.getByPlaceholder('Width (inches)')).toBeVisible();
    await expect(page.getByPlaceholder('Height (inches)')).toBeVisible();
  });

  test('inquiry opens WhatsApp with the chosen options', async ({ page }) => {
    await stubWhatsApp(page);
    await page.goto('/frames');
    await page.getByRole('button', { name: /^Metal/ }).click();
    await page.getByRole('button', { name: /Inquire via WhatsApp/ }).click();

    const opened = await openedWhatsAppLinks(page);
    expect(opened).toHaveLength(1);
    expect(opened[0]).toContain('https://wa.me/');
    const message = whatsappMessage(opened[0]);
    expect(message).toContain('*Material:* Metal');
    expect(message).toContain('*Estimated Total:* ₹799');
    await expect(page.getByText('WhatsApp opened!')).toBeVisible();
  });
});
