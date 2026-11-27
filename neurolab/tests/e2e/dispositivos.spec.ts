import { devices, expect, test } from '@playwright/test';

// Emulación de viewport/táctil en Chromium. No equivale a probar Safari en iPhone/iPad ni Edge en Windows.
const PROFILES = [
  { name: 'iPhone 13 (emulado)', d: { ...devices['iPhone 13'], defaultBrowserType: undefined } },
  { name: 'iPhone SE (emulado)', d: { ...devices['iPhone SE'], defaultBrowserType: undefined } },
  { name: 'iPad Pro 11 horizontal (emulado)', d: { ...devices['iPad Pro 11 landscape'], defaultBrowserType: undefined } },
  { name: 'Escritorio Windows 1920×1080 (emulado)', d: { viewport: { width: 1920, height: 1080 }, userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36 Edg/140.0' } },
];

for (const p of PROFILES) {
  test(`${p.name}: maquetación, objetivos táctiles y rendimiento`, async ({ browser }, info) => {
    const { defaultBrowserType: _omit, ...opts } = p.d as Record<string, unknown>;
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const isPhone = (opts.viewport as { width: number }).width < 900;
    const cdp = isPhone ? await ctx.newCDPSession(page) : null;
    if (cdp) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const t0 = Date.now();
    await page.goto('/#/');
    await page.waitForSelector('#main h1');
    const firstRender = Date.now() - t0;
    const routes = ['#/', '#/atlas', '#/lab/pares', '#/espinales', '#/lab/potencial', '#/ajustes'];
    for (const r of routes) {
      await page.goto('/' + r);
      await page.waitForSelector('#main h1');
      const sw = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(sw, `scroll horizontal en ${r}`).toBeLessThanOrEqual(0);
    }
    // Navegación adaptable
    if (isPhone) {
      await expect(page.getByRole('navigation', { name: 'Pestañas' })).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeHidden();
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('.tabbar a, .btn')]
          .filter((e) => (e as HTMLElement).offsetParent)
          .map((e) => e.getBoundingClientRect())
          .filter((r) => r.height < 36 || r.width < 36).length,
      );
      expect(small).toBe(0);
    } else {
      await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();
    }
    // Simulación HH con CPU ralentizada (móvil): tiempo de respuesta al cambiar un parámetro
    await page.goto('/#/lab/potencial');
    const t1 = Date.now();
    await page.getByLabel('Tetrodotoxina (bloquea Na⁺)').check();
    await expect(page.getByTestId('ap-result')).toContainText('Sin potencial');
    const hhMs = Date.now() - t1;
    // 3D
    const t2 = Date.now();
    await page.goto('/#/atlas3d');
    await expect(page.getByTestId('viewer3d')).toHaveAttribute('data-lod', /[01]/, { timeout: 30_000 });
    const lod = await page.getByTestId('viewer3d').getAttribute('data-lod');
    const t3d = Date.now() - t2;
    info.annotations.push({ type: 'rendimiento', description: `${p.name}: primer render ${firstRender} ms, HH ${hhMs} ms, 3D listo ${t3d} ms (LOD ${lod})${cdp ? ', CPU ×4 ralentizada' : ''}` });
    console.log(`[rendimiento] ${p.name}: primer render ${firstRender} ms · simulación HH ${hhMs} ms · 3D listo ${t3d} ms (LOD ${lod})${cdp ? ' · CPU ×4' : ''}`);
    await ctx.close();
  });
}
