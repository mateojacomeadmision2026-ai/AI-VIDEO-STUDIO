import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const isMobile = (p: Page) => (p.viewportSize()?.width ?? 1000) < 900;
async function go(page: Page, hash: string) {
  await page.goto(`./#${hash}`);
  await expect(page.locator('#page-title')).toBeVisible();
}
async function nav(page: Page, label: string) {
  if (isMobile(page)) {
    const tabs: Record<string, string> = { Atlas: 'Atlas', Laboratorios: 'Labs', Inicio: 'Inicio', Practicar: 'Aprender' };
    if (tabs[label]) await page.getByRole('navigation', { name: 'Pestañas' }).getByRole('link', { name: tabs[label] }).click();
    else { await page.getByRole('navigation', { name: 'Pestañas' }).getByRole('link', { name: 'Más' }).click(); await page.getByRole('link', { name: new RegExp(label) }).first().click(); }
  } else {
    await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: label }).click();
  }
}

test('navegación principal sin errores ni peticiones externas', async ({ page }) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost')) external.push(r.url()); });
  await go(page, '/');
  await expect(page.locator('#page-title')).toHaveText('PulmoLab');
  await nav(page, 'Atlas');
  await expect(page.locator('#page-title')).toHaveText('Atlas');
  await nav(page, 'Laboratorios');
  await expect(page.locator('#page-title')).toHaveText('Laboratorios');
  await page.getByRole('link', { name: /Espirometría didáctica/ }).click();
  await expect(page.locator('#page-title')).toHaveText('Espirometría didáctica');
  await nav(page, 'Fichas');
  await expect(page.locator('#page-title')).toHaveText('Fichas');
  await nav(page, 'Fuentes y validación');
  await expect(page.locator('#page-title')).toContainText('Fuentes');
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test('sin desplazamiento horizontal en las pantallas principales', async ({ page }) => {
  for (const h of ['/', '/atlas?vista=2d', '/fichas', '/ficha/hilio-pulmonar', '/lab/vq', '/lab/espirometria', '/quiz', '/progreso', '/acerca?tab=cobertura']) {
    await go(page, h);
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, h).toBeLessThanOrEqual(1);
  }
});

test('búsqueda global sin acentos y apertura de ficha', async ({ page }) => {
  await go(page, '/buscar');
  await page.getByLabel('Buscar en PulmoLab').fill('lingula');
  await page.getByRole('link', { name: /Língula del pulmón izquierdo/ }).first().click();
  await expect(page.locator('#page-title')).toHaveText('Língula del pulmón izquierdo');
  await expect(page.getByText('Lingula pulmonis sinistri')).toBeVisible();
  await go(page, '/buscar?q=Fissura%20horizontalis');
  await expect(page.getByRole('link', { name: /Cisura horizontal/ }).first()).toBeVisible();
});

test('selección en el atlas 2D con ratón y teclado', async ({ page }) => {
  await go(page, '/atlas?vista=2d&d=atlas-anterior');
  // clic en un punto del lóbulo medio expresado en coordenadas del viewBox (150, 270)
  const svg = page.locator('svg.diagram[data-diagram="atlas-anterior"]');
  const box = (await svg.boundingBox())!;
  await page.mouse.click(box.x + (150 / 400) * box.width, box.y + (270 / 420) * box.height);
  await expect(page).toHaveURL(/sel=lobulo-medio/);
  await expect(page.getByRole('heading', { name: 'Lóbulo medio' })).toBeVisible();
  const trachea = page.locator('svg.diagram g.region[data-id="traquea"]');
  await trachea.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/sel=traquea/);
  await page.getByRole('link', { name: 'Ver ficha completa' }).click();
  await expect(page.locator('#page-title')).toHaveText('Tráquea');
});

test('atlas 3D: carga del modelo, selección y aislamiento', async ({ page }) => {
  await go(page, '/atlas?vista=3d');
  await expect(page.locator('.viewer3d canvas')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/Detalle (bajo|alto)/)).toBeVisible({ timeout: 20_000 });
  await page.getByRole('complementary', { name: 'Estructura seleccionada' }).getByRole('button', { name: 'Lóbulo medio', exact: true }).click();
  await expect(page).toHaveURL(/sel=lobulo-medio/);
  await expect(page.locator('.notice.info strong', { hasText: 'Lóbulo medio' })).toBeVisible();
  const isolate = page.getByRole('button', { name: 'Aislar selección' });
  await expect(isolate).toBeEnabled();
  await isolate.click();
  await expect(isolate).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Coronal' }).click();
  await expect(page.getByText(/Posición del corte/)).toBeVisible();
});

test('accesibilidad: sin infracciones graves (axe) en páginas clave', async ({ page }) => {
  for (const h of ['/', '/atlas?vista=2d', '/ficha/diafragma', '/leccion/l-volumenes', '/lab/espirometria', '/lab/vq', '/lab/ventilacion', '/quiz', '/flashcards', '/progreso', '/glosario', '/tutor', '/caso/c-asma', '/acerca?tab=cobertura', '/ajustes']) {
    await go(page, h);
    await page.waitForTimeout(200);
    const r = await new AxeBuilder({ page }).exclude('.viewer3d').analyze();
    const serious = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${h}: ${v.id} (${v.nodes.length})`)).toEqual([]);
  }
});

test('objetivos táctiles de al menos 44 px en navegación', async ({ page }) => {
  await go(page, '/');
  const sel = isMobile(page) ? 'nav.tabbar a' : 'nav.sidebar a.nav-item';
  const sizes = await page.locator(sel).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
  for (const h of sizes) expect(h).toBeGreaterThanOrEqual(44);
});

test('persistencia: favoritos y notas sobreviven a la recarga', async ({ page }) => {
  await go(page, '/ficha/diafragma');
  await page.getByRole('button', { name: /Añadir «Diafragma» a favoritos/ }).click();
  await page.getByLabel('Notas sobre Diafragma').fill('Frénico: C3–C5');
  await expect(page.getByText('Guardado en este dispositivo')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /Quitar «Diafragma» de favoritos/ })).toBeVisible();
  await expect(page.getByLabel('Notas sobre Diafragma')).toHaveValue('Frénico: C3–C5');
  await go(page, '/progreso');
  await expect(page.getByRole('link', { name: /Diafragma/ }).first()).toBeVisible();
});

test('exportación e importación de progreso y notas', async ({ page }) => {
  await go(page, '/ficha/lingula');
  await page.getByLabel('Notas sobre Língula del pulmón izquierdo').fill('S4 y S5');
  await expect(page.getByText('Guardado en este dispositivo')).toBeVisible();
  await go(page, '/progreso');
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar progreso y notas' }).click();
  const file = await (await dl).path();
  const backup = JSON.parse(readFileSync(file!, 'utf8'));
  expect(backup.format).toBe('pulmolab-backup');
  expect(backup.data.notes).toContainEqual(['ficha:lingula', 'S4 y S5']);
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Borrar todos mis datos' }).click();
  await expect(page.getByText('Aún no tienes notas.')).toBeVisible();
  await page.getByTestId('import-input').setInputFiles(file!);
  await expect(page.getByText(/Importación completada/)).toBeVisible();
  await go(page, '/ficha/lingula');
  await expect(page.getByLabel('Notas sobre Língula del pulmón izquierdo')).toHaveValue('S4 y S5');
  // archivo inválido
  await go(page, '/progreso');
  await page.getByTestId('import-input').setInputFiles({ name: 'malo.json', mimeType: 'application/json', buffer: Buffer.from('{"format":"otra"}') });
  await expect(page.getByText(/No se pudo importar/)).toBeVisible();
});

test('espirometría: aviso de no diagnóstico y CV distinta de VR', async ({ page }) => {
  await go(page, '/lab/espirometria');
  await expect(page.getByTestId('spiro-disclaimer')).toContainText('no sirve para diagnosticar');
  await expect(page.getByTestId('no-medible-VR')).toBeVisible();
  await expect(page.getByTestId('no-medible-CPT')).toBeVisible();
  await expect(page.getByText(/Capacidad vital ≠ volumen residual/)).toBeVisible();
  await page.getByRole('button', { name: 'Obstructivo' }).click();
  const ratio = Number(await page.getByTestId('ratio').innerText());
  expect(ratio).toBeLessThan(0.7);
});

test('preguntas con explicación de errores y flashcards', async ({ page }) => {
  await go(page, '/leccion/l-volumenes');
  const q = page.locator('[data-question="q-cv-vr"]');
  await q.getByRole('button', { name: /Son sinónimos/ }).click();
  await expect(q.getByText('Incorrecto.')).toBeVisible();
  await expect(q.getByText(/Son magnitudes distintas/)).toBeVisible();
  await expect(q.getByText(/La CV es el volumen máximo/)).toBeVisible();
  await go(page, '/flashcards');
  await page.getByRole('button', { name: 'Mostrar respuesta' }).click();
  await page.getByRole('button', { name: /^Bien/ }).click();
  await expect(page.getByText(/1\/\d+ aprendidas/)).toBeVisible();
});

test('identificación visual y tutor offline', async ({ page }) => {
  await go(page, '/identificar');
  const target = await page.getByTestId('identify-target').innerText();
  await page.getByRole('button', { name: target, exact: true }).first().click();
  await expect(page.getByText('¡Correcto!')).toBeVisible();
  await go(page, '/tutor');
  await page.getByLabel('Escribe tu pregunta').fill('diferencia entre capacidad vital y volumen residual');
  await page.getByRole('button', { name: 'Preguntar' }).click();
  await expect(page.getByRole('heading', { name: /capacidad vital y volumen residual/ })).toBeVisible();
});

test('validación integrada: todas las comprobaciones superadas', async ({ page }) => {
  await go(page, '/acerca?tab=validacion');
  await expect(page.getByText(/(\d+) de \1 comprobaciones superadas/)).toBeVisible();
  await expect(page.locator('.badge', { hasText: 'FALLO' })).toHaveCount(0);
});
