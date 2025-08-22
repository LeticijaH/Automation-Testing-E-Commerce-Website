import { test, expect } from '@playwright/test';
import { login } from '../utils/helpers';

const selectors = {
  errorMsg: '[data-test="error"]',
  burgerMenuBtn: () => '[data-test="burger-menu-btn"]',
  logoutLink: '[data-test="logout-sidebar-link"]',
};

test.describe('Authentication', () => {
  test('should login successfully with valid credentials', async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/inventory/);
  });

  test('should show error with invalid credentials', async ({ page }) => {
    await login(page, process.env.INVALID_USER_NAME!, process.env.INVALID_PASSWORD!);
    const error = page.locator(selectors.errorMsg);
    await expect(error).toBeVisible();
    await expect(error).toContainText('do not match any user in this service');
  });

  test('should show error for empty credentials', async ({ page }) => {
    await login(page, '', '');
    const error = page.locator(selectors.errorMsg);
    await expect(error).toBeVisible();
    await expect(error).toContainText('required');
  });

  test('should show error for locked out user', async ({ page }) => {
    await login(page, process.env.VALID_USER_NAME_LOCKED!, process.env.VALID_PASSWORD!);
    const error = page.locator(selectors.errorMsg);
    await expect(error).toBeVisible();
    await expect(error).toContainText('user has been locked out');
  });

  test('should logout successfully from burger menu', async ({ page }) => {
    await login(page);
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.locator(selectors.logoutLink).click();
    await expect(page).toHaveURL('/');
  });
});