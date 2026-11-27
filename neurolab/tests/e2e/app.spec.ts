import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { open } from './helpers';

test.describe('navegación y búsqueda', () => {
  test('la barra lateral navega a todas las secciones principales', async ({ page }) => {
    await open(page);
    await expect(page.getByRole('heading', { level: 1, name: 'NeuroLab' })).toBeVisible();
    const nav = page.getByRole('navigation', { name: 'Navegación principal' });
    const sections: [string, RegExp][] = [
      ['Atlas 2D', /Atlas 2D/], ['Fichas', /Fichas/], ['Nervios y plexos', /periférico/], ['Vías', /Vías/], ['Lecciones', /Lecciones/],
      ['Laboratorios', /Laboratorios/], ['Flashcards', /Flashcards/], ['Preguntas', /Preguntas/], ['Identificación', /Identificación/],
      ['Casos', /Casos/], ['Glosario', /Glosario/], ['Tutor', /Tutor/], ['Notas', /Notas/], ['Favoritos', /Favoritos/], ['Progreso', /Progreso/],
      ['Ajustes', /Ajustes/], ['Fuentes y licencias', /Fuentes/], ['Cobertura', /cobertura/i],
    ];
    for (const [link, h1] of sections) {
      await nav.getByRole('link', { name: link, exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
    }
  });

  test('búsqueda desde la cabecera, insensible a acentos, abre la ficha', async ({ page }) => {
    await open(page);
    await page.getByRole('search').getByRole('searchbox').fill('nervio optico');
    await page.getByRole('search').getByRole('button', { name: 'Buscar' }).click();
    const results = page.getByTestId('search-results');
    await expect(results.getByRole('link').first()).toContainText('Nervio óptico');
    await results.getByRole('link').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nervio óptico');
    await expect(page.getByText('Canal óptico').first()).toBeVisible();
  });

  test('tablas: 12 pares craneales y 31 pares espinales', async ({ page }) => {
    await open(page, '#/pares');
    await expect(page.getByTestId('tabla-pares').locator('tbody tr')).toHaveCount(12);
    await open(page, '#/espinales');
    await expect(page.getByTestId('tabla-espinales').locator('tbody tr')).toHaveCount(31);
    await page.getByRole('button', { name: 'Lumbar' }).click();
    await expect(page.getByTestId('tabla-espinales').locator('tbody tr')).toHaveCount(5);
  });
});

test.describe('atlas: selección y capas', () => {
  test('seleccionar una estructura muestra su ficha; ocultar su capa la deselecciona y la retira', async ({ page }) => {
    await open(page, '#/atlas');
    await page.getByRole('button', { name: 'Coronal' }).click();
    await page.locator('[data-shape="talamo-izq"]').click();
    await expect(page.getByRole('heading', { level: 2, name: 'Tálamo' })).toBeVisible();
    await page.locator('[data-layer-toggle="nucleos"]').uncheck();
    await expect(page.locator('[data-shape="talamo-izq"]')).toHaveCount(0);
    await expect(page.getByText('Selecciona una estructura del esquema')).toBeVisible();
    await page.locator('[data-shape="iii"]').click();
    await expect(page.getByRole('heading', { level: 2, name: 'Tercer ventrículo' })).toBeVisible();
  });

  test('selección por teclado (Tab + Intro)', async ({ page }) => {
    await open(page, '#/atlas');
    const shape = page.locator('[data-shape="frontal"]');
    await shape.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 2, name: 'Lóbulo frontal' })).toBeVisible();
  });

  test('visor 3D: carga el GLB, permite seleccionar, aislar y cortar', async ({ page }) => {
    await open(page, '#/atlas3d');
    await expect(page.getByTestId('viewer3d')).toHaveAttribute('data-lod', /[01]/, { timeout: 20_000 });
    await page.locator('[data-part="talamo-izq"]').click();
    await expect(page.getByRole('heading', { level: 2, name: 'Tálamo' })).toBeVisible();
    await page.getByLabel('Aislar selección').check();
    await page.getByRole('group', { name: 'Plano de corte' }).getByRole('button', { name: 'Axial' }).click();
    await expect(page.getByLabel('Posición del plano de corte')).toBeVisible();
    // Ocultar la capa de núcleos desactiva su selección desde la lista.
    await page.getByLabel('Núcleos profundos').uncheck();
    await expect(page.locator('[data-part="talamo-izq"]')).toBeDisabled();
  });

  test('modo 2D ligero evita cargar el visor 3D', async ({ page }) => {
    await open(page, '#/ajustes');
    await page.getByTestId('lite2d').check();
    await page.goto('/#/atlas3d');
    await expect(page.getByText('modo 2D ligero')).toBeVisible();
    await expect(page.getByTestId('viewer3d')).toHaveCount(0);
  });
});

test.describe('laboratorios', () => {
  test('LCR: obstrucción del acueducto', async ({ page }) => {
    await open(page, '#/lab/lcr');
    await page.getByTestId('csf-obstruction').selectOption('acueducto');
    await expect(page.getByTestId('csf-result')).toContainText('el IV es normal');
  });
  test('pares craneales: modo identificar', async ({ page }) => {
    await open(page, '#/lab/pares');
    await page.getByRole('button', { name: 'Identificar' }).click();
    const target = (await page.getByTestId('ident-target').textContent())!.replace('Toca el par ', '').trim();
    await page.locator(`[data-nerve="${target}"]`).first().click();
    await expect(page.getByText('¡Correcto!')).toBeVisible();
  });
  test('potencial de acción: TTX suprime el potencial', async ({ page }) => {
    await open(page, '#/lab/potencial');
    await expect(page.getByTestId('ap-result')).toContainText('1 potencial de acción');
    await page.getByLabel('Tetrodotoxina (bloquea Na⁺)').check();
    await expect(page.getByTestId('ap-result')).toContainText('Sin potencial de acción');
  });
  test('arco reflejo y sinapsis', async ({ page }) => {
    await open(page, '#/lab/reflejo');
    await page.getByLabel('Lesión de motoneurona superior (crónica)').check();
    await expect(page.getByTestId('reflex-result')).toContainText('Hiperreflexia');
    await open(page, '#/lab/sinapsis');
    await page.getByLabel('Toxina botulínica').check();
    await expect(page.getByTestId('synapse-result')).toContainText('No alcanza el umbral');
  });
  test('vías: lesión medular derecha con estímulo en el pie izquierdo (espinotalámica)', async ({ page }) => {
    await open(page, '#/lab/vias');
    await page.getByRole('button', { name: 'Espinotalámica' }).click();
    await page.getByRole('button', { name: 'Lesión Médula T8 derecha' }).click();
    await expect(page.getByTestId('pathway-result')).toContainText('hemicuerpo IZQUIERDO (contralateral');
    await page.getByRole('button', { name: 'Lesión Médula T8 izquierda' }).click();
    await expect(page.getByTestId('pathway-result')).toContainText('no la interrumpe');
  });
  test('localizador: directo (Brown-Séquard) e inverso', async ({ page }) => {
    await open(page, '#/lab/lesiones');
    await expect(page.getByTestId('lesion-findings')).toContainText('Pérdida termoalgésica desde T12');
    await page.getByRole('button', { name: 'Hallazgos → localización' }).click();
    await page.locator('[data-finding="par-III|izq|cara"]').check();
    await page.locator('[data-finding="motor-mns|der|ms"]').check();
    await page.locator('[data-finding="motor-mns|der|mi"]').check();
    await expect(page.getByTestId('lesion-candidates').locator('li').first()).toContainText('Mesencéfalo ventral');
  });
});

test.describe('aprendizaje', () => {
  test('pregunta con explicación del error y registro de progreso', async ({ page }) => {
    await open(page, '#/quiz');
    await page.locator('[data-option="0"]').click();
    await expect(page.getByTestId('quiz-feedback')).toContainText('Incorrecto');
    await expect(page.getByTestId('quiz-feedback')).toContainText('Sobre tu respuesta');
    await open(page, '#/progreso');
    await expect(page.getByText('Preguntas respondidas (distintas)')).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Preguntas respondidas (distintas)' })).toHaveAttribute('aria-valuenow', '1');
  });
  test('flashcard: voltear y calificar', async ({ page }) => {
    await open(page, '#/flashcards');
    await page.getByRole('button', { name: 'Mostrar respuesta' }).click();
    await page.getByRole('button', { name: 'Bien' }).click();
    await expect(page.getByText(/Tarjeta 2 de/)).toBeVisible();
  });
  test('caso clínico completo', async ({ page }) => {
    await open(page, '#/caso/c.hidrocefalia');
    await page.getByRole('button', { name: 'Acueducto mesencefálico' }).click();
    await page.getByRole('button', { name: 'Siguiente paso' }).click();
    await page.getByRole('button', { name: 'Obstructiva (no comunicante)' }).click();
    await expect(page.getByText('Resultado: 2/2')).toBeVisible();
  });
  test('tutor offline responde sin inventar', async ({ page }) => {
    await open(page, '#/tutor');
    await page.getByLabel('Tu pregunta').fill('¿cómo se recorre el LCR?');
    await page.getByRole('button', { name: 'Preguntar' }).click();
    await expect(page.getByTestId('tutor-answer')).toContainText('Plexos coroideos');
  });
});

test.describe('persistencia y copia de seguridad', () => {
  test('nota y favorito persisten tras recargar', async ({ page }) => {
    await open(page, '#/ficha/nc.VII');
    await page.getByLabel('Nota personal sobre Nervio facial').fill('Bell: toda la hemicara');
    await page.getByRole('button', { name: 'Guardar nota' }).click();
  await expect(page.getByText('Nota guardada').first()).toBeAttached();
    await page.getByRole('button', { name: 'Favorito' }).click();
    await expect(page.getByRole('button', { name: 'En favoritos' })).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.getByLabel('Nota personal sobre Nervio facial')).toHaveValue('Bell: toda la hemicara');
    await open(page, '#/favoritos');
    await expect(page.getByTestId('favorites')).toContainText('Nervio facial');
    await open(page, '#/notas');
    await expect(page.getByTestId('note-item')).toContainText('Bell');
  });

  test('exportar, borrar e importar progreso y notas', async ({ page }, info) => {
    await open(page, '#/ficha/nc.II');
    await page.getByLabel('Nota personal sobre Nervio óptico').fill('Quiasma: bitemporal');
    await page.getByRole('button', { name: 'Guardar nota' }).click();
  await expect(page.getByText('Nota guardada').first()).toBeAttached();
    await open(page, '#/ajustes');
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Exportar progreso y notas/ }).click()]);
    const file = info.outputPath('copia.json');
    await download.saveAs(file);
    // Borrar la nota
    await open(page, '#/notas');
    await page.getByRole('button', { name: 'Eliminar' }).first().click();
    await expect(page.getByTestId('note-item')).toHaveCount(0);
    // Importar
    await open(page, '#/ajustes');
    await page.getByTestId('import-file').setInputFiles(file);
    await expect(page.getByTestId('backup-status')).toContainText('Importado: 1 notas');
    await open(page, '#/notas');
    await expect(page.getByTestId('note-item')).toContainText('Quiasma');
  });

  test('importar un archivo inválido muestra un error claro', async ({ page }) => {
    await open(page, '#/ajustes');
    await page.getByTestId('import-file').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"otra"}') });
    await expect(page.getByTestId('backup-status')).toContainText('no es una copia de seguridad de NeuroLab');
  });

  test('tema oscuro persistente', async ({ page }) => {
    await open(page, '#/ajustes');
    await page.getByTestId('theme-select').selectOption('oscuro');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('accesibilidad (axe-core)', () => {
  for (const route of ['#/', '#/atlas', '#/ficha/nc.VII', '#/lab/potencial', '#/lab/lesiones', '#/quiz', '#/flashcards', '#/ajustes', '#/espinales', '#/lab/pares']) {
    test(`sin violaciones graves en ${route}`, async ({ page }) => {
      await open(page, route);
      await page.waitForTimeout(300);
      const r = await new AxeBuilder({ page: page as never }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const serious = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    });
  }
  test('modo oscuro también sin violaciones graves de contraste', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page, '#/lab/potencial');
    const r = await new AxeBuilder({ page: page as never }).withTags(['wcag2aa']).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });
});
