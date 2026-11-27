import { lazy, Suspense } from 'react';
import { PageHead } from '../components/common';
import { useSettings } from '../lib/settings';

const Viewer3D = lazy(() => import('../atlas3d/Viewer3D'));

export function Atlas3DPage() {
  const { settings, update } = useSettings();
  return (
    <div>
      <PageHead title="Atlas 3D" sub="Rota, acerca, selecciona, aísla, ajusta la transparencia, activa capas y aplica cortes." >
        <a className="btn small" href="#/atlas">Ver en 2D</a>
      </PageHead>
      {settings.lite2d ? (
        <div className="card stack" style={{ maxWidth: 560 }}>
          <p>El <strong>modo 2D ligero</strong> está activado: el visor 3D (Three.js) no se descarga ni se ejecuta, para ahorrar batería y memoria.</p>
          <div className="row">
            <a className="btn primary" href="#/atlas">Abrir Atlas 2D</a>
            <button className="btn" onClick={() => update({ lite2d: false })}>Desactivar modo ligero y cargar 3D</button>
          </div>
        </div>
      ) : (
        <Suspense fallback={<div className="viewer3d" style={{ display: 'grid', placeItems: 'center' }}><span className="muted">Cargando visor 3D…</span></div>}>
          <Viewer3D />
        </Suspense>
      )}
    </div>
  );
}
