import { test, expect } from '@playwright/test';
import { login } from '../utils/helpers';

const selectors = {
  item: '[data-test="inventory-item"]',
  itemName: '.inventory_item_name',
  itemPrice: '[data-test="inventory-item-price"]',
  itemImg: '.inventory_item_img',
  addToCartBtn: '[data-test="add-to-cart-sauce-labs-backpack"]',
  removeBtn: '[data-test="remove-sauce-labs-backpack"]',
  cartBadge: '[data-test="shopping-cart-badge"]',
  cartLink: '[data-test="shopping-cart-link"]',
  itemDetailsName: '[data-test="inventory-item-name"]',
  sortDropdown: '[data-test="product-sort-container"]',
  pageTitle: '[data-test="title"]',
  aboutLink: '[data-test="about-sidebar-link"]',
};

test.describe('Inventory & Cart Tests', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.waitForURL('/inventory.html');
  });

  test('should display product list with names and prices', async ({ page }) => {
    const products = await page.locator(selectors.item).all();
    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      await expect(product.locator(selectors.itemName)).toBeVisible();
      await expect(product.locator(selectors.itemPrice)).toBeVisible();
    }

    await expect(page.locator(selectors.addToCartBtn)).toBeVisible();
  });

  test('should add item to cart and reflect badge count', async ({ page }) => {
    let initialCartCount = 0;
    const badge = page.locator(selectors.cartBadge);
    if (await badge.isVisible()) {
      initialCartCount = parseInt(await badge.innerText(), 10);
    }

    await page.locator(selectors.addToCartBtn).click();
    await expect(page.locator(selectors.removeBtn)).toBeVisible();
    await expect(badge).toHaveText((initialCartCount + 1).toString());
  });

  test('should open item details on name click', async ({ page }) => {
    const firstItemName = page.locator(selectors.itemName).first();
    const nameText = await firstItemName.textContent();
    await firstItemName.click();

    await expect(page).toHaveURL(/.*inventory-item.html/);
    await expect(page.locator(selectors.itemDetailsName)).toHaveText(nameText || '');
  });

  test('should open item details on image click', async ({ page }) => {
    const nameText = await page.locator(selectors.itemName).first().textContent();
    await page.locator(selectors.itemImg).first().click();

    await expect(page).toHaveURL(/.*inventory-item.html/);
    await expect(page.locator(selectors.itemDetailsName)).toHaveText(nameText || '');
  });

  test('should sort items correctly', async ({ page }) => {
    const getItemNames = async () => await page.locator(selectors.itemName).allTextContents();
    const getItemPrices = async () => {
      const prices = await page.locator(selectors.itemPrice).allTextContents();
      return prices.map(p => parseFloat(p.replace('$', '')));
    };

    await page.selectOption(selectors.sortDropdown, 'az');
    expect(await getItemNames()).toEqual([...await getItemNames()].sort());

    await page.selectOption(selectors.sortDropdown, 'za');
    expect(await getItemNames()).toEqual([...await getItemNames()].sort().reverse());

    await page.selectOption(selectors.sortDropdown, 'lohi');
    expect(await getItemPrices()).toEqual([...await getItemPrices()].sort((a, b) => a - b));

    await page.selectOption(selectors.sortDropdown, 'hilo');
    expect(await getItemPrices()).toEqual([...await getItemPrices()].sort((a, b) => b - a));
  });

  test('should navigate to cart page', async ({ page }) => {
    await page.click(selectors.cartLink);
    await expect(page).toHaveURL(/.*cart.html/);
    await expect(page.locator(selectors.pageTitle)).toHaveText('Your Cart');
  });

  test('should keep filter selection after reload', async ({ page }) => {
    await page.locator(selectors.sortDropdown).selectOption('hilo');
    await page.reload();
    await expect(page.locator(selectors.sortDropdown)).toHaveValue('hilo');
  });

});

test('should add and remove item from cart on inventory page', async ({ page }) => {
  await login(page, process.env.VALID_USER_NAME_ERROR, process.env.VALID_PASSWORD);
  await page.goto('/inventory.html');
  const firstAddBtn = page.locator('button[data-test^="add-to-cart"]').first();
  await firstAddBtn.click();
  await expect(firstAddBtn).toHaveText('Remove');
});

test('should open About page', async ({ page }) => {
  await login(page, process.env.VALID_USER_NAME_PROBLEM, process.env.VALID_PASSWORD);
  await page.waitForURL('/inventory.html');
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.locator(selectors.aboutLink).click();
  await page.waitForURL('**/about.html');
});

test('filter triggers error popup for user error_user', async ({ page }) => {
  await login(page, process.env.VALID_USER_NAME_ERROR, process.env.VALID_PASSWORD);
  await page.waitForURL('/inventory.html');

  const dialogPromise = page.waitForEvent('dialog').then(dialog => {
    dialog.dismiss().catch(() => { });
    return dialog.message();
  });

  await page.click('[data-test="product-sort-container"]');
  await page.locator('[data-test="product-sort-container"]').selectOption('za');

  const dialogMessage = await dialogPromise;
  expect(dialogMessage).toContain('Sorting is broken! This error has been reported to Backtrace.');

  const popup = page.locator('.popup-error, .modal, .alert');
  const popupCount = await popup.count();
  if (popupCount > 0) {
    await expect(popup).toBeVisible();
    await expect(popup).toContainText('Sorting is broken! This error has been reported to Backtrace.');

    const okButton = page.locator('button:has-text("OK")');
    if (await okButton.isVisible()) {
      await okButton.click();
    }
  }
});