#!/usr/bin/env node
/**
 * Medición de tamaños y rendimiento con Chromium (Playwright) sobre la build servida localmente.
 * Uso: node tests/e2e/server.mjs & node scripts/perf.mjs  (PORT=4180 por defecto)
 * Emula perfiles de iPhone, iPad y escritorio Windows. No sustituye pruebas en dispositivos reales.
 */
import { chromium, devices } from 'playwright';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const base = `http://localhost:${process.env.PORT ?? 4180}/`;
const dist = new URL('../dist/', import.meta.url).pathname;
const sizes = {};
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else sizes[p.slice(dist.length)] = statSync(p).size; } };
walk(dist);
const total = Object.values(sizes).reduce((a, b) => a + b, 0);
console.log(`Tamaño total de dist: ${(total / 1024).toFixed(0)} KiB`);
for (const [f, s] of Object.entries(sizes).sort((a, b) => b[1] - a[1]).slice(0, 8)) console.log(`  ${f}: ${(s / 1024).toFixed(0)} KiB`);

const profiles = [
  { name: 'iPhone 13 (emulado, CPU ×4 más lenta)', ctx: { ...devices['iPhone 13'] }, throttle: 4 },
  { name: 'iPad gen 7 (emulado, CPU ×4 más lenta)', ctx: { ...devices['iPad (gen 7)'] }, throttle: 4 },
  { name: 'Escritorio 1366×768', ctx: { viewport: { width: 1366, height: 768 } }, throttle: 1 },
];
const browser = await chromium.launch();
for (const pr of profiles) {
  const context = await browser.newContext({ ...pr.ctx, serviceWorkers: 'block' });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: pr.throttle });
  let bytes = 0;
  page.on('response', async (r) => { try { bytes += (await r.body()).length; } catch { /* */ } });
  const t0 = Date.now();
  await page.goto(base, { waitUntil: 'load' });
  await page.locator('#page-title').waitFor();
  const home = Date.now() - t0;
  const fcp = await page.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null);
  const homeBytes = bytes;
  const t1 = Date.now();
  await page.goto(`${base}#/atlas?vista=3d`);
  await page.getByText(/Detalle (bajo|alto)/).waitFor({ timeout: 60000 });
  const atlas = Date.now() - t1;
  // fotogramas durante 2 s de rotación simulada
  const canvas = page.locator('.viewer3d canvas');
  const box = await canvas.boundingBox();
  await page.evaluate(() => { window.__frames = 0; const f = () => { window.__frames++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const ts = Date.now();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  for (let i = 0; i < 40; i++) { await page.mouse.move(box.x + box.width / 2 + i * 4, box.y + box.height / 2); await page.waitForTimeout(50); }
  await page.mouse.up();
  const frames = await page.evaluate(() => window.__frames);
  const fps = frames / ((Date.now() - ts) / 1000);
  const lod = await page.getByText(/Detalle (bajo|alto)/).innerText();
  console.log(`\n${pr.name}\n  Inicio: ${home} ms (FCP ${fcp ? fcp.toFixed(0) : '—'} ms), transferido ${(homeBytes / 1024).toFixed(0)} KiB\n  Atlas 3D listo: ${atlas} ms, ${lod}, total transferido ${(bytes / 1024).toFixed(0)} KiB\n  Interacción 3D: ~${fps.toFixed(0)} fotogramas/s (GPU software de Chromium headless)`);
  await context.close();
}
await browser.close();
