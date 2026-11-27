/// <reference lib="webworker" />
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { setCacheNameDetails } from 'workbox-core';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<{ url: string; revision: string | null }> };
declare const __APP_VERSION__: string;

// Caché propia y versionada: "neurolab-precache-<versión>".
const VERSION = __APP_VERSION__;
setCacheNameDetails({ prefix: 'neurolab', suffix: VERSION, precache: 'precache', runtime: 'runtime' });

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Navegaciones (modo avión) → index.html precacheado.
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith('neurolab-') && !k.endsWith(VERSION))
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data && event.data.type === 'GET_VERSION') event.ports[0]?.postMessage(VERSION);
});
