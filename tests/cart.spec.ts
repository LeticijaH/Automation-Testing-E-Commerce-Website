import { test, expect } from '@playwright/test';
import { login } from '../utils/helpers';

const selectors = {
  addToCartBtn: '[data-test^="add-to-cart"]',
  removeBtn: 'text=Remove',
  cartLink: '[data-test="shopping-cart-link"]',
  cartItem: '.cart_item',
  cartTitle: '.title',
  continueShoppingBtn: '[data-test="continue-shopping"]',
  checkoutBtn: '[data-test="checkout"]',
};

test.describe('Cart Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('should add product to cart', async ({ page }) => {
    await page.locator(selectors.addToCartBtn).first().click();
    await page.locator(selectors.cartLink).click();
    await expect(page.locator(selectors.cartItem)).toHaveCount(1);
  });

  test('should remove product from cart', async ({ page }) => {
    await page.locator(selectors.addToCartBtn).first().click();
    await page.locator(selectors.cartLink).click();
    await page.locator(selectors.removeBtn).first().click();
    await expect(page.locator(selectors.cartItem)).toHaveCount(0);
  });

  test('should navigate back to products page when clicking Continue Shopping', async ({ page }) => {
    await page.locator(selectors.cartLink).click();
    await expect(page).toHaveURL(/.*cart.html/);
    await expect(page.locator(selectors.cartTitle)).toHaveText('Your Cart');

    await page.locator(selectors.continueShoppingBtn).click();
    await expect(page).toHaveURL(/.*inventory.html/);
    await expect(page.locator(selectors.cartTitle)).toHaveText('Products');
  });

  test('should go to checkout page from cart', async ({ page }) => {
    await page.locator(selectors.addToCartBtn).first().click();
    await page.locator(selectors.cartLink).click();
    await page.locator(selectors.checkoutBtn).click();
    await expect(page).toHaveURL(/.*checkout-step-one.html/);
  });

  test('should not show Remove button when cart is empty', async ({ page }) => {
    await page.locator(selectors.cartLink).click();
    await expect(page.locator(selectors.removeBtn)).toHaveCount(0);
  });

  test('should not allow checkout with empty cart', async ({ page }) => {
    await page.locator(selectors.cartLink).click();
    await expect(page.locator(selectors.checkoutBtn)).toBeDisabled();
  });
});

test('should redirect unauthenticated user from cart page', async ({ page }) => {
  await page.goto('/cart.html');
  await expect(page).toHaveURL('/');
});