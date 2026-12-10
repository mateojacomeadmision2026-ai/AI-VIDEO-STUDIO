import { expect, test } from '@playwright/test';

const ROUTES = [
  ['/', /PHYSIOVERSE/],
  ['/atlas', /Capas/],
  ['/especialidades', /Especialidades de fisioterapia/],
  ['/especialidades/respiratoria', /Fundamentos fisiológicos/],
  ['/rehab', /Centro de rehabilitación/],
  ['/rehab/sala-a', /Rehabilitación musculoesquelética/],
  ['/biomecanica', /Laboratorio de biomecánica/],
  ['/lesiones', /Simulador de lesiones/],
  ['/lesiones/lesion-lca', /Ligamento cruzado anterior|LCA/],
  ['/evaluacion', /Evaluación funcional/],
  ['/ejercicios', /Biblioteca de ejercicios/],
  ['/ejercicios/sentadilla', /Sentadilla/],
  ['/academia', /Academia de fisioterapia/],
  ['/casos', /Casos clínicos ficticios/],
  ['/evidencia', /Biblioteca científica/],
  ['/tutor', /Tutor local/],
  ['/progreso', /Mi progreso/],
  ['/ajustes', /Ajustes/],
] as const;

test('todas las secciones cargan sin errores de página', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [path, re] of ROUTES) {
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeAttached({ timeout: 20_000 });
    await expect(page.locator('body')).toContainText(re);
  }
  expect(errors).toEqual([]);
});

test('búsqueda universal lleva a una ficha', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Buscar músculos|Búsqueda universal/ }).click();
  await page.getByLabel('Texto de búsqueda').fill('deltoides');
  await expect(page.getByRole('option', { name: /Deltoides/ }).first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/atlas\/deltoides/);
  await expect(page.getByText('Nervio axilar').first()).toBeVisible();
  void isMobile;
});

test('ruta desconocida muestra 404', async ({ page }) => {
  await page.goto('/no-existe');
  await expect(page.getByText('Página no encontrada')).toBeVisible();
});
