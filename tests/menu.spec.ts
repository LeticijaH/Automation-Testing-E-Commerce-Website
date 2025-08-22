import { test, expect } from '@playwright/test';
import { login } from '../utils/helpers';

const selectors = {
  burgerMenuBtn: (page) => page.getByRole('button', { name: 'Open Menu' }),
  logoutLink: '[data-test="logout-sidebar-link"]',
  resetAppStateLink: '[data-test="reset-sidebar-link"]',
  inventoryLink: '[data-test="inventory-sidebar-link"]',
  aboutLink: '[data-test="about-sidebar-link"]',
  shoppingCartBadge: '[data-test="shopping-cart-badge"]',
  shoppingCartLink: '[data-test="shopping-cart-link"]',
  addToCartBtn: '[data-test^="add-to-cart"]',
  inventoryItems: '[data-test="inventory-item"]',
  loginButton: '[data-test="login-button"]',
  productSortDropdown: '[data-test="product-sort-container"]',
};

test.describe('Burger Menu Tests', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/inventory.html');
  });

  test('should logout successfully from burger menu', async ({ page }) => {
    await selectors.burgerMenuBtn(page).click();
    await expect(page.locator(selectors.logoutLink)).toBeVisible();
    await page.locator(selectors.logoutLink).click();

    await expect(page).toHaveURL('/');
    await expect(page.locator(selectors.loginButton)).toBeVisible();
  });

  test('should navigate to All Items (inventory page)', async ({ page }) => {
    await page.locator(selectors.addToCartBtn).first().click();
    await page.locator(selectors.shoppingCartLink).click();
    await expect(page).toHaveURL(/cart/);

    await selectors.burgerMenuBtn(page).click();
    await page.locator(selectors.inventoryLink).click();

    await expect(page).toHaveURL(/inventory/);
    const itemCount = await page.locator(selectors.inventoryItems).count();
    expect(itemCount).toBeGreaterThan(0);
  });

  test('should reset app state (clears cart)', async ({ page }) => {
    await page.locator(selectors.addToCartBtn).first().click();
    await expect(page.locator(selectors.shoppingCartBadge)).toHaveText('1');

    await selectors.burgerMenuBtn(page).click();
    await page.locator(selectors.resetAppStateLink).click();

    await expect(page.locator(selectors.shoppingCartBadge)).toHaveCount(0);
  });

  test('should not show logout link if burger menu is closed', async ({ page }) => {
    await expect(page.locator(selectors.logoutLink)).toBeHidden();
  });

  test('should remain on same page after Escape', async ({ page }) => {
    await selectors.burgerMenuBtn(page).click();
    await page.keyboard.press('Escape');

    await expect(page).not.toHaveURL('/');
  });

  test('should open About page after login', async ({ page }) => {
    await login(page, process.env.VALID_USER_NAME_PROBLEM, process.env.VALID_PASSWORD);
    await page.waitForURL('/inventory.html');

    await selectors.burgerMenuBtn(page).click();
    await page.locator(selectors.aboutLink).click();

    await page.waitForURL('**/about.html');

  });
});

test.describe('Reset App State - Filter and Item Button State', () => {

  const productId = 'sauce-labs-backpack';

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/inventory.html');
  });

  test('should reset filters after clicking reset app state', async ({ page }) => {
    await page.locator(selectors.productSortDropdown).selectOption('lohi');
    await expect(page.locator(selectors.productSortDropdown)).toHaveValue('lohi');

    await selectors.burgerMenuBtn(page).click();
    await page.locator(selectors.resetAppStateLink).click();

    await expect(page.locator(selectors.productSortDropdown)).toHaveValue('az');
  });

  test('should reset add to cart button state after clicking reset app state', async ({ page }) => {
    const addToCart = page.locator(`[data-test="add-to-cart-${productId}"]`);
    const removeBtn = page.locator(`[data-test="remove-${productId}"]`);

    await addToCart.click();
    await expect(removeBtn).toBeVisible();

    await selectors.burgerMenuBtn(page).click();
    await page.locator(selectors.resetAppStateLink).click();

    await expect(addToCart).toBeVisible();
  });
});
