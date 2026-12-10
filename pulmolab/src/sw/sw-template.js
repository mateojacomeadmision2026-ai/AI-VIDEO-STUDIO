/* PulmoLab — Service Worker con precaché versionada. Generado en el build (vite.config.ts). */
const VERSION = __VERSION__;
const CACHE = `pulmolab-${VERSION}`;
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Descarga completa de recursos (código, datos, modelos GLB, iconos). Sin CDN externos.
    await cache.addAll(PRECACHE.map((p) => new Request(p, { cache: 'reload' })));
    // Primera instalación: activar de inmediato. Actualizaciones: esperar confirmación del usuario.
    const hasOld = (await caches.keys()).some((k) => k.startsWith('pulmolab-') && k !== CACHE);
    if (!hasOld) await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('pulmolab-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
  if (event.data === 'GET_VERSION') event.ports[0]?.postMessage({ version: VERSION, cache: CACHE, files: PRECACHE.length });
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // PulmoLab no usa recursos externos
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const shell = await cache.match('index.html');
      if (shell) return shell;
      return fetch(req);
    })());
    return;
  }
  if (url.pathname.endsWith('/version.json')) {
    // siempre intentar red para detectar versiones nuevas
    event.respondWith(fetch(req).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true, cacheName: CACHE });
    if (cached) return cached;
    try {
      const res = await fetch(req);
      return res;
    } catch (e) {
      const any = await caches.match(req, { ignoreSearch: true });
      if (any) return any;
      throw e;
    }
  })());
});
