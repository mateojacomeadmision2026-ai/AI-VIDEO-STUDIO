import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window { __sxProject?: (x: number, z: number) => { x: number; y: number } }
}

/** Completa el ejercicio de sutura simple con eventos de puntero reales sobre el lienzo. */
test('ejercicio completo de puntos simples con colisiones y resultado', async ({ page }) => {
  test.setTimeout(240_000); // WebGL por software (SwiftShader) es lento
  await page.goto('/suturas');
  const canvas = page.locator('canvas').first();
  await expect(canvas).toBeVisible({ timeout: 20_000 });
  await page.waitForFunction(() => typeof window.__sxProject === 'function');
  await page.waitForTimeout(1500);
  const box = (await canvas.boundingBox())!;
  const P = async (x: number, z: number) => {
    const p = await page.evaluate(([a, b]) => window.__sxProject!(a!, b!), [x, z]);
    return { x: box.x + p.x, y: box.y + p.y };
  };
  const tap = async (x: number, z: number) => {
    const p = await P(x, z);
    await page.mouse.move(p.x, p.y, { steps: 3 });
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(60);
  };
  const drag = async (pg: Page, a: [number, number], b: [number, number]) => {
    const p = await P(...a);
    const q = await P(...b);
    await pg.mouse.move(p.x, p.y, { steps: 3 });
    await pg.mouse.down();
    await pg.mouse.move(q.x, q.y, { steps: 12 });
    await pg.mouse.up();
    await pg.waitForTimeout(80);
  };

  // Un clic fuera de objetivo con la herramienta equivocada debe registrarse como error.
  await page.keyboard.press('3');
  await tap(-2.4, -0.47);
  await expect(page.getByText(/herramienta|tijeras/i).first()).toBeVisible();

  for (const x of [-2.4, -0.8, 0.8, 2.4]) {
    await page.keyboard.press('1');
    await tap(x, -0.47);
    await page.keyboard.press('2');
    await drag(page, [x, -0.7], [x, 0.7]);
    await drag(page, [x, 0], [x - 2.2, 0]);
    await page.keyboard.press('3');
    await tap(x + (0.33 * 0.7) / 1.06, 0.66);
  }
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10_000 });
  await expect(dialog).toContainText('16/16');
});
