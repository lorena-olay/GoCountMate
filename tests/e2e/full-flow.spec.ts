import { expect, test, type Page } from '@playwright/test';

/**
 * Flujo completo autenticado, de login a exportacion de CSV.
 *
 * Necesita un proyecto Supabase REAL (de desarrollo) con las migraciones
 * aplicadas y un usuario de prueba. Se configura con:
 *
 *   NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY  (reales)
 *   E2E_EMAIL / E2E_PASSWORD  (usuario de prueba, p. ej. el del seed)
 *
 * Sin esas variables la suite se OMITE (no se finge que pasa): el resto de
 * suites E2E no requieren credenciales y cubren lo publico.
 *
 * Los datos creados llevan un prefijo unico por ejecucion y se eliminan al
 * final desde la propia interfaz, para no ensuciar la cuenta de prueba.
 */

const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;
const hasRealSupabase =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('.supabase.co')) &&
  Boolean(email) &&
  Boolean(password);

// Identificador unico por ejecucion: evita chocar con datos previos.
const runId = `E2E-${Date.now().toString(36).toUpperCase()}`;
const productName = `Producto ${runId}`;

test.describe('Flujo completo de conteo', () => {
  test.skip(
    !hasRealSupabase,
    'Requiere NEXT_PUBLIC_SUPABASE_URL real y E2E_EMAIL / E2E_PASSWORD.',
  );

  test.describe.configure({ mode: 'serial' });

  async function login(page: Page) {
    await page.goto('/login');
    await page.getByLabel('Correo electronico').fill(email!);
    await page.getByLabel('Contrasena').fill(password!);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  }

  test('login → crear producto → contar → historial → CSV → logout', async ({ page }) => {
    await login(page);

    // --- Crear producto ---------------------------------------------------
    await page.goto('/productos/nuevo');
    await page.getByLabel(/^Nombre/).fill(productName);
    await page.getByLabel(/^Marca/).fill('MarcaE2E');
    await page.getByLabel(/^SKU/).fill(runId);
    await page.getByLabel(/^Categoria/).selectOption('Proteinas');
    await page.getByRole('button', { name: 'Crear producto' }).click();

    await expect(page).toHaveURL(/\/productos$/);
    await expect(page.getByText(productName)).toBeVisible();

    // --- Nuevo conteo: seleccionar producto -------------------------------
    await page.goto('/conteo/nuevo');
    await page.getByRole('searchbox', { name: 'Buscar producto' }).fill(runId);
    await page.getByRole('radio', { name: new RegExp(productName) }).click();
    await page.getByRole('button', { name: 'Continuar' }).click();

    // --- Subir imagen -----------------------------------------------------
    // Un PNG valido de 1x1 generado en memoria: no dependemos de fixtures.
    const pngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    await page
      .locator('input[type="file"]:not([capture])')
      .setInputFiles({
        name: 'estanteria.png',
        mimeType: 'image/png',
        buffer: Buffer.from(pngBase64, 'base64'),
      });

    await expect(page.getByAltText(/Vista previa de la foto/)).toBeVisible();

    // --- Procesar con el servicio mock ------------------------------------
    await page.getByRole('button', { name: 'Analizar foto' }).click();

    // El paso de revision muestra la estimacion y el aviso obligatorio.
    await expect(page.getByText('Cantidad estimada')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/La estimacion automatica puede contener errores/)).toBeVisible();

    // --- Correccion manual ------------------------------------------------
    const quantity = page.getByLabel('Cantidad confirmada');
    await quantity.fill('7');
    await page.getByRole('button', { name: 'Sumar una unidad' }).click();

    // --- Confirmar --------------------------------------------------------
    await page.getByRole('button', { name: /Confirmar 8 unidades/ }).click();

    await expect(page.getByText('Conteo guardado')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('8', { exact: true })).toBeVisible();

    // --- Historial --------------------------------------------------------
    await page.getByRole('link', { name: 'Ver inventario' }).click();
    await expect(page.getByText(productName)).toBeVisible();
    await expect(page.getByText('Cantidad confirmada')).toBeVisible();

    await page.goto('/inventarios');
    await page.getByRole('searchbox', { name: 'Buscar en el historial' }).fill(runId);
    await expect(page.getByText(productName).first()).toBeVisible();

    // --- Exportar CSV -----------------------------------------------------
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Exportar CSV' }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/^gocountmate-inventarios-.*\.csv$/);

    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(chunk as Buffer);
    const csv = Buffer.concat(chunks).toString('utf8');

    expect(csv).toContain('Cantidad estimada');
    expect(csv).toContain(productName);

    // --- Limpieza: borrar el conteo y el producto desde la interfaz -------
    await page.goto('/inventarios');
    await page.getByRole('searchbox', { name: 'Buscar en el historial' }).fill(runId);
    await page.getByRole('link', { name: new RegExp(productName) }).first().click();
    await page.getByRole('button', { name: 'Eliminar conteo' }).click();
    await page.getByRole('button', { name: 'Si, eliminar' }).click();
    await expect(page).toHaveURL(/\/inventarios/);

    await page.goto('/productos');
    await page.getByRole('searchbox', { name: 'Buscar producto' }).fill(runId);
    await page.getByRole('button', { name: `Eliminar ${productName}` }).click();
    await page.getByRole('button', { name: 'Si, eliminar' }).click();
    await expect(page.getByText(productName)).toHaveCount(0);

    // --- Logout -----------------------------------------------------------
    await page.goto('/ajustes');
    await page.getByRole('button', { name: 'Cerrar sesion' }).click();
    await expect(page).toHaveURL(/\/login/);

    // Con la sesion cerrada, la zona privada vuelve a estar protegida.
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('el SKU duplicado se rechaza con un mensaje claro', async ({ page }) => {
    await login(page);

    // El SKU del producto de la prueba anterior ya no existe (se limpio),
    // asi que se crea uno y se intenta duplicar dentro de este mismo test.
    const sku = `${runId}-DUP`;

    for (const attempt of [1, 2]) {
      await page.goto('/productos/nuevo');
      await page.getByLabel(/^Nombre/).fill(`Duplicado ${runId} ${attempt}`);
      await page.getByLabel(/^Marca/).fill('MarcaE2E');
      await page.getByLabel(/^SKU/).fill(sku);
      await page.getByLabel(/^Categoria/).selectOption('Proteinas');
      await page.getByRole('button', { name: 'Crear producto' }).click();

      if (attempt === 1) {
        await expect(page).toHaveURL(/\/productos$/);
      }
    }

    await expect(page.getByText(/Ya tienes un producto con ese SKU/)).toBeVisible();

    // Limpieza del producto creado en el primer intento.
    await page.goto('/productos');
    await page.getByRole('searchbox', { name: 'Buscar producto' }).fill(sku);
    await page
      .getByRole('button', { name: `Eliminar Duplicado ${runId} 1` })
      .click();
    await page.getByRole('button', { name: 'Si, eliminar' }).click();
    await expect(page.getByText(`Duplicado ${runId} 1`)).toHaveCount(0);
  });
});
