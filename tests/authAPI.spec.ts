import { test, expect } from '@playwright/test';
import { login } from '../utils/helpers';

const selectors = {
  title: '[data-test="title"]',
  errorMessage: '[data-test="error"]',
  logoutLink: '[data-test="logout-sidebar-link"]',
  loginButton: '[data-test="login-button"]',
};

test.describe('Login & Logout tests', () => {

  test('should simulate login successfully', async ({ page }) => {
    await page.route('**/*', route => route.continue());

    await login(page);

    await expect(page).toHaveURL(/inventory/);
    await expect(page.locator(selectors.title)).toHaveText('Products');
  });

  test('should show error on login failure (401)', async ({ page }) => {
    await page.route('**/v1/login', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid username or password' }),
      });
    });

    await login(page, process.env.INVALID_USER_NAME, process.env.INVALID_PASSWORD);

    await expect(page.locator(selectors.errorMessage)).toHaveText(/Username and password do not match/i);
  });

  test('should show error message for locked_out_user login', async ({ page }) => {
    await login(page, process.env.VALID_USER_NAME_LOCKED, process.env.VALID_PASSWORD);

    await expect(page.locator(selectors.errorMessage)).toHaveText(/locked out/i);
  });

  test('should handle slow login response', async ({ page }) => {
    await page.route('**/v1/login', async route => {
      await new Promise(resolve => setTimeout(resolve, 3000));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user: { name: 'Slow User' } }),
      });
    });

    await login(page);
    await expect(page).toHaveURL(/inventory/);
  });

  test('should simulate logout with mocked /logout API', async ({ page }) => {
    await page.route('**/logout', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Logout successful' }),
      });
    });

    await login(page);
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.locator(selectors.logoutLink).click();

    await expect(page).toHaveURL('/');
    await expect(page.locator(selectors.loginButton)).toBeVisible();
  });

  test('should mock login request using route interception', async ({ page }) => {
    await page.route('**/v1/login', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ token: 'fake-token', user: { name: 'FakeUser' } }),
      });
    });

    await login(page);

    await page.waitForURL('**/inventory.html');
    await expect(page).toHaveURL(/inventory/);
  });

});