import { test, expect, type Page } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';

const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
let server: Server; let root: string; let base: string;

test.beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), 'myolab-pwa-'));
  cpSync('dist', root, { recursive: true });
  server = createServer((req, res) => {
    const url = new URL(req.url!, 'http://x');
    let p = join(root, decodeURIComponent(url.pathname));
    if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    if (!existsSync(p)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(readFileSync(p));
  });
  await new Promise<void>((r) => server.listen(4180, r));
  base = 'http://localhost:4180/';
});
test.afterAll(() => server?.close());

async function waitOfflineReady(page: Page) {
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20_000 });
  return page.waitForFunction(() => new Promise((resolve) => {
    const ch = new MessageChannel();
    ch.port1.onmessage = (e) => resolve(e.data?.complete ? e.data : false);
    navigator.serviceWorker.controller!.postMessage({ type: 'GET_VERSION' }, [ch.port2]);
  }), null, { timeout: 20_000, polling: 300 }).then((h) => h.jsonValue() as Promise<{ version: string; cached: number; expected: number }>);
}

test('instala recursos y funciona en modo avión (recarga incluida)', async ({ page, context }) => {
  await page.goto(base);
  await expect(page.getByRole('heading', { level: 1, name: 'MyoLab' })).toBeVisible();
  const info = await waitOfflineReady(page);
  const build = JSON.parse(readFileSync(join(root, 'build-info.json'), 'utf8'));
  expect(info.version).toBe(build.version);
  expect(info.cached).toBeGreaterThanOrEqual(info.expected);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'MyoLab' })).toBeVisible();
  await page.goto(base + '#/musculo/deltoides');
  await expect(page.getByRole('heading', { level: 1, name: 'Deltoides' })).toBeVisible();
  // módulo 3D diferido servido desde la caché sin red
  await page.goto(base + '#/labs/sarcomero');
  await page.getByRole('button', { name: 'Esquema 3D' }).click();
  await expect(page.locator('canvas')).toHaveCount(1, { timeout: 10_000 });
  await page.goto(base + '#/atlas3d');
  await expect(page.getByRole('heading', { level: 1, name: 'Atlas 3D' })).toBeVisible();
  // manifiesto e iconos disponibles sin red
  const manifest = await page.evaluate(async () => (await fetch('./manifest.webmanifest')).json());
  expect(manifest.scope).toBe('./');
  expect(manifest.start_url).toBe('./#/');
  expect(manifest.display).toBe('standalone');
  for (const icon of manifest.icons) expect(await page.evaluate(async (s) => (await fetch(s)).ok, icon.src), icon.src).toBe(true);
  // una URL de navegación profunda abre la app sin red
  const p2 = await context.newPage();
  await p2.goto(base + '?desde=marcador#/glosario');
  await expect(p2.getByRole('heading', { level: 1, name: 'Glosario' })).toBeVisible();
  await context.setOffline(false);
});

test('actualización de caché versionada sin borrar cachés ajenas ni datos', async ({ page }) => {
  await page.goto(base + '#/musculo/soleo');
  await page.getByRole('button', { name: 'Añadir a favoritos' }).click();
  const before = await waitOfflineReady(page);
  await page.evaluate(async () => { const c = await caches.open('otra-app-v1'); await c.put('/x', new Response('x')); });

  // publicar una "nueva versión" del Service Worker
  const swPath = join(root, 'sw.js');
  writeFileSync(swPath, readFileSync(swPath, 'utf8').replace(`const VERSION = "${before.version}"`, "const VERSION = 'v-prueba-2'"));
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r!.update(); });
  await expect(page.getByText('Hay una nueva versión de MyoLab descargada.')).toBeVisible({ timeout: 20_000 });
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Actualizar ahora' }).click()]);
  const after = await waitOfflineReady(page);
  expect(after.version).toBe('v-prueba-2');
  const keys: string[] = await page.evaluate(() => caches.keys());
  expect(keys).toContain('myolab-v-prueba-2');
  expect(keys).not.toContain(`myolab-${before.version}`);
  expect(keys).toContain('otra-app-v1');
  await page.goto(base + '#/estudio');
  await expect(page.getByRole('link', { name: 'Sóleo' })).toBeVisible();
});
