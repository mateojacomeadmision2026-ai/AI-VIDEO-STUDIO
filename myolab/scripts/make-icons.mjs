// Rasteriza los iconos SVG a PNG con el Chromium local (sin servicios externos).
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const out = new URL('../public/icons/', import.meta.url);
const jobs = [['icon.svg', 'icon-192.png', 192], ['icon.svg', 'icon-512.png', 512], ['maskable.svg', 'icon-maskable-512.png', 512], ['maskable.svg', 'apple-touch-icon.png', 180]];
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [src, dst, size] of jobs) {
  const svg = readFileSync(new URL(src, out), 'utf8');
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: new URL(dst, out).pathname, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
}
await browser.close();
console.log('iconos generados');
