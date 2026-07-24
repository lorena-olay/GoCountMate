import { expect, test } from '@playwright/test';

const PRIVATE_ROUTES = [
  '/dashboard',
  '/productos',
  '/productos/nuevo',
  '/conteo/nuevo',
  '/inventarios',
  '/ajustes',
];

test.describe('Proteccion de rutas privadas', () => {
  for (const route of PRIVATE_ROUTES) {
    test(`${route} redirige al login sin sesion`, async ({ page }) => {
      await page.goto(route);

      await expect(page).toHaveURL(/\/login/);
      await expect(page.getByRole('heading', { name: 'Inicia sesion' })).toBeVisible();
    });
  }

  test('conserva el destino para volver a el tras iniciar sesion', async ({ page }) => {
    await page.goto('/inventarios');

    // El middleware guarda la ruta original en el parametro next.
    await expect(page).toHaveURL(/next=%2Finventarios/);
  });

  test('las rutas publicas siguen siendo accesibles', async ({ page }) => {
    for (const route of ['/', '/login', '/registro', '/recuperar']) {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
    }
  });

  test('la API de deteccion rechaza peticiones sin sesion', async ({ request }) => {
    const response = await request.post('/api/detect', {
      data: { imageUrl: 'user-1/foto.jpg' },
    });

    expect(response.status()).toBe(401);
    expect(await response.json()).toMatchObject({ error: expect.stringContaining('sesion') });
  });
});
