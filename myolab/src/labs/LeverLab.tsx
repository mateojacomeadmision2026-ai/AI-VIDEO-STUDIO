import { useState } from 'react';
import { leverForce } from '../lib/physio';
import { Notice, PageTitle, Segmented } from '../components/ui';

const PRESETS = {
  3: { title: 'Clase 3 — flexión del codo (bíceps)', muscleArm: 4, loadArm: 35, muscleAngle: 90, loadAngle: 90, load: 50, note: 'Brazos de momento ilustrativos (cm), no medidos. Antebrazo a 90°, carga en la mano.' },
  1: { title: 'Clase 1 — extensión de la cabeza (atlantooccipital)', muscleArm: 5, loadArm: 3, muscleAngle: 90, loadAngle: 90, load: 50, note: 'Fulcro entre la fuerza (extensores posteriores) y la resistencia (peso de la cabeza por delante). Valores ilustrativos.' },
  2: { title: 'Clase 2 — ponerse de puntillas (descripción clásica)', muscleArm: 15, loadArm: 10, muscleAngle: 90, loadAngle: 90, load: 350, note: 'Ejemplo clásico de clase 2 (fulcro en las cabezas metatarsianas); su clasificación es debatida en biomecánica. Valores ilustrativos.' },
} as const;

export function LeverLab() {
  const [cls, setCls] = useState<1 | 2 | 3>(3);
  const p = PRESETS[cls];
  const [vals, setVals] = useState<{ muscleArm: number; loadArm: number; muscleAngle: number; loadAngle: number; load: number }>({ ...PRESETS[3] });
  const pick = (c: 1 | 2 | 3) => { setCls(c); setVals({ ...PRESETS[c] }); };
  const r = leverForce({ cls, load: vals.load, loadArm: vals.loadArm, muscleArm: vals.muscleArm, muscleAngle: vals.muscleAngle, loadAngle: vals.loadAngle });
  const num = (k: 'muscleArm' | 'loadArm' | 'muscleAngle' | 'loadAngle' | 'load', label: string, min: number, max: number, step = 1) => (
    <div className="field"><label htmlFor={k}>{label}: <strong>{vals[k]}</strong></label><input id={k} type="range" min={min} max={max} step={step} value={vals[k]} onChange={(e) => setVals((v) => ({ ...v, [k]: Number(e.target.value) }))} /></div>
  );
  // dibujo
  const W = 420, cy = 120;
  const scale = 300 / Math.max(vals.loadArm, vals.muscleArm, 1) / (cls === 1 ? 2 : 1);
  const fulX = cls === 1 ? W / 2 : 50;
  const loadX = cls === 1 ? fulX - vals.loadArm * scale : fulX + vals.loadArm * scale;
  const musX = fulX + vals.muscleArm * scale;
  return (
    <>
      <PageTitle title="Modelo de palanca" lead="Equilibrio estático: momento muscular = momento de la carga. Ajusta brazos de momento y ángulos." />
      <Segmented label="Clase de palanca" value={String(cls) as '1' | '2' | '3'} onChange={(v) => pick(Number(v) as 1 | 2 | 3)} options={[{ value: '1', label: 'Clase 1' }, { value: '2', label: 'Clase 2' }, { value: '3', label: 'Clase 3' }]} />
      <h2>{p.title}</h2>
      <div className="split">
        <div className="card">
          {num('load', 'Carga (N)', 0, 800, 5)}
          {num('loadArm', 'Brazo de la carga (cm)', 1, 60)}
          {num('muscleArm', 'Brazo del músculo (cm)', 1, 30)}
          {num('muscleAngle', 'Ángulo de tracción muscular (°)', 5, 90)}
          {num('loadAngle', 'Ángulo de la carga respecto al segmento (°)', 5, 90)}
        </div>
        <div className="stack">
          <div className="svgbox">
            <svg viewBox={`0 0 ${W} 200`} role="img" aria-label="Esquema de palanca">
              <title>Palanca esquemática</title>
              <line x1={Math.min(fulX, loadX, musX) - 10} y1={cy} x2={Math.max(fulX, loadX, musX) + 10} y2={cy} stroke="var(--fg)" strokeWidth={6} strokeLinecap="round" />
              <path d={`M${fulX - 12} ${cy + 26}l12-22 12 22z`} fill="var(--fg-3)" />
              <rect x={loadX - 12} y={cy + 6} width={24} height={24} fill="var(--l-pro)" />
              <line x1={loadX} y1={cy + 30} x2={loadX} y2={cy + 60} stroke="var(--l-pro)" strokeWidth={3} />
              <line x1={musX} y1={cy} x2={musX - 50 * Math.cos((vals.muscleAngle * Math.PI) / 180)} y2={cy - 70 * Math.sin((vals.muscleAngle * Math.PI) / 180)} stroke="var(--accent)" strokeWidth={4} />
              <text x={musX + 6} y={cy - 40} fontSize="12" fill="var(--accent)">F músculo</text>
              <text x={loadX} y={cy + 76} fontSize="12" textAnchor="middle" fill="var(--l-pro)">Carga</text>
              <text x={fulX} y={cy + 44} fontSize="12" textAnchor="middle" fill="var(--fg-3)">Fulcro</text>
            </svg>
          </div>
          <div className="card" data-testid="lever-result">
            <dl className="kv">
              <dt>Momento de la carga</dt><dd>{(r.loadTorque / 100).toFixed(1)} N·m</dd>
              <dt>Fuerza muscular necesaria</dt><dd><strong>{Number.isFinite(r.muscleForce) ? `${r.muscleForce.toFixed(0)} N` : '∞'}</strong></dd>
              <dt>Ventaja mecánica</dt><dd>{r.advantage.toFixed(2)} {r.advantage < 1 ? '(desventaja de fuerza, ganancia de velocidad y recorrido)' : '(ventaja de fuerza)'}</dd>
            </dl>
          </div>
        </div>
      </div>
      <Notice><strong>Supuestos explícitos:</strong> sistema estático (sin aceleración), segmento rígido y sin masa propia, una sola fuerza muscular, sin fricción articular ni co-contracción de antagonistas. {p.note} Resultados educativos, no estimaciones clínicas ni mediciones.</Notice>
    </>
  );
}
