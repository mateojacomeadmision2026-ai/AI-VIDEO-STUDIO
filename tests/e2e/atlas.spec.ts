import { expect, test } from '@playwright/test';

declare global {
  interface Window { __sxAtlasProject?: (id: string) => { x: number; y: number } | null }
}

test('seleccionar un órgano haciendo clic en el modelo 3D abre su ficha', async ({ page }) => {
  await page.goto('/atlas');
  const canvas = page.locator('canvas').first();
  await expect(canvas).toBeVisible({ timeout: 20_000 });
  await page.waitForFunction(() => typeof window.__sxAtlasProject === 'function');
  await page.waitForTimeout(1500); // transición de cámara
  const box = await canvas.boundingBox();
  const p = await page.evaluate(() => window.__sxAtlasProject!('liver'));
  expect(box && p).toBeTruthy();
  await page.mouse.click(box!.x + p!.x, box!.y + p!.y);
  await expect(page.getByRole('heading', { level: 2, name: 'Hígado' })).toBeVisible();
});

test('las etiquetas de las estructuras se muestran', async ({ page }) => {
  await page.goto('/atlas');
  await expect(page.getByText('Hígado', { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Aorta abdominal', { exact: true }).first()).toBeVisible();
});
