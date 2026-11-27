import { useEffect, useState } from 'react';
import { applyUpdate, dismiss, subscribePwa } from '../lib/pwa';

export function UpdateBanner() {
  const [s, setS] = useState({ needRefresh: false, offlineReady: false });
  useEffect(() => subscribePwa(setS), []);
  useEffect(() => {
    if (!s.offlineReady || s.needRefresh) return;
    const t = setTimeout(dismiss, 6000);
    return () => clearTimeout(t);
  }, [s.offlineReady, s.needRefresh]);
  if (!s.needRefresh && !s.offlineReady) return null;
  return (
    <div className="content" style={{ paddingBottom: 0 }}>
      <div className={`notice ${s.needRefresh ? 'info' : 'ok'}`} role="status" data-testid="pwa-banner">
        <span style={{ flex: 1 }}>{s.needRefresh ? 'Hay una nueva versión de NeuroLab disponible.' : 'NeuroLab está lista para usarse sin conexión.'}</span>
        {s.needRefresh ? <button className="btn small primary" onClick={() => void applyUpdate()}>Actualizar</button> : null}
        <button className="btn small" onClick={dismiss}>Cerrar</button>
      </div>
    </div>
  );
}
