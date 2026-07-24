import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

/**
 * Permite reutilizar un Chromium ya instalado en el sistema, util en entornos
 * de CI o contenedores donde no se pueden descargar navegadores.
 * Si no se define, Playwright usa el que instala `npx playwright install`.
 */
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const launchOptions = executablePath ? { launchOptions: { executablePath } } : {};

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? 'list' : 'html',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'], ...launchOptions },
    },
    {
      name: 'desktop-chrome',
      use: { ...devices['Desktop Chrome'], ...launchOptions },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      // Los tests incluidos no necesitan un Supabase real: sin cookie de sesion
      // el middleware ya redirige sin salir a la red. Estos valores de relleno
      // solo evitan que la aplicacion falle por falta de configuracion, y no
      // pisan las credenciales reales si existen.
      NEXT_PUBLIC_SUPABASE_URL:
        process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://e2e.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY:
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'e2e-anon-key',
    },
  },
});
