import { expect, test } from '@playwright/test';

test.describe('Landing page', () => {
  test('muestra la propuesta de valor y el acceso a la aplicacion', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Cuenta tu inventario en minutos, no en horas.' }),
    ).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Lo que gana tu tienda' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Como funciona' })).toBeVisible();

    // Los cuatro beneficios anunciados.
    await expect(page.getByRole('heading', { name: 'Conteos mas rapidos' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Menos errores' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Historial centralizado' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Exportacion sencilla' })).toBeVisible();
  });

  test('el boton principal lleva al registro', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: 'Probar GoCountMate' }).first().click();

    await expect(page).toHaveURL(/\/registro$/);
    await expect(page.getByRole('heading', { name: 'Crea tu cuenta' })).toBeVisible();
  });

  test('se puede navegar hasta el inicio de sesion', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: 'Iniciar sesion' }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByLabel('Correo electronico')).toBeVisible();
    await expect(page.getByLabel('Contrasena')).toBeVisible();
  });

  // 360 px es el ancho de un movil pequeno pero todavia habitual en tienda.
  for (const route of ['/', '/login', '/registro', '/recuperar']) {
    test(`${route} no genera desplazamiento horizontal en movil`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(route);

      const overflows = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      );

      expect(overflows).toBe(false);
    });
  }
});
