import { test, expect } from '@playwright/test';
import { login } from '../utils/helpers';

const selectors = {
  addToCartBtn: '[data-test^="add-to-cart"]',
  cartLink: '[data-test="shopping-cart-link"]',
  checkoutBtn: '[data-test="checkout"]',
  firstNameInput: '[data-test="firstName"]',
  lastNameInput: '[data-test="lastName"]',
  postalCodeInput: '[data-test="postalCode"]',
  continueBtn: '[data-test="continue"]',
  finishBtn: '[data-test="finish"]',
  completeHeader: '[data-test="checkout-complete-container"] .complete-header',
  errorMsg: '[data-test="error"]',
  cancelBtn: '[data-test="cancel"]',
  pageTitle: '[data-test="title"]',
};

test.describe('Checkout Flow Tests', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click(selectors.addToCartBtn, { strict: false });
    await page.click(selectors.cartLink);
    await expect(page).toHaveURL(/.*cart.html/);
    await page.click(selectors.checkoutBtn);
  });

  test('complete checkout flow', async ({ page }) => {
    await page.fill(selectors.firstNameInput, 'John');
    await page.fill(selectors.lastNameInput, 'Doe');
    await page.fill(selectors.postalCodeInput, '12345');
    await page.click(selectors.continueBtn);
    await page.click(selectors.finishBtn);
    await expect(page.locator(selectors.completeHeader)).toHaveText('Thank you for your order!');
  });

  test('should not proceed to checkout overview with missing personal info', async ({ page }) => {
    await expect(page).toHaveURL(/.*checkout-step-one.html/);

    await page.fill(selectors.lastNameInput, 'Doe');
    await page.fill(selectors.postalCodeInput, '12345');
    await page.click(selectors.continueBtn);

    await expect(page).toHaveURL(/.*checkout-step-one.html/);

    const error = page.locator(selectors.errorMsg);
    await expect(error).toBeVisible();
    await expect(error).toHaveText('Error: First Name is required');
  });

  test('validate cancel button on checkout step one navigates back to cart', async ({ page }) => {
    await expect(page).toHaveURL(/.*checkout-step-one.html/);

    await page.click(selectors.cancelBtn);

    await expect(page).toHaveURL(/.*cart.html/);
    await expect(page.locator(selectors.pageTitle)).toHaveText('Your Cart');
  });

  test('should NOT allow proceeding without filling any checkout fields', async ({ page }) => {
    await page.click(selectors.continueBtn);

    await expect(page).toHaveURL(/.*checkout-step-one.html/);

    const error = page.locator(selectors.errorMsg);
    await expect(error).toBeVisible();
    await expect(error).toHaveText('Error: First Name is required');
  });

});
test('cancel on checkout step one keeps item in cart', async ({ page }) => {
  await login(page);
  await page.click(selectors.addToCartBtn, { strict: false });
  await page.click(selectors.cartLink);
  await expect(page).toHaveURL(/.*cart.html/);

  const firstRemoveBtn = page.locator('button[data-test^="remove"]').first();
  await expect(firstRemoveBtn).toBeVisible();

  await page.click('[data-test="checkout"]');
  await expect(page).toHaveURL(/checkout-step-one.html/);

  await page.click('[data-test="cancel"]');
  await expect(page).toHaveURL(/cart.html/);

  await expect(firstRemoveBtn).toBeVisible();
});

const testUsers = [
  { username: process.env.VALID_USER_NAME_PROBLEM, label: 'problem user' },
  { username: process.env.VALID_USER_NAME_ERROR, label: 'error user' }
];

for (const { username, label } of testUsers) {
  test.describe(`Checkout field functionality for ${label}`, () => {
    test.beforeEach(async ({ page }) => {
      await login(page, username, process.env.VALID_PASSWORD);
      await page.click(selectors.addToCartBtn, { strict: false });
      await page.click(selectors.cartLink);
      await expect(page).toHaveURL(/.*cart.html/);
      await page.click(selectors.checkoutBtn);
      await expect(page).toHaveURL(/.*checkout-step-one.html/);
    });

    test(`should allow filling all fields and proceed for ${label}`, async ({ page }) => {
      await page.fill(selectors.firstNameInput, 'Test');
      await page.fill(selectors.lastNameInput, 'User');
      await page.fill(selectors.postalCodeInput, '99999');
      await page.click(selectors.continueBtn);

      await expect(page).toHaveURL(/.*checkout-step-two.html/);
    });

    test(`should show error when First Name is missing for ${label}`, async ({ page }) => {
      await page.fill(selectors.lastNameInput, 'User');
      await page.fill(selectors.postalCodeInput, '99999');
      await page.click(selectors.continueBtn);

      const error = page.locator(selectors.errorMsg);
      await expect(error).toBeVisible();
      await expect(error).toHaveText('Error: First Name is required');
    });
  });
}
