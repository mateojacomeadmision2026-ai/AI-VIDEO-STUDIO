import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const GLB = fileURLToPath(new URL('../fixtures/test-cajas.glb', import.meta.url));

test.describe('navegación y búsqueda', () => {
  test('navega por la barra lateral y abre fichas desde el atlas', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1, name: 'MyoLab' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Atlas 2D y fichas' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Atlas regional' })).toBeVisible();
    await page.locator('path[data-region="pierna"]').first().click();
    await expect(page).toHaveURL(/#\/atlas\/miembro-inferior/);
    await page.getByRole('link', { name: /Tibial anterior/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Tibial anterior' })).toBeVisible();
    await expect(page.getByText('Nervio peroneo (fibular) profundo').first()).toBeVisible();
  });

  test('filtra por plano profundo', async ({ page }) => {
    await page.goto('./#/atlas/cintura-escapular');
    await page.getByRole('button', { name: 'Profundo' }).click();
    const rows = page.getByTestId('muscle-row');
    await expect(rows.filter({ hasText: 'Supraespinoso' })).toHaveCount(1);
    await expect(rows.filter({ hasText: 'Deltoides' })).toHaveCount(0);
  });

  test('búsqueda sin tildes y por latín', async ({ page }) => {
    await page.goto('./#/buscar');
    await page.getByLabel('Buscar en MyoLab').fill('musculus soleus');
    await page.getByTestId('search-results').getByRole('link').first().click();
    await expect(page.getByRole('heading', { level: 1, name: 'Sóleo' })).toBeVisible();
  });
});

test.describe('persistencia', () => {
  test('favoritos y notas sobreviven a la recarga; exportar e importar respaldo', async ({ page }) => {
    await page.goto('./#/musculo/deltoides');
    await page.getByRole('button', { name: 'Añadir a favoritos' }).click();
    await page.getByLabel('Nota sobre Deltoides').fill('Abductor principal tras los primeros grados');
    await page.getByRole('button', { name: 'Guardar nota' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Nota guardada' })).toBeVisible();
    await page.waitForTimeout(300); // deja confirmar la transacción de IndexedDB
    await page.reload();
    await expect(page.getByRole('button', { name: 'Favorito' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByLabel('Nota sobre Deltoides')).toHaveValue('Abductor principal tras los primeros grados');

    await page.goto('./#/estudio');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Exportar respaldo/ }).click()]);
    const path = await dl.path();
    // borrar todo y restaurar
    page.once('dialog', (d) => d.accept());
    await page.goto('./#/ajustes');
    await page.getByRole('button', { name: 'Borrar datos locales' }).click();
    await page.goto('./#/estudio');
    await expect(page.getByText('Aún no tienes favoritos')).toBeVisible();
    await page.getByTestId('import-input').setInputFiles(path!);
    await expect(page.getByTestId('import-msg')).toContainText('Importados');
    await expect(page.getByRole('link', { name: 'Deltoides' })).toBeVisible();
    await expect(page.getByText('Abductor principal tras los primeros grados')).toBeVisible();
  });

  test('rechaza un archivo que no es respaldo', async ({ page }) => {
    await page.goto('./#/estudio');
    await page.getByTestId('import-input').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"otra"}') });
    await expect(page.getByTestId('import-msg')).toContainText('no es un respaldo de MyoLab');
  });
});

test.describe('aprendizaje', () => {
  test('flashcard calificada se guarda y desaparece de la cola', async ({ page }) => {
    await page.goto('./#/repaso/flashcards');
    const card = page.getByTestId('flashcard');
    const front = await card.locator('strong').first().textContent();
    await page.getByRole('button', { name: 'Mostrar respuesta' }).click();
    await page.getByRole('button', { name: 'Fácil' }).click();
    await expect(page.getByText(/1 iniciadas/)).toBeVisible();
    await page.waitForTimeout(300);
    await page.reload();
    await expect(page.getByText(/1 iniciadas/)).toBeVisible();
    await expect(card.locator('strong').first()).not.toHaveText(front!);
  });

  test('test: responde y recibe explicación', async ({ page }) => {
    await page.goto('./#/repaso/test');
    await page.getByRole('button', { name: /Comenzar test/ }).click();
    await page.getByTestId('quiz').getByRole('group', { name: 'Opciones' }).getByRole('button').first().click();
    await expect(page.getByTestId('quiz').getByRole('status')).toContainText(/Correcto|Incorrecto/);
  });

  test('identificación visual del sarcómero', async ({ page }) => {
    await page.goto('./#/repaso/identificacion');
    await page.getByRole('button', { name: 'Bandas del sarcómero' }).click();
    await page.getByRole('button', { name: 'Línea M' }).click();
    await expect(page.getByRole('status').filter({ hasText: /Correcto|Seleccionaste/ })).toBeVisible();
  });

  test('caso clínico con explicación', async ({ page }) => {
    await page.goto('./#/repaso/casos?c=caso-pie-caido');
    await page.getByRole('button', { name: 'Tibial anterior' }).click();
    await expect(page.getByText(/principal dorsiflexor/)).toBeVisible();
  });

  test('tutor offline responde con datos locales', async ({ page }) => {
    await page.goto('./#/tutor');
    await page.getByLabel('Pregunta').fill('¿Qué nervio inerva el serrato anterior?');
    await page.getByRole('button', { name: 'Preguntar' }).click();
    await expect(page.getByTestId('tutor-reply').last()).toContainText('torácico largo');
  });

  test('lección: completar el mini test marca progreso', async ({ page }) => {
    await page.goto('./#/lecciones/tipos-contraccion');
    for (const name of ['Excéntrica', 'Isométrico']) await page.getByRole('button', { name, exact: true }).click();
    await page.getByRole('button', { name: /Marcar lección como completada/ }).click();
    await expect(page.getByText(/Completada/)).toBeVisible();
  });
});

test.describe('laboratorios', () => {
  test('movimiento: el ángulo no supera el límite articular', async ({ page }) => {
    await page.goto('./#/labs/movimientos?j=codo&m=flexion');
    const slider = page.getByLabel('Posición del movimiento');
    await slider.fill('100');
    await expect(slider).toHaveAttribute('aria-valuetext', '150 grados');
    await expect(page.getByRole('link', { name: 'Braquial', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Animar' }).click();
    await page.waitForTimeout(800);
    const label = await page.getByTestId('joint-diagram').locator('svg').getAttribute('aria-label');
    const deg = Number(label!.match(/(\d+) grados/)![1]);
    expect(deg).toBeGreaterThanOrEqual(0); expect(deg).toBeLessThanOrEqual(150);
  });

  test('sarcómero: sin ATP se produce rigor', async ({ page }) => {
    await page.goto('./#/labs/sarcomero');
    await page.getByLabel('ATP disponible').uncheck();
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Siguiente etapa' }).click();
    await expect(page.getByTestId('cycle-msg')).toContainText('rigor');
    await page.getByLabel(/Longitud de sarcómero/).fill('3.7');
    await expect(page.getByTestId('force')).toContainText('0 %');
  });

  test('inervación: simular lesión del radial', async ({ page }) => {
    await page.goto('./#/labs/inervacion?n=radial');
    await expect(page.getByTestId('nerve-muscles')).toContainText('Tríceps braquial');
    await page.getByLabel('Simular lesión completa').check();
    await expect(page.getByTestId('lesion')).toContainText('Extensión (dorsal) — Muñeca');
  });

  test('palanca y contracción', async ({ page }) => {
    await page.goto('./#/labs/palanca');
    await expect(page.getByTestId('lever-result')).toContainText('438 N');
    await page.goto('./#/labs/contraccion');
    await page.getByLabel(/Carga externa/).fill('130');
    await expect(page.getByTestId('contraction-mode')).toContainText('Excéntrica');
  });
});

test.describe('atlas 3D', () => {
  test('importa un GLB local, selecciona por clic y vincula la ficha y el lado', async ({ page }) => {
    await page.goto('./#/atlas3d');
    await expect(page.getByTestId('no-bundled')).toBeVisible();
    await page.getByLabel('Archivo GLB').setInputFiles(GLB);
    await page.getByLabel('Licencia (obligatoria)').fill('Archivo sintético de prueba');
    await page.getByLabel('Atribución (obligatoria)').fill('Equipo MyoLab');
    await page.getByRole('button', { name: 'Importar y abrir' }).click();
    const canvas = page.getByTestId('viewer3d').locator('canvas');
    await expect(canvas).toBeVisible();
    await expect(page.getByText('Estructuras del modelo (3)')).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(600);
    const box = (await canvas.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.getByTestId('sel-name')).toHaveText('Musculus biceps brachii.l');
    await expect(page.getByRole('link', { name: /Ficha: Bíceps braquial · lado izquierdo/ })).toBeVisible();
    await page.getByLabel('Aislar selección').check();
    await page.getByRole('button', { name: 'Sagital (X)' }).click();
    await page.getByLabel(/Posición del corte/).fill('30');
    await page.getByRole('button', { name: 'Restablecer' }).click();
    // persiste en IndexedDB
    await page.reload();
    await expect(page.getByRole('button', { name: /^test-cajas\.glb/ })).toBeVisible();
  });

  test('modo ligero 2D no carga el 3D', async ({ page }) => {
    await page.goto('./#/ajustes');
    await page.getByLabel(/Modo ligero 2D/).check();
    await page.goto('./#/atlas3d');
    await expect(page.getByRole('button', { name: 'Desactivar modo ligero 2D' })).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
  });
});
