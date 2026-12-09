import { test, expect } from '@playwright/test';

test.describe('Panier', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="search-query"]').fill('hammer');
    await page.locator('[data-test="search-query"]').press('Enter');
    await page.getByRole('link', { name: /Claw Hammer/i }).first().click();
    await page.locator('[data-test="add-to-cart"]').click();
    await page.locator('[data-test="nav-cart"]').click();
  });

  test('affiche le produit ajouté avec la bonne quantité', async ({ page }) => {
    await expect(page.getByRole('cell', { name: /Claw Hammer/i }).first()).toBeVisible();
    await expect(page.locator('[data-test="product-quantity"]')).toHaveValue('1');
  });

  test('affiche un total en dollars', async ({ page }) => {
    await expect(page.locator('[data-test="cart-total"]')).toBeVisible();
    await expect(page.locator('[data-test="cart-total"]')).toContainText('$');
  });

  test('permet de passer à l\'étape suivante de la commande', async ({ page }) => {
    await page.locator('[data-test="proceed-1"]').click();

    await expect(page).toHaveURL(/checkout/);
  });

});