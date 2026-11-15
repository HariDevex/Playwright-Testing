import { expect } from '@playwright/test';

export async function waitForHeader(page) {
  await expect
    .poll(async () => {
      const box = await page.locator('header').boundingBox();
      return box ? Math.round(box.y) : null;
    })
    .toBe(0);
}
