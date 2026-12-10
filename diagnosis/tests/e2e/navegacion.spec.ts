import { expect, test } from '@playwright/test';

const ROUTES: [string, RegExp][] = [
  ['/', /Cada síntoma es una pista/],
  ['/#/triaje', /Recepción y triaje/],
  ['/#/casos', /Consultorios/],
  ['/#/emergencias', /Emergencias/],
  ['/#/laboratorio', /Laboratorio biomédico/],
  ['/#/imagen', /Imagenología/],
  ['/#/uci', /UCI/],
  ['/#/especialidades', /Especialidades/],
  ['/#/atlas', /Atlas anatómico/],
  ['/#/aula', /Aula médica/],
  ['/#/biblioteca', /Biblioteca médica/],
  ['/#/carrera', /Carrera/],
  ['/#/modos', /Modos de juego/],
  ['/#/ajustes', /Ajustes/],
  ['/#/acerca', /Acerca de PROJECT DIAGNOSIS/],
  ['/#/bienvenida', /Recibes a un paciente/],
];

test('todas las secciones cargan sin errores', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [url, title] of ROUTES) {
    await page.goto(url);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('el atlas muestra un modelo y permite seleccionar un órgano', async ({ page }) => {
  await page.goto('/#/atlas');
  await page.getByRole('combobox').last().selectOption({ label: 'Corazón' });
  await expect(page.getByRole('heading', { name: 'Corazón' })).toBeVisible();
  await expect(page.locator('canvas, svg[aria-label^="Esquema corporal"]').first()).toBeVisible();
});

test('el laboratorio interpreta una gasometría', async ({ page }) => {
  await page.goto('/#/laboratorio');
  await page.getByRole('tab', { name: 'Gasometría' }).click();
  await expect(page.getByText(/Acidosis metabólica/).first()).toBeVisible();
  await expect(page.getByText(/AG = Na/)).toBeVisible();
});

test('una pregunta del aula se corrige', async ({ page }) => {
  await page.goto('/#/aula/preguntas?modo=practica&leccion=ecg-basico');
  await page.getByRole('button', { name: /^A\./ }).click();
  await expect(page.getByText(/^(Correcto|Incorrecto)\.$/)).toBeVisible();
});
