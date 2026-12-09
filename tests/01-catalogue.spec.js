import { test, expect } from '@playwright/test';

test.describe('Catalogue', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('la recherche affiche des produits correspondants', async ({ page }) => {
    await page.locator('[data-test="search-query"]').fill('hammer');
    await page.locator('[data-test="search-query"]').press('Enter');

    await expect(page.getByRole('link', { name: /hammer/i }).first()).toBeVisible();
  });

  test('ouvre la fiche d\'un produit', async ({ page }) => {
    await page.locator('[data-test="search-query"]').fill('hammer');
    await page.locator('[data-test="search-query"]').press('Enter');
    await page.getByRole('link', { name: /Claw Hammer/i }).first().click();

    await expect(page.locator('[data-test="add-to-cart"]')).toBeVisible();
  });

  test('ajoute un produit au panier et accède au panier', async ({ page }) => {
    await page.locator('[data-test="search-query"]').fill('hammer');
    await page.locator('[data-test="search-query"]').press('Enter');
    await page.getByRole('link', { name: /Claw Hammer/i }).first().click();
    await page.locator('[data-test="add-to-cart"]').click();
    await page.locator('[data-test="nav-cart"]').click();

    await expect(page.locator('[data-test="proceed-1"]')).toBeVisible();
  });

});