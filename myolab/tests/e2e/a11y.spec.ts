import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');

for (const route of ['/', '/atlas', '/musculo/biceps-braquial', '/labs/movimientos', '/labs/sarcomero', '/labs/inervacion', '/repaso/test', '/tutor', '/ajustes', '/estudio']) {
  test(`accesibilidad (axe) ${route}`, async ({ page }) => {
    await page.goto('./#' + route);
    await page.waitForTimeout(250);
    await page.addScriptTag({ path: axePath });
    const res = await page.evaluate(async () => (window as unknown as { axe: { run: (o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: unknown[] }[] }> } }).axe.run({ resultTypes: ['violations'] }));
    const serious = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id} (${v.nodes.length})`)).toEqual([]);
  });
}

for (const route of ['/', '/musculo/deltoides', '/labs/sarcomero', '/repaso/flashcards']) {
  test(`accesibilidad (axe) modo oscuro ${route}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('./#' + route);
    await page.waitForTimeout(250);
    await page.addScriptTag({ path: axePath });
    const res = await page.evaluate(async () => (window as unknown as { axe: { run: (o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: unknown[] }[] }> } }).axe.run({ resultTypes: ['violations'] }));
    expect(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
  });
}

test('modo oscuro aplica tokens', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('./');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(0, 0, 0)');
});
