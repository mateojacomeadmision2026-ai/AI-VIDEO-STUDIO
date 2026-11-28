import { test, expect } from '@playwright/test';

test('navegación adaptable y sin desbordamiento horizontal', async ({ page }, info) => {
  await page.goto('./');
  const width = page.viewportSize()!.width;
  if (width < 900) {
    await expect(page.getByRole('navigation', { name: 'Pestañas' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Pestañas' }).getByRole('link', { name: 'Labs' }).click();
  } else {
    await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Laboratorios' }).click();
  }
  await expect(page.getByRole('heading', { level: 1, name: 'Laboratorios' })).toBeVisible();
  for (const r of ['/', '/atlas/miembro-superior', '/musculo/trapecio', '/labs/movimientos', '/labs/sarcomero', '/repaso/test', '/cobertura', '/estudio']) {
    await page.goto('./#' + r);
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${info.project.name} ${r}`).toBeLessThanOrEqual(1);
  }
  // objetivos táctiles en la barra de pestañas
  if (width < 900) {
    const h = await page.getByRole('navigation', { name: 'Pestañas' }).getByRole('link').first().boundingBox();
    expect(h!.height).toBeGreaterThanOrEqual(44);
  }
});

test('rendimiento: carga inicial', async ({ page }) => {
  const t0 = Date.now();
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'MyoLab' })).toBeVisible();
  const ms = Date.now() - t0;
  const bytes = await page.evaluate(() => performance.getEntriesByType('resource').reduce((a, e) => a + ((e as PerformanceResourceTiming).transferSize || 0), 0));
  const three = await page.evaluate(() => performance.getEntriesByType('resource').some((e) => /OrbitControls|three/i.test(e.name)));
  test.info().annotations.push({ type: 'rendimiento', description: `${ms} ms, ${Math.round(bytes / 1024)} KB transferidos (servidor local)` });
  expect(three).toBe(false);
  expect(ms).toBeLessThan(5000);
});
