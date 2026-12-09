import { test, expect } from '@playwright/test';

const API = 'https://api.practicesoftwaretesting.com';

test.describe('API Toolshop', () => {

  test('GET /products renvoie une liste de produits', async ({ request }) => {
    const response = await request.get(`${API}/products`, { params: { page: 1 } });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.total).toBeGreaterThan(0);
    expect(Array.isArray(body.data)).toBe(true);
  });

  test('POST /users/login avec des identifiants valides renvoie un token', async ({ request }) => {
    const response = await request.post(`${API}/users/login`, {
      data: { email: 'customer2@practicesoftwaretesting.com', password: 'welcome01' },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.access_token).toBeTruthy();   // à confirmer : nom du champ
  });

  test('POST /users/login avec un email inconnu est refusé', async ({ request }) => {
    const response = await request.post(`${API}/users/login`, {
      data: { email: 'inconnu@practicesoftwaretesting.com', password: 'welcome01' },
    });

    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.access_token).toBeUndefined();
  });

  test('un token valide donne accès au profil', async ({ request }) => {
    const login = await request.post(`${API}/users/login`, {
      data: { email: 'customer2@practicesoftwaretesting.com', password: 'welcome01' },
    });
    const { access_token } = await login.json();

    const profil = await request.get(`${API}/users/me`, {   // à confirmer : adresse
      headers: { Authorization: `Bearer ${access_token}` },
    });

    expect(profil.status()).toBe(200);
    const body = await profil.json();
    expect(body.email).toBe('customer2@practicesoftwaretesting.com');
  });

  test('le profil est refusé sans token', async ({ request }) => {
    const profil = await request.get(`${API}/users/me`);

    expect(profil.status()).toBe(401);
  });

});