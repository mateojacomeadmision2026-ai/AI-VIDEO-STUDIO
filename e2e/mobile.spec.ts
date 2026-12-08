import { test, expect } from './fixtures';

test('en móvil hay barra de navegación inferior y menú «Más»', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: /inferior|móvil|principal/i }).last();
  await expect(nav).toBeVisible();
  await page.getByRole('button', { name: 'Más' }).click();
  await page.getByRole('link', { name: 'Civilizaciones' }).last().click();
  await expect(page.locator('h1').first()).toHaveText(/Civilizaciones/);
});

test('en móvil el atlas y la máquina del tiempo son utilizables', async ({ page }) => {
  await page.goto('/atlas');
  await expect(page.getByTestId('atlas-map')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Avanzar un siglo' }).click();
  await expect(page.getByTestId('year-display')).toHaveText('217 d. C.');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('en móvil la portada no se desborda horizontalmente', async ({ page }) => {
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
