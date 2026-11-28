import { lazy, Suspense, useMemo, useState } from 'react';
import { DIAGRAMS, DIAGRAM_BY_ID } from '../atlas/diagrams';
import { DiagramView } from '../components/DiagramView';
import { FICHAS, getFicha, CATEGORIA_LABEL } from '../content';
import { useUser } from '../store';
import { navigate } from '../router';
import { webglAvailable, autoPrefers3D } from '../atlas/webgl';

const Atlas3D = lazy(() => import('../atlas/Atlas3D'));

function setQuery(patch: Record<string, string | null>, query: URLSearchParams) {
  const q = new URLSearchParams(query);
  for (const [k, v] of Object.entries(patch)) { if (v === null) q.delete(k); else q.set(k, v); }
  navigate(`#/atlas?${q.toString()}`);
}

export function AtlasPage({ query }: { query: URLSearchParams }) {
  const { settings, setSettings } = useUser();
  const gl = useMemo(() => webglAvailable(), []);
  const defaultMode = settings.viewer === '2d' || !gl ? '2d' : settings.viewer === '3d' ? '3d' : autoPrefers3D() ? '3d' : '2d';
  const mode = (query.get('vista') as '2d' | '3d' | null) ?? defaultMode;
  const dId = query.get('d') ?? 'atlas-anterior';
  const def = DIAGRAM_BY_ID.get(dId) ?? DIAGRAMS[0];
  const sel = query.get('sel');
  const [labels, setLabels] = useState(settings.labels);
  const selFicha = sel ? getFicha(sel) : undefined;
  const select = (id: string | null) => setQuery({ sel: id }, query);

  // Estructuras presentes en la vista actual (lista accesible alternativa al lienzo)
  const listIds = mode === '2d' ? [...new Set(def.regiones)] : FICHAS.filter((f) => f.modelo3d).map((f) => f.id);

  return (
    <div className="stack">
      <div className="row">
        <div className="seg-control" role="group" aria-label="Modo del atlas">
          <button aria-pressed={mode === '2d'} onClick={() => setQuery({ vista: '2d' }, query)}>Atlas 2D (ligero)</button>
          <button aria-pressed={mode === '3d'} disabled={!gl} onClick={() => setQuery({ vista: '3d' }, query)}>Atlas 3D</button>
        </div>
        {!gl && <span className="small muted">WebGL no disponible en este navegador: se usa el modo 2D.</span>}
        <span className="spacer" />
        {mode === '2d' && (
          <button className="chip" aria-pressed={labels} onClick={() => { setLabels(!labels); void setSettings({ labels: !labels }); }}>Etiquetas</button>
        )}
      </div>

      <div className="atlas-layout">
        <div className="stack">
          {mode === '2d' ? (
            <>
              <label className="field"><span>Diagrama</span>
                <select value={def.id} onChange={(e) => setQuery({ d: e.target.value, sel: null }, query)}>
                  {DIAGRAMS.map((d) => <option key={d.id} value={d.id}>{d.titulo}</option>)}
                </select>
              </label>
              <div className="card">
                <DiagramView def={def} selected={sel} onSelect={(id) => select(id === sel ? null : id)} showLabels={labels} />
                <p className="small muted" style={{ margin: '8px 0 0' }}>{def.descripcion} {def.nota ?? 'Esquema didáctico de elaboración propia; proporciones aproximadas.'}</p>
              </div>
            </>
          ) : (
            <Suspense fallback={<div className="viewer3d"><div className="loading">Cargando motor 3D…</div></div>}>
              <Atlas3D selectedId={sel} onSelect={select} />
            </Suspense>
          )}
        </div>
        <aside className="stack" aria-label="Estructura seleccionada">
          <div className="card">
            {selFicha ? (
              <>
                <span className="badge accent">{CATEGORIA_LABEL[selFicha.categoria]}</span>
                <h2 style={{ marginTop: 8 }}>{selFicha.nombre}</h2>
                {selFicha.latin && <p className="muted small"><i>{selFicha.latin}</i></p>}
                <p className="small">{selFicha.descripcion.slice(0, 280)}{selFicha.descripcion.length > 280 ? '…' : ''}</p>
                <a className="btn small" href={`#/ficha/${selFicha.id}`}>Ver ficha completa</a>
              </>
            ) : (
              <p className="muted" style={{ margin: 0 }}>Toca una estructura del {mode === '2d' ? 'diagrama' : 'modelo'} o elígela en la lista.</p>
            )}
          </div>
          <div className="card">
            <h3>Estructuras en esta vista</h3>
            <ul className="list panel-scroll">
              {listIds.map((id) => {
                const f = getFicha(id);
                if (!f) return null;
                return (
                  <li key={id}>
                    <button className="nav-item" aria-pressed={sel === id} style={sel === id ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : undefined} onClick={() => select(id)}>
                      {f.nombre}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
