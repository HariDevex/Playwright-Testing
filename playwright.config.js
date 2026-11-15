// @ts-check
import { defineConfig, devices } from '@playwright/test';

const JVISUAL_URL = process.env.JVISUAL_URL || 'https://j-visula-studio.vercel.app';
const PORTFOLIO_URL = process.env.PORTFOLIO_URL || 'https://hari-devx-portfolio.vercel.app';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    headless: true,
    navigationTimeout: 60_000,
    actionTimeout: 15_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'jvisual-desktop',
      testDir: './tests/jvisual',
      use: { ...devices['Desktop Chrome'], baseURL: JVISUAL_URL },
    },
    {
      name: 'jvisual-mobile',
      testDir: './tests/jvisual',
      // Layout/navigation checks only; price and form logic run on desktop.
      grep: /@mobile/,
      use: { ...devices['Pixel 7'], baseURL: JVISUAL_URL },
    },
    {
      name: 'portfolio',
      testDir: './tests/portfolio',
      use: { ...devices['Desktop Chrome'], baseURL: PORTFOLIO_URL },
    },
  ],
});
