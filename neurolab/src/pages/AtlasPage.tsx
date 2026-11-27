import { useEffect, useMemo, useState } from 'react';
import { VIEWS, viewById, type Shape } from '../diagrams/views';
import { Schematic } from '../components/Schematic';
import { PageHead, SchematicNote } from '../components/common';
import { fichaById, KIND_LABEL } from '../lib/content';
import { put } from '../lib/db';

export function FichaSummary({ id, extra }: { id: string; extra?: string }) {
  const f = fichaById.get(id);
  if (!f) return <p className="muted">Ficha pendiente.</p>;
  return (
    <div className="stack fade-in">
      <div>
        <span className="chip accent">{KIND_LABEL[f.kind]}</span>
        <h2 style={{ marginTop: 8 }}>{f.nameEs}</h2>
        {f.nameLa ? <p className="muted"><em>{f.nameLa}</em></p> : null}
        {extra ? <p className="tiny">{extra}</p> : null}
      </div>
      <p>{f.description}</p>
      {f.function ? (
        <p>
          <strong>Función.</strong> {f.function}
        </p>
      ) : null}
      {f.clinical ? (
        <p>
          <strong>Correlación clínica.</strong> {f.clinical}
        </p>
      ) : null}
      <a className="btn primary" href={`#/ficha/${f.id}`}>Abrir ficha completa</a>
    </div>
  );
}

export function AtlasPage({ initialView = 'lateral', lab = false }: { initialView?: string; lab?: boolean }) {
  const [viewId, setViewId] = useState(initialView);
  const view = viewById.get(viewId) ?? VIEWS[0];
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Shape | null>(null);
  const [labels, setLabels] = useState(true);
  const [isolate, setIsolate] = useState(false);

  useEffect(() => {
    setHidden(new Set());
    setSelected(null);
    setIsolate(false);
  }, [viewId]);
  useEffect(() => {
    if (lab) void put('progress', { id: 'lab:cortes', kind: 'lab', done: true, at: Date.now() });
  }, [lab]);
  // Si se oculta la capa de la estructura seleccionada, se deselecciona.
  useEffect(() => {
    if (selected && hidden.has(selected.layer)) setSelected(null);
  }, [hidden, selected]);

  const focus = useMemo(() => (isolate && selected ? new Set([selected.id]) : null), [isolate, selected]);
  const planes = VIEWS.filter((v) => ['sagital', 'axial', 'coronal'].includes(v.plane));
  const otherViews = VIEWS.filter((v) => !['sagital', 'axial', 'coronal'].includes(v.plane));

  return (
    <div>
      <PageHead
        title={lab ? 'Laboratorio de cortes' : 'Atlas 2D'}
        sub={lab ? 'Cambia de plano, activa capas y selecciona estructuras.' : 'Esquemas por planos y capas. Toca una estructura para ver su ficha.'}
        crumb={lab ? { label: 'Laboratorios', to: '#/labs' } : undefined}
      >
        {!lab ? <a className="btn small" href="#/atlas3d">Ver en 3D</a> : null}
      </PageHead>
      <div className="row" style={{ marginBottom: 12 }}>
        <div className="seg" role="group" aria-label="Plano de corte">
          {planes.map((v) => (
            <button key={v.id} aria-pressed={v.id === viewId} onClick={() => setViewId(v.id)}>
              {v.plane === 'sagital' ? 'Sagital' : v.plane === 'axial' ? 'Axial' : 'Coronal'}
            </button>
          ))}
        </div>
        <div className="seg" role="group" aria-label="Otras vistas">
          {otherViews.map((v) => (
            <button key={v.id} aria-pressed={v.id === viewId} onClick={() => setViewId(v.id)}>
              {v.id === 'lateral' ? 'Lateral' : 'Médula'}
            </button>
          ))}
        </div>
      </div>
      <div className="split">
        <div className="stack">
          <Schematic view={view} hiddenLayers={hidden} selectedId={selected?.id} onSelect={setSelected} showLabels={labels} focusIds={focus} />
          <p className="tiny">{view.note}</p>
        </div>
        <div className="stack sticky">
          <div className="card">
            <h3>Capas</h3>
            <div className="stack" style={{ gap: 0 }} role="group" aria-label="Capas visibles">
              {view.layers.map((l) => (
                <label key={l.id} className="switch">
                  <input
                    type="checkbox"
                    checked={!hidden.has(l.id)}
                    onChange={(e) => {
                      const n = new Set(hidden);
                      if (e.target.checked) n.delete(l.id);
                      else n.add(l.id);
                      setHidden(n);
                    }}
                    data-layer-toggle={l.id}
                  />
                  {l.label}
                </label>
              ))}
              <label className="switch">
                <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} />
                Etiquetas
              </label>
              <label className="switch">
                <input type="checkbox" checked={isolate} disabled={!selected} onChange={(e) => setIsolate(e.target.checked)} />
                Aislar selección
              </label>
            </div>
          </div>
          <div className="card" aria-live="polite">
            {selected?.ficha ? <FichaSummary id={selected.ficha} extra={`Seleccionado: ${selected.label}`} /> : <p className="muted">Selecciona una estructura del esquema (también con Tab + Intro).</p>}
          </div>
          <SchematicNote />
        </div>
      </div>
    </div>
  );
}
