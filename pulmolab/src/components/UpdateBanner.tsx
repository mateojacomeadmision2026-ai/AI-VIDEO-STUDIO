import { useEffect, useState } from 'react';
import { applyUpdate, markUpdateAccepted, onSWChange, updateAvailable } from '../sw/register';

export function UpdateBanner() {
  const [avail, setAvail] = useState(updateAvailable());
  useEffect(() => onSWChange(() => setAvail(updateAvailable())), []);
  if (!avail) return null;
  return (
    <div className="notice info no-print" role="status" style={{ margin: '12px 16px 0' }}>
      <div className="row">
        <span><strong>Nueva versión disponible.</strong> Tus notas y progreso se conservan.</span>
        <span className="spacer" />
        <button className="btn small" onClick={() => { markUpdateAccepted(); applyUpdate(); }}>Actualizar ahora</button>
      </div>
    </div>
  );
}
