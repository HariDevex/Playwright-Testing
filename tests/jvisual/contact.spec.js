import { test, expect } from '@playwright/test';
import { stubWhatsApp, openedWhatsAppLinks, whatsappMessage } from '../helpers/whatsapp.js';

// The site's <label> elements are not linked to their inputs (no htmlFor/id),
// so fields are located by type/placeholder instead of by label text.
// Once htmlFor/id is added to the app, these can switch to label-based locators.
const field = {
  name: (page) => page.getByPlaceholder('Hariharan N'),
  email: (page) => page.locator('input[type="email"]'),
  phone: (page) => page.locator('input[type="tel"]'),
  service: (page) => page.locator('select'),
  message: (page) => page.locator('textarea'),
};

test.describe('Contact / booking form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: /Work Together/ })).toBeVisible();
  });

  test('required fields block an empty submission', async ({ page }) => {
    await stubWhatsApp(page);
    await page.goto('/contact');
    await page.getByRole('button', { name: /Send via WhatsApp/ }).click();

    const opened = await openedWhatsAppLinks(page);
    expect(opened).toHaveLength(0);
    const nameValid = await field.name(page).evaluate((el) => el.validity.valid);
    expect(nameValid).toBe(false);
  });

  test('email field rejects an invalid address', async ({ page }) => {
    await field.email(page).fill('not-an-email');
    const valid = await field.email(page).evaluate((el) => el.validity.valid);
    expect(valid).toBe(false);
  });

  test('service dropdown contains the expected options', async ({ page }) => {
    const options = await field.service(page).locator('option').allTextContents();
    expect(options).toEqual(expect.arrayContaining(['Traditional Portraits', 'Outdoor Photography', 'Photo Editing', 'Other']));
  });

  test('valid submission opens WhatsApp with the entered details', async ({ page }) => {
    await stubWhatsApp(page);
    await page.goto('/contact');

    await field.name(page).fill('Test User');
    await field.email(page).fill('test.user@example.com');
    await field.phone(page).fill('9876543210');
    await field.service(page).selectOption('Photo Editing');
    await field.message(page).fill('Automated Playwright test message');
    await page.getByRole('button', { name: /Send via WhatsApp/ }).click();

    const opened = await openedWhatsAppLinks(page);
    expect(opened).toHaveLength(1);
    expect(opened[0]).toContain('https://wa.me/');
    const message = whatsappMessage(opened[0]);
    expect(message).toContain('*Name:* Test User');
    expect(message).toContain('*Email:* test.user@example.com');
    expect(message).toContain('*Service:* Photo Editing');
    expect(message).toContain('Automated Playwright test message');
    await expect(page.getByText('WhatsApp opened!')).toBeVisible();
  });
});
