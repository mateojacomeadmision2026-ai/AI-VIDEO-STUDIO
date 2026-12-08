// Genera los iconos PNG de la PWA a partir de public/favicon.svg con Chromium (Playwright).
// Uso: node scripts/generate-icons.mjs
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const svg = await readFile(`${root}public/favicon.svg`, 'utf8');
const targets = [
  { file: 'pwa-192x192.png', size: 192, pad: 0 },
  { file: 'pwa-512x512.png', size: 512, pad: 0 },
  { file: 'apple-touch-icon.png', size: 180, pad: 0 },
  // Iconos "maskable": el contenido debe quedar dentro de la zona segura (80 %).
  { file: 'maskable-512x512.png', size: 512, pad: 0.12 },
];
const browser = await chromium.launch();
const page = await browser.newPage();
for (const t of targets) {
  await page.setViewportSize({ width: t.size, height: t.size });
  const inner = Math.round(t.size * (1 - 2 * t.pad));
  await page.setContent(`<html><body style="margin:0;background:#070b14;display:grid;place-items:center;width:${t.size}px;height:${t.size}px">
    <div style="width:${inner}px;height:${inner}px">${svg.replace('<svg', `<svg width="${inner}" height="${inner}"`)}</div></body></html>`);
  await page.screenshot({ path: `${root}public/${t.file}`, omitBackground: false });
  console.log('✓', t.file);
}
await browser.close();
