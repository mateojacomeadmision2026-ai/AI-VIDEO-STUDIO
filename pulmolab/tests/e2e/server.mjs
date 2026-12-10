// Servidor estático para pruebas e2e: sirve dist/ y permite simular una nueva versión
// del Service Worker (GET /__bump) para probar la actualización de caché.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = new URL('../../dist/', import.meta.url).pathname;
const port = Number(process.env.PORT ?? 4180);
let bump = 0;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/__bump') { bump++; res.end(String(bump)); return; }
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^\/+/, '');
  if (!path || path.endsWith('/')) path += 'index.html';
  try {
    let body = await readFile(join(root, path));
    if (path === 'sw.js' && bump) body = Buffer.from(body.toString().replace(/const VERSION = "([^"]+)"/, `const VERSION = "$1-b${bump}"`));
    res.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('404');
  }
}).listen(port, () => console.log(`e2e server on ${port}`));
