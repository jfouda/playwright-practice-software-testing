import { test, expect } from '@playwright/test';

test.describe('Compte client', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/login');
  });

  test('connecte un utilisateur valide', async ({ page }) => {
    await page.locator('[data-test="email"]').fill('customer2@practicesoftwaretesting.com');
    await page.locator('[data-test="password"]').fill('welcome01');
    await page.locator('[data-test="login-submit"]').click();

    await expect(page).toHaveURL(/account/);
    console.log('URL après connexion :', page.url());
    console.log((await page.locator('body').innerText()).slice(0, 600));
    await expect(page.locator('[data-test="page-title"]')).toBeVisible();
    await expect(page.locator('[data-test="nav-profile"]')).toBeVisible();
  });

  test('refuse un mauvais mot de passe', async ({ page }) => {
    await page.locator('[data-test="email"]').fill('customer3@practicesoftwaretesting.com');
    await page.locator('[data-test="password"]').fill('mauvais');
    await page.locator('[data-test="login-submit"]').click();

    await expect(page.locator('[data-test="login-error"]')).toBeVisible();
    await expect(page).not.toHaveURL(/account/);
  });

  test('refuse un email inconnu', async ({ page }) => {
    await page.locator('[data-test="email"]').fill('inconnu@practicesoftwaretesting.com');
    await page.locator('[data-test="password"]').fill('welcome01');
    await page.locator('[data-test="login-submit"]').click();

    await expect(page.locator('[data-test="login-error"]')).toBeVisible();
    await expect(page).not.toHaveURL(/account/);
  });

});
