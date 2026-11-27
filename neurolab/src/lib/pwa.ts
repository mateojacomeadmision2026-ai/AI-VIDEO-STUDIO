// Registro del Service Worker propio y estado de actualización.
import { registerSW } from 'virtual:pwa-register';

type State = { needRefresh: boolean; offlineReady: boolean };
let state: State = { needRefresh: false, offlineReady: false };
const subs = new Set<(s: State) => void>();
let updateFn: ((reload?: boolean) => Promise<void>) | null = null;
let registration: ServiceWorkerRegistration | undefined;

function set(p: Partial<State>) {
  state = { ...state, ...p };
  subs.forEach((f) => f(state));
}

export function initPwa() {
  if (!('serviceWorker' in navigator)) return;
  updateFn = registerSW({
    immediate: true,
    onNeedRefresh: () => set({ needRefresh: true }),
    onOfflineReady: () => set({ offlineReady: true }),
    onRegisteredSW: (_url, reg) => {
      registration = reg;
      // Comprueba actualizaciones cada hora mientras la app está abierta.
      if (reg) setInterval(() => void reg.update(), 60 * 60 * 1000);
    },
  });
}

export function subscribePwa(f: (s: State) => void) {
  subs.add(f);
  f(state);
  return () => {
    subs.delete(f);
  };
}

export async function applyUpdate() {
  // Recarga en cuanto el nuevo SW toma el control (workbox-window no siempre emite «controlling»
  // cuando la actualización se detecta con registration.update()).
  navigator.serviceWorker?.addEventListener('controllerchange', () => window.location.reload(), { once: true });
  await updateFn?.(true);
  setTimeout(() => window.location.reload(), 4000);
}

export async function checkForUpdate() {
  await registration?.update();
}

export function dismiss() {
  set({ needRefresh: false, offlineReady: false });
}
