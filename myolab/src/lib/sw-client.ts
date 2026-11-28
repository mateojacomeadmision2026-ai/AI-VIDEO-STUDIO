/** Registro del Service Worker propio y gestión de actualizaciones (sin librerías externas). */
type Listener = (s: SwState) => void;
export interface SwState { supported: boolean; registered: boolean; waiting: boolean; offlineReady: boolean; version?: string; error?: string }
let state: SwState = { supported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator, registered: false, waiting: false, offlineReady: false };
const listeners = new Set<Listener>();
let reg: ServiceWorkerRegistration | null = null;
const set = (p: Partial<SwState>) => { state = { ...state, ...p }; listeners.forEach((l) => l(state)); };
export const swState = () => state;
export function onSw(l: Listener) { listeners.add(l); l(state); return () => { listeners.delete(l); }; }

async function askVersion(sw: ServiceWorker | null) {
  if (!sw) return;
  const ch = new MessageChannel();
  ch.port1.onmessage = (e) => set({ version: e.data?.version, offlineReady: !!e.data?.complete });
  sw.postMessage({ type: 'GET_VERSION' }, [ch.port2]);
}

export function registerSW() {
  if (!state.supported || import.meta.env.DEV) return;
  window.addEventListener('load', async () => {
    try {
      reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      set({ registered: true });
      if (reg.waiting && navigator.serviceWorker.controller) set({ waiting: true });
      reg.addEventListener('updatefound', () => {
        const nw = reg!.installing;
        nw?.addEventListener('statechange', () => {
          if (nw.state === 'installed') {
            if (navigator.serviceWorker.controller) set({ waiting: true });
            else { set({ offlineReady: true }); void askVersion(nw); }
          }
        });
      });
      await navigator.serviceWorker.ready;
      void askVersion(navigator.serviceWorker.controller ?? reg.active);
    } catch (e) { set({ error: e instanceof Error ? e.message : String(e) }); }
  });
  // Recarga solo cuando el usuario pidió aplicar una actualización (no en la primera instalación).
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!updateRequested || refreshing) { void askVersion(navigator.serviceWorker.controller); return; }
    refreshing = true; location.reload();
  });
}

export async function checkForUpdate(): Promise<boolean> {
  if (!reg) return false;
  await reg.update();
  return !!reg.waiting || !!reg.installing;
}
let updateRequested = false;
export function applyUpdate() { updateRequested = true; reg?.waiting?.postMessage({ type: 'SKIP_WAITING' }); }
export function refreshVersion() { void askVersion(navigator.serviceWorker?.controller ?? reg?.active ?? null); }
