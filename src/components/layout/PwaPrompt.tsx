import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '../ui/primitives';
import { toast } from '@/store/toast';

/** Aviso de actualización y de disponibilidad sin conexión del service worker. */
export function PwaPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  // El aviso de «listo sin conexión» es informativo: se muestra como notificación breve
  // para no tapar controles de la página.
  useEffect(() => {
    if (!offlineReady) return;
    toast('TimeAtlas ya está guardado en este dispositivo y funciona sin conexión.', 'success');
    setOfflineReady(false);
  }, [offlineReady, setOfflineReady]);
  if (!needRefresh) return null;
  return (
    <div role="alertdialog" aria-label="Estado de la aplicación" className="glass fixed bottom-24 right-4 z-[65] max-w-sm rounded-3xl p-4 shadow-float lg:bottom-6">
      <p className="text-sm text-ink">
        Hay una nueva versión de TimeAtlas disponible.
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <Button size="sm" variant="primary" onClick={() => updateServiceWorker(true)}>Actualizar</Button>
        <Button size="sm" onClick={() => setNeedRefresh(false)}>Más tarde</Button>
      </div>
    </div>
  );
}
