import { expect, test } from '@playwright/test';

const ROUTES: [string, RegExp][] = [
  ['/', /.+/],
  ['/atlas', /Abdomen/],
  ['/quirofano', /Sala de operaciones/],
  ['/suturas', /Aproximación de bordes/],
  ['/instrumental', /Portaagujas/],
  ['/desafios', /Razonamiento y seguridad/],
  ['/biblioteca', /Fundamentos/],
  ['/progreso', /Tu recorrido/],
  ['/configuracion', /Preferencias/],
];

for (const [path, heading] of ROUTES) {
  test(`la ruta ${path} carga sin errores`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading }).first()).toBeVisible({ timeout: 20_000 });
    expect(errors).toEqual([]);
  });
}

test('ruta desconocida muestra página 404', async ({ page }) => {
  await page.goto('/no-existe');
  await expect(page.getByText(/Esta sección no existe/).first()).toBeVisible();
});
