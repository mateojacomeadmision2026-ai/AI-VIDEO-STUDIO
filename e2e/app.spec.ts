import { test, expect } from './fixtures';

const ROUTES: [string, RegExp][] = [
  ['/', /TIMEATLAS/],
  ['/atlas', /Atlas interactivo temporal/],
  ['/globo', /Globo terráqueo 3D/],
  ['/cronologia', /Cronología/],
  ['/comparar', /El mundo en paralelo/],
  ['/civilizaciones', /Civilizaciones/],
  ['/civilizaciones/inca', /Inca/],
  ['/personajes', /Personajes/],
  ['/personajes/ibn-battuta', /Ibn Battuta/],
  ['/acontecimientos', /Acontecimientos/],
  ['/acontecimientos/batalla-pichincha', /Pichincha/],
  ['/lugares', /Lugares/],
  ['/lugares/quito', /Quito/],
  ['/america-latina', /Ecuador/],
  ['/aprender', /Pon a prueba/],
  ['/biblioteca', /Mi biblioteca/],
  ['/fuentes', /Fuentes/],
  ['/ajustes', /Ajustes/],
  ['/ruta-inexistente', /no encontrada/],
];

test.describe('rutas', () => {
  for (const [path, title] of ROUTES) {
    test(`${path} se carga`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1').first()).toHaveText(title);
    });
  }
});

test('la portada muestra el año y un titular histórico', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('year-display').first()).toHaveText('117 d. C.');
  await expect(page.getByTestId('home-headline')).toContainText('Trajano');
});

test('el atlas carga el mapa y cambia de época al escribir un año a. C.', async ({ page }) => {
  await page.goto('/atlas');
  await expect(page.getByTestId('atlas-map')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await page.getByRole('button', { name: /Año seleccionado/ }).click();
  await page.locator('#year-input').fill('2500 a. C.');
  await page.locator('#year-input').press('Enter');
  await expect(page.getByTestId('year-display')).toHaveText('2500 a. C.');
  await page.getByRole('tab', { name: /Sociedades/ }).click();
  await expect(page.getByRole('complementary', { name: 'Panel del atlas' })).toContainText('Egipto');
});

test('el atlas abre una selección desde la URL', async ({ page }) => {
  await page.goto('/atlas?sel=event:llegada-colon');
  await expect(page.getByTestId('selection-card')).toContainText('1492');
  await expect(page.getByTestId('year-display')).toHaveText('1492 d. C.');
});

test('la máquina del tiempo no tiene año cero', async ({ page }) => {
  await page.goto('/atlas');
  await page.getByRole('button', { name: /Año seleccionado/ }).click();
  await page.locator('#year-input').fill('1 a. C.');
  await page.locator('#year-input').press('Enter');
  await expect(page.getByTestId('year-display')).toHaveText('1 a. C.');
  await page.getByRole('button', { name: 'Avanzar un año' }).click();
  await expect(page.getByTestId('year-display')).toHaveText('1 d. C.');
});

test('las fechas antes de Cristo se muestran con la era', async ({ page }) => {
  await page.goto('/acontecimientos/codigo-hammurabi');
  await expect(page.locator('main')).toContainText('a. C.');
});

test('comparar dos civilizaciones calcula la coexistencia', async ({ page }) => {
  await page.goto('/comparar?modo=civilizaciones&a=roma&b=han');
  await expect(page.getByTestId('coexistence')).toContainText('coexistieron');
});

test('comparar regiones muestra dos paneles sincronizados', async ({ page }) => {
  await page.goto('/comparar?modo=regiones');
  await expect(page.getByTestId('region-panel')).toHaveCount(2);
});

test('los filtros de acontecimientos reducen los resultados', async ({ page }) => {
  await page.goto('/acontecimientos');
  const count = page.getByTestId('events-count');
  const total = parseInt((await count.textContent()) ?? '0', 10);
  expect(total).toBeGreaterThanOrEqual(40);
  await page.getByLabel('Buscar acontecimientos').fill('pichincha');
  await expect(count).toHaveText(/^1 acontecimientos/);
  await page.getByLabel('Buscar acontecimientos').fill('');
  await page.getByLabel('Hasta el año').fill('1 a. C.');
  const bc = parseInt((await count.textContent()) ?? '0', 10);
  expect(bc).toBeGreaterThan(0);
  expect(bc).toBeLessThan(total);
});

test('un cuestionario puntúa y guarda el progreso tras recargar', async ({ page }) => {
  await page.goto('/aprender');
  await page.getByRole('button', { name: '5', exact: true }).click();
  await page.getByTestId('quiz-start').click();
  for (let i = 0; i < 5; i++) {
    const q = page.getByTestId('question');
    await expect(q).toBeVisible();
    // Responde con la primera interacción posible según el tipo de pregunta.
    const select = q.locator('select');
    if (await select.count()) {
      for (const s of await select.all()) await s.selectOption({ index: 1 });
    } else if (await q.locator('svg [role="button"], svg button, svg circle[tabindex]').count()) {
      await q.locator('svg [role="button"], svg circle[tabindex]').first().click();
    } else if (await q.getByRole('button', { name: /^Subir/ }).count()) {
      // pregunta de ordenación: se comprueba tal cual
    } else {
      await q.locator('button[aria-pressed]').first().click();
    }
    await q.getByRole('button', { name: 'Comprobar' }).click();
    await expect(page.getByTestId('feedback')).toBeVisible();
    await q.getByRole('button', { name: /Siguiente|Ver resultados/ }).click();
  }
  await expect(page.getByTestId('quiz-result')).toContainText('%');
  await page.reload();
  await expect(page.getByTestId('learn-stats')).toContainText('sesiones');
});

test('los favoritos se guardan en IndexedDB y sobreviven a la recarga', async ({ page }) => {
  await page.goto('/civilizaciones/valdivia');
  await page.getByRole('button', { name: /^Guardar/ }).first().click();
  await expect(page.getByRole('button', { name: /Guardado/ }).first()).toBeVisible();
  await page.waitForTimeout(300);
  await page.goto('/biblioteca');
  await page.reload();
  await expect(page.getByTestId('favorites-list')).toContainText('Valdivia');
});

test('la búsqueda universal encuentra entidades y salta a un año', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('home-headline')).toBeVisible();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Buscar en TimeAtlas' });
  await dialog.getByRole('combobox').fill('atahualpa');
  await expect(dialog).toContainText('Atahualpa');
  await dialog.getByRole('combobox').fill('1532');
  await dialog.getByRole('combobox').press('Enter');
  await expect(page).toHaveURL(/\/atlas/);
  await expect(page.getByTestId('year-display')).toHaveText('1532 d. C.');
});

test('PWA: manifiesto válido y service worker registrado', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBeTruthy();
  const res = await request.get(href!);
  const manifest = await res.json();
  expect(manifest.name).toContain('TimeAtlas');
  expect(manifest.lang).toBe('es');
  expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
  const registered = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return !!reg.active;
  });
  expect(registered).toBe(true);
});

test('el globo 3D se monta con lienzo WebGL', async ({ page }) => {
  await page.goto('/globo');
  await expect(page.getByTestId('globe').locator('canvas')).toBeVisible({ timeout: 20_000 });
});

test('sin conexión: tras la primera visita la app sigue funcionando', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // Espera a que el service worker controle la página (precaché completada).
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.goto('/acontecimientos/batalla-pichincha');
  await expect(page.locator('h1').first()).toHaveText(/Pichincha/);
  await page.goto('/atlas');
  await expect(page.getByTestId('atlas-map')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await context.setOffline(false);
});
