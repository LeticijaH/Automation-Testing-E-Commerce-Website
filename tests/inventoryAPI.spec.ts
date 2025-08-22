import { test, expect } from '@playwright/test';
import { login } from '../utils/helpers'

const selectors = {
  productNames: '[data-test="inventory-item-name"]',
  inventoryPage: '/inventory.html'
};

test('inject mocked product names into saucedemo UI', async ({ page }) => {
  await login(page);
  await page.goto(`https://www.saucedemo.com${selectors.inventoryPage}`);

  await page.evaluate(() => {
    const items = document.querySelectorAll('[data-test="inventory-item-name"]');
    if (items.length >= 2) {
      items[0].textContent = 'Mock Sauce';
      items[1].textContent = 'Fake Labs T-Shirt';
    }
  });

  await expect(page.locator(selectors.productNames)).toContainText([
    'Mock Sauce',
    'Fake Labs T-Shirt',
  ]);
});