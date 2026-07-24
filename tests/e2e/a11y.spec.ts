import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * Auditoria automatica de accesibilidad (axe-core) sobre las pantallas
 * publicas, en escritorio y en movil.
 *
 * Solo fallan las violaciones series ('serious' y 'critical'): las de nivel
 * menor se imprimen para poder revisarlas sin bloquear el pipeline.
 */

const PAGES = ['/', '/login', '/registro', '/recuperar'];

async function auditPage(page: Page, route: string) {
  await page.goto(route);

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();

  const serious = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  const minor = results.violations.filter(
    (violation) => violation.impact !== 'serious' && violation.impact !== 'critical',
  );

  for (const violation of minor) {
    console.log(`[a11y menor] ${route}: ${violation.id} — ${violation.help}`);
  }

  expect(
    serious.map((violation) => ({
      id: violation.id,
      help: violation.help,
      nodes: violation.nodes.map((node) => node.target.join(' ')).slice(0, 3),
    })),
  ).toEqual([]);
}

test.describe('Accesibilidad de las pantallas publicas', () => {
  for (const route of PAGES) {
    test(`${route} sin violaciones series`, async ({ page }) => {
      await auditPage(page, route);
    });

    test(`${route} sin violaciones series a 360px`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await auditPage(page, route);
    });
  }
});
