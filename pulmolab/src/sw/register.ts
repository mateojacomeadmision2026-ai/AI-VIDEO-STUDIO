type Listener = () => void;
let waiting: ServiceWorker | null = null;
let registration: ServiceWorkerRegistration | null = null;
const listeners = new Set<Listener>();
const emit = () => listeners.forEach((l) => l());

export function onSWChange(l: Listener): () => void { listeners.add(l); return () => listeners.delete(l); }
export function updateAvailable(): boolean { return waiting !== null; }
export function swSupported(): boolean { return typeof navigator !== 'undefined' && 'serviceWorker' in navigator; }

export function applyUpdate(): void {
  if (!waiting) return;
  waiting.postMessage('SKIP_WAITING');
}

export async function checkForUpdate(): Promise<boolean> {
  if (!registration) return false;
  await registration.update();
  return !!registration.waiting || !!registration.installing;
}

export async function swInfo(): Promise<{ version: string; cache: string; files: number } | null> {
  const ctrl = navigator.serviceWorker?.controller;
  if (!ctrl) return null;
  return new Promise((resolve) => {
    const ch = new MessageChannel();
    const t = setTimeout(() => resolve(null), 1500);
    ch.port1.onmessage = (e) => { clearTimeout(t); resolve(e.data); };
    ctrl.postMessage('GET_VERSION', [ch.port2]);
  });
}

export async function offlineReadiness(): Promise<{ cached: number; expected: number } | null> {
  const info = await swInfo();
  if (!info || typeof caches === 'undefined') return null;
  const c = await caches.open(info.cache);
  const keys = await c.keys();
  return { cached: keys.length, expected: info.files };
}

export function registerSW(): void {
  if (!swSupported() || !import.meta.env.PROD) return;
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    // Solo recargar si había una versión anterior controlando la página (actualización aceptada)
    if (sessionStorage.getItem('pulmolab-sw-update') === '1') {
      refreshing = true;
      sessionStorage.removeItem('pulmolab-sw-update');
      location.reload();
    }
  });
  window.addEventListener('load', async () => {
    try {
      registration = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      const track = (sw: ServiceWorker | null) => {
        if (!sw) return;
        sw.addEventListener('statechange', () => {
          if (sw.state === 'installed' && navigator.serviceWorker.controller) { waiting = sw; emit(); }
        });
      };
      if (registration.waiting && navigator.serviceWorker.controller) { waiting = registration.waiting; emit(); }
      track(registration.installing);
      registration.addEventListener('updatefound', () => track(registration!.installing));
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') registration?.update().catch(() => {}); });
    } catch (e) {
      console.warn('No se pudo registrar el Service Worker', e);
    }
  });
}

export function markUpdateAccepted(): void { sessionStorage.setItem('pulmolab-sw-update', '1'); }
