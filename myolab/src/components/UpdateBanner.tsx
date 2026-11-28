import { useEffect, useState } from 'react';
import { onSw, applyUpdate, type SwState } from '../lib/sw-client';

export function UpdateBanner() {
  const [s, setS] = useState<SwState | null>(null);
  useEffect(() => onSw(setS), []);
  if (!s?.waiting) return null;
  return (
    <div className="no-print" role="alert" style={{ background: 'var(--blue)', color: '#fff', padding: '10px 16px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <span style={{ flex: 1 }}>Hay una nueva versión de MyoLab descargada.</span>
      <button className="btn small" onClick={applyUpdate}>Actualizar ahora</button>
    </div>
  );
}
