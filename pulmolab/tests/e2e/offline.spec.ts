import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

async function waitForSW(page: import('@playwright/test').Page) {
  await page.waitForFunction(async () => {
    const r = await navigator.serviceWorker.getRegistration();
    return !!r?.active && !!navigator.serviceWorker.controller;
  }, null, { timeout: 30_000 });
}

test('instalación de recursos y recarga en modo avión', async ({ page, context }) => {
  await page.goto('./');
  await waitForSW(page);
  await page.reload();
  await waitForSW(page);
  const cacheInfo = await page.evaluate(async () => {
    const keys = await caches.keys();
    const c = await caches.open(keys.find((k) => k.startsWith('pulmolab-'))!);
    const req = (await c.keys()).map((r) => new URL(r.url).pathname);
    return { keys, req };
  });
  expect(cacheInfo.keys.filter((k) => k.startsWith('pulmolab-'))).toHaveLength(1);
  expect(cacheInfo.req.some((p) => p.endsWith('pulmones-esquema-lod0.glb'))).toBe(true);
  expect(cacheInfo.req.some((p) => /three-.*\.js$/.test(p))).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#page-title')).toHaveText('PulmoLab');
  await page.goto('./#/lab/vq');
  await expect(page.getByTestId('pao2')).toBeVisible();
  await page.goto('./#/atlas?vista=3d');
  await expect(page.getByText(/Detalle (bajo|alto)/)).toBeVisible({ timeout: 20_000 });
  await page.goto('./#/acerca?tab=instalacion');
  await expect(page.getByTestId('offline-ready')).toContainText('listo para usar sin conexión');
  await context.setOffline(false);
});

test('actualización de caché versionada con aviso al usuario', async ({ page, request }) => {
  await page.goto('./');
  await waitForSW(page);
  const before = await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('pulmolab-')));
  // nota persistida antes de actualizar
  await page.goto('./#/ficha/carina');
  await page.getByLabel('Notas sobre Carina traqueal').fill('reflejo tusígeno');
  await expect(page.getByText('Guardado en este dispositivo')).toBeVisible();
  await request.get('./__bump');
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r?.update(); });
  await expect(page.getByText('Nueva versión disponible.')).toBeVisible({ timeout: 30_000 });
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Actualizar ahora' }).click()]);
  await waitForSW(page);
  await expect.poll(async () => page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('pulmolab-')))).not.toEqual(before);
  const after = await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('pulmolab-')));
  expect(after).toHaveLength(1);
  expect(after[0]).toMatch(/-b\d+$/);
  await page.goto('./#/ficha/carina');
  await expect(page.getByLabel('Notas sobre Carina traqueal')).toHaveValue('reflejo tusígeno');
});
