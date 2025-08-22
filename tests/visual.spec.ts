import { test, expect } from '@playwright/test';
import { login } from '../utils/helpers';

test.describe('Visual regression between users', () => {
  test('standard_user and visual_user inventory page looks the same', async ({ page }) => {
    
    await login(page);
    await page.waitForURL('/inventory.html');
    
    await page.waitForSelector('.title', { state: 'visible' });
    
    await expect(page).toHaveScreenshot('inventory-standard_user.png', { fullPage: true });

    await page.goto('/logout'); 

    await login(page, process.env.VALID_USER_NAME_VISUAL, process.env.VALID_PASSWORD);
    await page.waitForURL('/inventory.html');
    await page.waitForSelector('.title', { state: 'visible' });

    await expect(page).toHaveScreenshot('inventory-standard_user.png', { fullPage: true });
  });

});