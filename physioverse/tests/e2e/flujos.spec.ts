import { expect, test } from '@playwright/test';

test('atlas: buscar y abrir la ficha del LCA, aislarla', async ({ page }) => {
  await page.goto('/atlas');
  await page.getByRole('tab', { name: 'Buscar' }).click();
  await page.getByLabel('Buscar estructura').fill('cruzado anterior');
  await page.getByRole('button', { name: /Ligamento cruzado anterior/ }).click();
  await expect(page).toHaveURL(/\/atlas\/lca/);
  await expect(page.getByRole('heading', { level: 2, name: /Ligamento cruzado anterior/ })).toBeVisible();
  await page.getByRole('button', { name: 'Aislar' }).click();
  await expect(page.getByRole('button', { name: 'Ver todo' })).toBeVisible();
  await expect(page.locator('canvas').first()).toBeVisible();
});

test('atlas: clic en el modelo 3D selecciona una estructura', async ({ page }) => {
  await page.goto('/atlas');
  const canvas = page.locator('canvas').first();
  await expect(canvas).toBeVisible();
  await page.waitForTimeout(2500);
  const box = (await canvas.boundingBox())!;
  // Muslo izquierdo del modelo (lado derecho de la imagen en vista anterior)
  const points = [[0.53, 0.62], [0.47, 0.62], [0.5, 0.35], [0.52, 0.45]];
  for (const [fx, fy] of points) {
    await page.mouse.click(box.x + box.width * fx!, box.y + box.height * fy!);
    if (/\/atlas\/.+/.test(page.url())) break;
  }
  await expect(page).toHaveURL(/\/atlas\/.+/);
});

test('recorrido rodilla → LCA → lesión → ejercicio → caso → cuestionario', async ({ page }) => {
  await page.goto('/lesiones/lesion-lca');
  await page.getByRole('button', { name: /Mecanismo/ }).first().click();
  await expect(page.getByText(/valgo/i).first()).toBeVisible();
  await page.getByRole('button', { name: /9\. Ejercicios/ }).click();
  await page.getByRole('link', { name: /Sentadilla/ }).first().click();
  await expect(page).toHaveURL(/ejercicios\/sentadilla/);
  await expect(page.getByRole('button', { name: /Pausar|Reproducir/ }).first()).toBeVisible();
  await page.goto('/casos/caso-lca');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByRole('button', { name: /Recuperar la extensión completa/ }).click();
  await expect(page.getByText('Más adecuada.')).toBeVisible();
});

test('academia: cuestionario en modo estudio guarda el progreso', async ({ page }) => {
  await page.goto('/academia/quiz?mode=estudio&n=3&subject=biomecanica');
  for (let i = 0; i < 3; i++) {
    await page.getByRole('radio').first().click();
    await expect(page.getByText(/Correcto|Respuesta razonada/).first()).toBeVisible();
    const fin = page.getByRole('button', { name: 'Terminar' });
    if (await fin.isVisible()) await fin.click(); else await page.getByRole('button', { name: 'Siguiente' }).click();
  }
  await expect(page.getByRole('heading', { name: /de 3 correctas/ })).toBeVisible();
  await page.goto('/progreso');
  await expect(page.getByText('Cuestionarios').first()).toBeVisible();
  await expect(page.locator('body')).toContainText('biomecanica');
});

test('biomecánica: el simulador de fuerzas responde a la carga', async ({ page }) => {
  await page.goto('/biomecanica?tab=fuerzas');
  const res = page.getByText(/veces el peso de la carga/);
  const before = await page.locator('dd b.text-accent').first().innerText();
  await page.getByLabel('Carga en la mano').fill('10');
  await expect(res).toBeVisible();
  const after = await page.locator('dd b.text-accent').first().innerText();
  expect(after).not.toEqual(before);
});

test('ejercicios: crear y guardar una sesión educativa', async ({ page }) => {
  await page.goto('/ejercicios?tab=sesiones');
  await page.getByRole('button', { name: 'Nueva sesión' }).click();
  await page.getByLabel('Título').fill('Sesión de prueba E2E');
  await page.getByRole('button', { name: 'Añadir', exact: true }).click();
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Sesión de prueba E2E')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Sesión de prueba E2E')).toBeVisible();
});

test('ajustes: el tema oscuro/claro persiste', async ({ page }) => {
  await page.goto('/ajustes');
  await page.getByRole('radio', { name: 'Claro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('radio', { name: 'Oscuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('tutor local responde con datos de la ficha', async ({ page }) => {
  await page.goto('/tutor');
  await page.getByLabel('Pregunta para el tutor').fill('¿Qué nervio inerva el tibial anterior?');
  await page.getByRole('button', { name: 'Preguntar' }).click();
  await expect(page.getByText(/fibular profundo/i).first()).toBeVisible();
});
