#!/usr/bin/env node
/** Genera los iconos PNG de la PWA a partir del SVG propio usando Chromium (Playwright). */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const svg = readFileSync(new URL('../public/icons/favicon.svg', import.meta.url), 'utf8');
const out = (f) => new URL(`../public/icons/${f}`, import.meta.url).pathname;
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
async function render(size, file, { maskable = false, rounded = true } = {}) {
  await page.setViewportSize({ width: size, height: size });
  const inner = maskable ? svg.replace('rx="14"', 'rx="0"') : rounded ? svg : svg.replace('rx="14"', 'rx="0"');
  const pad = maskable ? size * 0.1 : 0;
  await page.setContent(`<html><body style="margin:0;background:${maskable ? '#0a66d8' : 'transparent'}"><div style="width:${size}px;height:${size}px;padding:${pad}px;box-sizing:border-box">${inner.replace('<svg ', `<svg width="${size - 2 * pad}" height="${size - 2 * pad}" `)}</div></body></html>`);
  await page.screenshot({ path: out(file), omitBackground: !maskable, clip: { x: 0, y: 0, width: size, height: size } });
}
await render(192, 'icon-192.png');
await render(512, 'icon-512.png');
await render(512, 'icon-maskable-512.png', { maskable: true });
await render(180, 'apple-touch-icon.png', { rounded: false });
await browser.close();
console.log('Iconos generados');
