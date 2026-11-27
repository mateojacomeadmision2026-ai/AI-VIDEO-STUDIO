// Servidor estático mínimo para pruebas e2e. Sirve dist/ y permite cambiar a dist-next/ (simula un despliegue)
// mediante GET /__switch?to=next|current. Sin dependencias.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 4173);
let current = join(root, 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };

createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://x');
  if (url.pathname === '/__switch') {
    current = join(root, url.searchParams.get('to') === 'next' ? 'dist-next' : 'dist');
    res.writeHead(200, { 'content-type': 'text/plain' }).end('ok ' + current);
    return;
  }
  let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  if (p.endsWith('/')) p += 'index.html';
  const file = join(current, p);
  try {
    const s = await stat(file);
    if (!s.isFile()) throw new Error('no');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': p.endsWith('sw.js') || p.endsWith('.html') ? 'no-cache' : 'public, max-age=0' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }
}).listen(PORT, () => console.log(`NeuroLab en http://localhost:${PORT}`));
