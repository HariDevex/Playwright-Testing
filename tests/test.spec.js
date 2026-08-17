import { test, expect } from '@playwright/test';

const BROWSERLESS_TOKEN = process.env.BROWSERLESS_TOKEN;
const BROWSERLESS_WS = `wss://production-sfo.browserless.io/chromium?token=${BROWSERLESS_TOKEN}&solveCaptchas=true`;

test('Job Portal', async ({ playwright }) => {

    const browser = await playwright.chromium.connectOverCDP(BROWSERLESS_WS);
    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();

    await page.goto('https://www.randstad.se/en/my-randstad/login/');

    await expect(page).toHaveTitle(/login \| my randstad/i);

    await page.locator('#onetrust-accept-btn-handler').click({ timeout: 10000 }).catch(() => {});

    await page.getByLabel('email').fill('hariece404@gmail.com');

    await page.getByRole('textbox', { name: 'password' }).fill('Nobody@#7200');

    await page.getByRole('checkbox', { name: 'remember me' }).check({ force: true });
    await page.getByRole('checkbox', { name: 'remember me' }).check({ force: true });

    await page.waitForTimeout(5000);

    await page.getByRole('button', { name: /login/i }).click();

    await browser.close();

});
