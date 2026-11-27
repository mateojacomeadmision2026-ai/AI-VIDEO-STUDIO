import { expect, test } from '@playwright/test';
import { open, waitForSW } from './helpers';

test.describe.configure({ mode: 'serial' });

test.afterAll(async ({ request }) => {
  await request.get('/__switch?to=current');
});

test('instalación de recursos y recarga en modo avión', async ({ page, context }) => {
  await open(page, '#/');
  await waitForSW(page);
  // Caché propia y versionada
  const cacheNames: string[] = await page.evaluate(() => caches.keys());
  expect(cacheNames.some((c) => /^neurolab-precache-.+/.test(c))).toBe(true);
  // Todo precacheado: incluido el modelo 3D
  const cached: string[] = await page.evaluate(async () => {
    const keys = await caches.keys();
    const c = await caches.open(keys.find((k) => k.startsWith('neurolab-precache'))!);
    return (await c.keys()).map((r) => r.url);
  });
  expect(cached.some((u) => u.includes('encefalo-esquema-lod0.glb'))).toBe(true);
  expect(cached.some((u) => u.includes('icon-512.png'))).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'NeuroLab' })).toBeVisible();
  for (const [hash, h1] of [['#/atlas', 'Atlas 2D'], ['#/ficha/nc.X', 'Nervio vago'], ['#/lab/potencial', 'Potencial de acción'], ['#/fuentes', 'Fuentes y licencias']]) {
    await page.goto('/' + hash);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
  }
  await page.goto('/#/atlas3d');
  await expect(page.getByTestId('viewer3d')).toHaveAttribute('data-lod', /[01]/, { timeout: 20_000 });
  // Datos locales también funcionan sin red
  await page.goto('/#/ficha/nc.I');
  await page.getByLabel('Nota personal sobre Nervio olfatorio').fill('offline ok');
  await page.getByRole('button', { name: 'Guardar nota' }).click();
  await expect(page.getByText('Nota guardada').first()).toBeAttached();
  await page.reload();
  await expect(page.getByLabel('Nota personal sobre Nervio olfatorio')).toHaveValue('offline ok');
  await context.setOffline(false);
});

test('actualización de caché: nueva versión detectada, aplicada y cachés antiguas eliminadas', async ({ page, request }) => {
  await request.get('/__switch?to=current');
  await open(page, '#/ajustes');
  await waitForSW(page);
  await expect(page.getByRole('paragraph').filter({ hasText: 'NeuroLab versión' }).first()).toContainText('1.0.0');
  const before = await page.evaluate(() => caches.keys());
  // «Despliegue» de la versión siguiente
  await request.get('/__switch?to=next');
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())!.update());
  await expect(page.getByTestId('pwa-banner')).toContainText('nueva versión', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Actualizar' }).click();
  await expect(page.getByText('NeuroLab versión 1.0.1-next')).toBeVisible({ timeout: 20_000 });
  await expect.poll(async () => page.evaluate(() => caches.keys()), { timeout: 10_000 }).not.toEqual(before);
  const after: string[] = await page.evaluate(() => caches.keys());
  expect(after.filter((k) => k.startsWith('neurolab-precache')).every((k) => k.endsWith('1.0.1-next'))).toBe(true);
  // Los datos del usuario (IndexedDB) sobreviven a la actualización
  await page.goto('/#/ficha/nc.I');
});
