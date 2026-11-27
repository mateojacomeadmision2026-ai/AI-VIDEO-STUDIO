import { useState } from 'react';
import { tractById } from '../lib/content';
import { deficitSide, type Side } from '../lib/lesion';
import { SchematicNote } from '../components/common';

interface LabTract {
  id: string;
  short: string;
  dir: 'up' | 'down';
  D: number; // nivel de decusación (escala del motor)
  start: number;
  end: number;
  endLabel: string;
  startLabel: string;
  deficit: string;
}

const LEVELS: { id: string; label: string; L: number }[] = [
  { id: 'corteza', label: 'Corteza', L: 0 },
  { id: 'capsula', label: 'Cápsula interna', L: 1 },
  { id: 'mesencefalo', label: 'Mesencéfalo', L: 2 },
  { id: 'protuberancia', label: 'Protuberancia', L: 3 },
  { id: 'bulbo', label: 'Bulbo (rostral)', L: 4 },
  { id: 'c6', label: 'Médula C6', L: 16 },
  { id: 't8', label: 'Médula T8', L: 26 },
];

const TRACTS: LabTract[] = [
  { id: 'via.columna-dorsal-lemnisco-medial', short: 'Columna dorsal–lemnisco medial', dir: 'up', D: 4.4, start: 34, end: 0, startLabel: 'Pie (vibración)', endLabel: 'Giro poscentral', deficit: 'vibración y propiocepción' },
  { id: 'via.espinotalamica', short: 'Espinotalámica', dir: 'up', D: 32, start: 34, end: 0, startLabel: 'Pie (dolor)', endLabel: 'Giro poscentral', deficit: 'dolor y temperatura' },
  { id: 'via.corticoespinal-lateral', short: 'Corticoespinal lateral', dir: 'down', D: 4.6, start: 0, end: 34, startLabel: 'Giro precentral', endLabel: 'Músculos del pie', deficit: 'fuerza (motoneurona superior)' },
  { id: 'via.espinocerebelosa-posterior', short: 'Espinocerebelosa posterior', dir: 'up', D: -Infinity, start: 34, end: 4, startLabel: 'Pierna (propiocepción)', endLabel: 'Cerebelo', deficit: 'coordinación (ataxia)' },
];

const Y: [number, number][] = [
  [0, 40], [1, 78], [2, 125], [3, 168], [4, 206], [4.4, 222], [4.6, 236], [16, 262], [26, 292], [32, 318], [34, 340],
];
function y(L: number): number {
  if (!isFinite(L)) return L > 0 ? 400 : -40;
  for (let i = 0; i < Y.length - 1; i++) {
    const [a, ya] = Y[i];
    const [b, yb] = Y[i + 1];
    if (L >= a && L <= b) return ya + ((L - a) / (b - a)) * (yb - ya);
  }
  return Y[Y.length - 1][1];
}
// Convención: lado DERECHO del paciente a la izquierda del observador.
const X: Record<Side, number> = { der: 140, izq: 260 };
const other = (s: Side): Side => (s === 'izq' ? 'der' : 'izq');

/** Lado por el que discurre la vía a un nivel dado, para un origen periférico/cortical en `origin`. */
export function pathSide(t: LabTract, bodySide: Side, L: number): Side {
  // Para el cuerpo: si L está en el lado periférico de la decusación (L > D), la vía está en el lado del cuerpo.
  return L > t.D ? bodySide : other(bodySide);
}

export function PathwaysLab() {
  const [tid, setTid] = useState(TRACTS[0].id);
  const [body, setBody] = useState<Side>('izq');
  const [lesion, setLesion] = useState<{ level: string; side: Side } | null>(null);
  const t = TRACTS.find((x) => x.id === tid)!;
  const tract = tractById.get(t.id)!;

  const lo = Math.min(t.start, t.end);
  const hi = Math.max(t.start, t.end);
  // Trazado: tramo en el lado del cuerpo (caudal a D) y tramo cruzado (rostral a D).
  const pts: string[] = [];
  const bodyX = X[body];
  const crossX = X[other(body)];
  if (isFinite(t.D) && t.D > lo && t.D < hi) {
    pts.push(`M ${bodyX} ${y(hi)}`, `L ${bodyX} ${y(t.D) + 6}`, `L ${crossX} ${y(t.D) - 6}`, `L ${crossX} ${y(lo)}`);
  } else {
    const sideX = isFinite(t.D) && t.D >= hi ? crossX : bodyX;
    pts.push(`M ${sideX} ${y(hi)}`, `L ${sideX} ${y(lo)}`);
  }
  const d = pts.join(' ');
  const color = t.dir === 'up' ? 'var(--s-tract-a)' : 'var(--s-tract-d)';

  let result: { hit: boolean; text: string } | null = null;
  if (lesion) {
    const lv = LEVELS.find((l) => l.id === lesion.level)!;
    const inRange = lv.L >= lo && lv.L <= hi;
    const sideHere = pathSide(t, body, lv.L);
    if (!inRange) result = { hit: false, text: `A nivel de ${lv.label.toLowerCase()} esta vía no está presente (va de ${t.startLabel.toLowerCase()} a ${t.endLabel.toLowerCase()}).` };
    else if (sideHere !== lesion.side) result = { hit: false, text: `A nivel de ${lv.label.toLowerCase()} la vía de este estímulo discurre por el lado ${sideHere === 'izq' ? 'izquierdo' : 'derecho'}: la lesión ${lesion.side === 'izq' ? 'izquierda' : 'derecha'} no la interrumpe.` };
    else {
      const ds = deficitSide(lesion.side, lv.L, t.D);
      result = { hit: true, text: `Vía interrumpida. Déficit de ${t.deficit} en el hemicuerpo ${ds === 'izq' ? 'IZQUIERDO' : 'DERECHO'} (${ds === lesion.side ? 'ipsilateral' : 'contralateral'} a la lesión), ${isFinite(t.D) ? `porque la lesión está ${lv.L > t.D ? 'por debajo' : 'por encima'} de la decusación (${tract.decussation.structure.toLowerCase()}).` : 'porque esta vía no decusa.'}` };
    }
  }

  return (
    <div className="split">
      <div className="stack">
        <div className="seg" role="group" aria-label="Vía">
          {TRACTS.map((x) => <button key={x.id} aria-pressed={x.id === tid} onClick={() => { setTid(x.id); setLesion(null); }}>{x.short}</button>)}
        </div>
        <div className="schematic-wrap">
          <svg viewBox="0 0 400 360" className="schematic" role="img" aria-label={`Esquema de la ${t.short} con su decusación. ${result ? result.text : ''}`}>
            <line x1="200" y1="20" x2="200" y2="355" stroke="var(--sep)" strokeDasharray="3 4" />
            {LEVELS.map((l) => (
              <g key={l.id}>
                <line x1="90" x2="310" y1={y(l.L)} y2={y(l.L)} stroke="var(--sep)" />
                <text x="316" y={y(l.L) + 3} className="axis">{l.label}</text>
              </g>
            ))}
            <text x="316" y={y(34) + 3} className="axis">Médula L4</text>
            <line x1="90" x2="310" y1={y(34)} y2={y(34)} stroke="var(--sep)" />
            {isFinite(t.D) ? <text x="200" y={y(t.D) - 10} textAnchor="middle" className="label">decusación</text> : <text x="200" y="30" textAnchor="middle" className="label">no decusa</text>}
            <path d={d} fill="none" stroke={color} strokeWidth="4" strokeLinejoin="round" />
            <circle cx={t.dir === 'up' ? bodyX : X[pathSide(t, body, t.start)]} cy={y(t.start)} r="6" fill={color} />
            <text x="16" y="14" className="axis">Lado derecho</text>
            <text x="250" y="14" className="axis">Lado izquierdo</text>
            {lesion ? (
              <g aria-hidden="true">
                <circle cx={X[lesion.side]} cy={y(LEVELS.find((l) => l.id === lesion.level)!.L)} r="10" fill="var(--bad)" opacity="0.9" />
                <text x={X[lesion.side]} y={y(LEVELS.find((l) => l.id === lesion.level)!.L) + 4} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">✕</text>
              </g>
            ) : null}
          </svg>
          <div className="schematic-badge">Esquema funcional · niveles no a escala</div>
        </div>
      </div>
      <div className="stack sticky">
        <div className="card">
          <h3>{tract.nameEs}</h3>
          <p className="tiny">{tract.modality}. Decusación: {tract.decussation.structure}.</p>
          <ol style={{ paddingLeft: 18 }}>
            {tract.neurons.map((n) => <li key={n.order}><strong>{n.order}.ª neurona:</strong> {n.soma}. <span className="tiny">{n.axon}</span></li>)}
          </ol>
          <div className="row">
            <span className="tiny">{t.dir === 'up' ? 'Estímulo en el hemicuerpo:' : 'Origen en la corteza / destino corporal:'}</span>
            <div className="seg" role="group" aria-label="Lado del cuerpo">
              <button aria-pressed={body === 'der'} onClick={() => setBody('der')}>Derecho</button>
              <button aria-pressed={body === 'izq'} onClick={() => setBody('izq')}>Izquierdo</button>
            </div>
          </div>
          {t.dir === 'down' ? <p className="tiny">Se dibuja la vía que mueve el pie {body === 'izq' ? 'izquierdo' : 'derecho'} (nace en la corteza contralateral).</p> : null}
        </div>
        <div className="card">
          <h3>Colocar una lesión</h3>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Nivel</th><th>Der.</th><th>Izq.</th></tr></thead>
              <tbody>
                {LEVELS.map((l) => (
                  <tr key={l.id}>
                    <td>{l.label}</td>
                    {(['der', 'izq'] as Side[]).map((s) => (
                      <td key={s}>
                        <button className="btn small" aria-pressed={lesion?.level === l.id && lesion.side === s} aria-label={`Lesión ${l.label} ${s === 'izq' ? 'izquierda' : 'derecha'}`} onClick={() => setLesion({ level: l.id, side: s })}>✕</button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result ? <div className={`notice ${result.hit ? 'bad' : 'info'}`} style={{ marginTop: 10 }} aria-live="polite" data-testid="pathway-result"><span>{result.text}</span></div> : null}
        </div>
        <SchematicNote />
      </div>
    </div>
  );
}
