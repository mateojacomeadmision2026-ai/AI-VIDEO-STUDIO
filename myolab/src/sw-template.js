/* MyoLab Service Worker propio. La versión y la lista de precarga se inyectan en el build (vite.config.ts). */
const VERSION = '__VERSION__';
const PREFIX = 'myolab-';
const CACHE = `${PREFIX}${VERSION}`;
const PRECACHE = __PRECACHE__;
const BASE = new URL('./', self.location).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // descarga en lotes para no saturar conexiones lentas
    for (let i = 0; i < PRECACHE.length; i += 8) {
      await cache.addAll(PRECACHE.slice(i, i + 8).map((p) => new Request(new URL(p, BASE).href, { cache: 'reload' })));
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // solo borra cachés propias de MyoLab de versiones anteriores
    await Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data?.type === 'GET_VERSION') {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      const keys = await cache.keys();
      event.ports[0]?.postMessage({ version: VERSION, cached: keys.length, expected: PRECACHE.length, complete: keys.length >= PRECACHE.length });
    })());
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(BASE)) return;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(new URL('index.html', BASE).href);
      if (cached) return cached;
      try { return await fetch(req); } catch { return new Response('<h1>MyoLab sin conexión</h1><p>Abre la app con conexión una vez para descargar los recursos.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 }); }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch {
      return new Response('', { status: 504, statusText: 'Sin conexión y recurso no almacenado' });
    }
  })());
});
