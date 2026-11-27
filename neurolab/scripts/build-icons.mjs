// Rasteriza public/icons/icon.svg a PNG (192, 512, maskable 512, apple-touch 180) con el Chromium local.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
const svg = readFileSync(join(dir, 'icon.svg'), 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
async function render(size, file, { maskable = false, rounded = true } = {}) {
  await page.setViewportSize({ width: size, height: size });
  // Maskable: fondo a sangre y glifo dentro de la zona segura (80 %).
  const inner = maskable ? svg.replace('rx="112"', 'rx="0"').replace('<g fill', '<g transform="translate(51 51) scale(0.8)" fill').replace(/<circle cx="256" cy="252" r="52"/, '<circle cx="256" cy="252" r="42"').replace(/<circle cx="256" cy="252" r="20"/, '<circle cx="256" cy="252" r="16"') : rounded ? svg : svg.replace('rx="112"', 'rx="0"');
  await page.setContent(`<html><body style="margin:0;background:transparent">${inner.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: join(dir, file), omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
}
await render(192, 'icon-192.png');
await render(512, 'icon-512.png');
await render(512, 'icon-maskable-512.png', { maskable: true });
await render(180, 'apple-touch-icon.png', { rounded: false });
await browser.close();
console.log('iconos generados');
