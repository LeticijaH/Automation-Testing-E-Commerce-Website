export async function login(page, username = process.env.VALID_USER_NAME_STANDARD, password = process.env.VALID_PASSWORD) {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill(username!);
  await page.locator('[data-test="password"]').fill(password!);
  await page.locator('[data-test="login-button"]').click();
}