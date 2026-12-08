/** Sustituto de virtual:pwa-register/react para el visor de artefactos (sin service worker). */
type Pair = [boolean, (v: boolean) => void];
const noop = () => undefined;
export function useRegisterSW(): { offlineReady: Pair; needRefresh: Pair; updateServiceWorker: (reload?: boolean) => Promise<void> } {
  return { offlineReady: [false, noop], needRefresh: [false, noop], updateServiceWorker: async () => undefined };
}
