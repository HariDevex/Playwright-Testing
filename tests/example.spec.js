import { test, expect } from '@playwright/test';

const BROWSERLESS_TOKEN = process.env.BROWSERLESS_TOKEN;
const BROWSERLESS_WS = `wss://production-sfo.browserless.io/stealth?token=${BROWSERLESS_TOKEN}&solveCaptchas=true&timeout=60000`;

test('Job Portal login', async ({ playwright }) => {

    const browser = await playwright.chromium.connectOverCDP(BROWSERLESS_WS);

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    const cdp = await context.newCDPSession(page);

    console.log('1. Navigating to login page...');
    await page.goto('https://www.randstad.se/en/my-randstad/login/', {
        waitUntil: 'domcontentloaded',
    });
    console.log('2. Page loaded:', page.url());

    await expect(page).toHaveTitle(/login \| my randstad/i);
    console.log('3. Title verified');

    console.log('4. Dismissing cookie banner...');
    await page.locator('#onetrust-accept-btn-handler').click({ timeout: 10000 }).catch(() => {
        console.log('4a. No cookie banner found, continuing...');
    });

    console.log('5. Filling email...');
    await page.getByLabel('email').fill('murugan.52cs@gmail.com');
    console.log('6. Email filled');

    console.log('7. Filling password...');
    await page.getByRole('textbox', { name: 'password' }).fill('Welcome7$');
    console.log('8. Password filled');

    console.log('9. Checking remember me...');
    await page.getByRole('checkbox', { name: 'remember me' }).check({ force: true });
    console.log('10. Remember me checked');

    console.log('11. Manually triggering CAPTCHA solve...');
    try {
        const result = await cdp.send('Browserless.solveCaptcha');
        console.log('12. CAPTCHA solve result:', JSON.stringify(result));
    } catch (err) {
        console.log('12. CAPTCHA solve error:', err.message);
    }

    console.log('13. Clicking login...');
    await page.getByRole('button', { name: /login/i }).click();

    await page.waitForTimeout(8000);

    console.log('--- RESULT ---');
    console.log('URL:', page.url());
    console.log('Title:', await page.title());

    await page.screenshot({ path: 'screenshots/login-result.png', fullPage: true }).catch(() => {});
    console.log('Screenshot saved');

    await browser.close();

});
