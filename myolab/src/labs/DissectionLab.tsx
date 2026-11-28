import { useState } from 'react';
import { muscles, regions } from '../data';
import { LayerBadge, Notice, PageTitle } from '../components/ui';

const PLANES = [
  { id: 'piel', es: 'Piel y tejido subcutáneo', color: 'var(--l-int)' },
  { id: 'fascia', es: 'Fascia profunda', color: 'var(--fg-3)' },
  { id: 'superficial', es: 'Plano muscular superficial', color: 'var(--l-sup)' },
  { id: 'intermedio', es: 'Plano muscular intermedio', color: 'var(--l-int)' },
  { id: 'profundo', es: 'Plano muscular profundo', color: 'var(--l-pro)' },
  { id: 'hueso', es: 'Esqueleto / pared visceral', color: 'var(--fg-2)' },
] as const;

export function DissectionLab() {
  const [region, setRegion] = useState('miembro-superior');
  const [depth, setDepth] = useState(2);
  const r = regions.find((x) => x.id === region)!;
  const visiblePlane = PLANES[depth];
  const byLayer = (l: string) => muscles.filter((m) => m.region === region && m.layer === l);
  return (
    <>
      <PageTitle title="Disección por planos" lead="Retira capas con el control deslizante. Representación esquemática por capas, no una imagen de disección real." />
      <div className="toolbar">
        <label className="lbl" htmlFor="dreg">Región</label>
        <select id="dreg" value={region} onChange={(e) => setRegion(e.target.value)} style={{ maxWidth: 360 }}>{regions.map((x) => <option key={x.id} value={x.id}>{x.es}</option>)}</select>
      </div>
      <div className="card">
        <label className="lbl" htmlFor="depth">Profundidad: <strong>{visiblePlane.es}</strong></label>
        <input id="depth" type="range" min={0} max={PLANES.length - 1} value={depth} onChange={(e) => setDepth(Number(e.target.value))} aria-valuetext={visiblePlane.es} />
      </div>
      <div className="split" style={{ marginTop: 12 }}>
        <div className="svgbox">
          <svg viewBox="0 0 300 330" role="img" aria-label={`Corte esquemático por capas, capa visible: ${visiblePlane.es}`}>
            <title>Capas de superficial a profundo (esquema)</title>
            {PLANES.map((p, i) => {
              const removed = i < depth;
              return (
                <g key={p.id} style={{ transition: 'opacity .4s, transform .4s' }} opacity={removed ? 0.12 : 1} transform={removed ? `translate(${-12} 0)` : undefined}>
                  <rect x={20 + i * 6} y={20 + i * 48} width={260 - i * 12} height={44} rx={10} fill={`color-mix(in srgb, ${p.color} ${i === depth ? 40 : 18}%, var(--bg-soft))`} stroke={i === depth ? 'var(--accent)' : p.color} strokeWidth={i === depth ? 3 : 1} />
                  <text x={150} y={47 + i * 48} textAnchor="middle" fontSize="13" fill="var(--fg)">{p.es}{removed ? ' (retirado)' : ''}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="stack">
          <h2 style={{ margin: 0 }}>{r.es}</h2>
          {depth <= 1 && <p className="muted">Retira la piel y la fascia para ver los músculos. {depth === 1 && 'La fascia profunda delimita compartimentos con inervación y función comunes.'}</p>}
          {(['superficial', 'intermedio', 'profundo'] as const).map((l, k) => {
            const items = byLayer(l);
            const shown = depth >= 2 + k;
            const exposed = depth === 2 + k;
            return (
              <section key={l} className="card" aria-hidden={!shown} style={{ opacity: shown ? 1 : 0.35 }}>
                <h3 style={{ marginTop: 0 }}><LayerBadge layer={l} /> {exposed ? 'Expuesto ahora' : shown ? 'Retirado (visto antes)' : 'Aún cubierto'}</h3>
                {shown ? (items.length ? <ul className="pill-list">{items.map((m) => <li key={m.id}><a className="pill" href={`#/musculo/${m.id}`}>{m.es}</a></li>)}</ul> : <p className="muted small">Sin músculos registrados en este plano.</p>) : <p className="muted small">{items.length} músculo(s) ocultos.</p>}
              </section>
            );
          })}
          {depth === PLANES.length - 1 && <p className="muted">Plano óseo/visceral alcanzado: se ven los puntos de origen e inserción de la región.</p>}
        </div>
      </div>
      <Notice>La asignación de planos es didáctica y aproximada; en algunas regiones un mismo músculo es superficial en un punto y profundo en otro.</Notice>
    </>
  );
}
