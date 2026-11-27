import { useMemo, useState, type KeyboardEvent } from 'react';
import { BRAINSTEM_OUTLINE as B, NERVES, mirrorPath } from '../diagrams/views';
import { cranialNerves } from '../lib/content';
import { FichaSummary } from '../pages/AtlasPage';
import { SchematicNote } from '../components/common';
import { put } from '../lib/db';

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function BrainstemSvg({ selected, onPick, showLabels, marks }: { selected?: string | null; onPick: (roman: string) => void; showLabels: boolean; marks?: Record<string, 'ok' | 'bad'> }) {
  const key = (roman: string) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPick(roman);
    }
  };
  return (
    <div className="schematic-wrap">
      <svg viewBox="0 0 400 360" className="schematic" role="group" aria-label="Vista ventral esquemática del tronco encefálico con los pares craneales">
        <path d={B.hemispheresBase} className="f-cortex" opacity="0.5" />
        <path d={B.midbrain} className="f-brainstem shape" />
        <path d={B.pons} className="f-brainstem shape" />
        <path d={B.medulla} className="f-brainstem shape" />
        <path d={B.cord} className="f-white shape" />
        <path d={B.pyramidR} className="f-nucleus-2" opacity="0.7" />
        <path d={mirrorPath(B.pyramidR)} className="f-nucleus-2" opacity="0.7" />
        <path d={B.oliveR} className="f-nucleus" />
        <path d={mirrorPath(B.oliveR)} className="f-nucleus" />
        <path d={B.chiasm} className="f-area" />
        <path d={B.infundibulum} className="f-nucleus-3" />
        <circle cx={B.mamillary[0]} cy={B.mamillary[1]} r="5" className="f-nucleus-3" />
        <circle cx={B.mamillary[2]} cy={B.mamillary[3]} r="5" className="f-nucleus-3" />
        <text x="200" y="104" textAnchor="middle" className="axis">Mesencéfalo</text>
        <text x="200" y="168" textAnchor="middle" className="axis">Protuberancia</text>
        <text x="200" y="300" textAnchor="middle" className="axis">Bulbo</text>
        <text x="200" y="352" textAnchor="middle" className="axis">Médula</text>
        {NERVES.map((n) =>
          [n.d, mirrorPath(n.d)].map((d, i) => {
            const sel = selected === n.roman;
            const mark = marks?.[n.roman];
            const color = mark === 'ok' ? 'var(--ok)' : mark === 'bad' ? 'var(--bad)' : sel ? 'var(--s-select)' : 'var(--s-nerve)';
            return (
              <g key={n.roman + i} role="button" tabIndex={0} aria-label={`Par ${n.roman}${i === 0 ? ' derecho' : ' izquierdo'}`} aria-pressed={sel} data-nerve={n.roman} onClick={() => onPick(n.roman)} onKeyDown={key(n.roman)} style={{ cursor: 'pointer' }}>
                <title>{`Par ${n.roman}`}</title>
                <path d={d} fill="none" stroke={color} strokeWidth={sel ? 5 : n.roman === 'V' ? 4.5 : 3} strokeLinecap="round" strokeDasharray={n.dorsal ? '5 4' : undefined} />
                <path d={d} className="hit" />
              </g>
            );
          }),
        )}
        {showLabels
          ? NERVES.map((n) => (
              <g key={'l' + n.roman}>
                <text x={n.lx} y={n.ly} textAnchor="middle" className="label">{n.roman}</text>
                <text x={400 - n.lx} y={n.ly} textAnchor="middle" className="label">{n.roman}</text>
              </g>
            ))
          : null}
        <text x="16" y="350" className="axis">Der.</text>
        <text x="368" y="350" className="axis">Izq.</text>
      </svg>
      <div className="schematic-badge">Esquema · el IV (discontinuo) emerge por la cara dorsal</div>
    </div>
  );
}

export function CranialLab() {
  const [mode, setMode] = useState<'explorar' | 'identificar'>('explorar');
  const [selected, setSelected] = useState<string | null>(null);
  const [labels, setLabels] = useState(true);
  const [queue, setQueue] = useState<string[]>(() => shuffle(NERVES.map((n) => n.roman)));
  const [qi, setQi] = useState(0);
  const [marks, setMarks] = useState<Record<string, 'ok' | 'bad'>>({});
  const [score, setScore] = useState({ ok: 0, bad: 0 });
  const [feedback, setFeedback] = useState('');
  const target = queue[qi];
  const nerve = useMemo(() => cranialNerves.find((n) => n.roman === selected), [selected]);

  const restart = () => {
    setQueue(shuffle(NERVES.map((n) => n.roman)));
    setQi(0);
    setMarks({});
    setScore({ ok: 0, bad: 0 });
    setFeedback('');
  };

  const pick = (roman: string) => {
    if (mode === 'explorar') {
      setSelected(roman);
      return;
    }
    if (!target) return;
    const ok = roman === target;
    setMarks((m) => ({ ...m, [roman]: ok ? 'ok' : 'bad' }));
    const nm = cranialNerves.find((n) => n.roman === target)!;
    setFeedback(ok ? `¡Correcto! Par ${target}: ${nm.nameEs}.` : `No: has tocado el par ${roman}. El par ${target} (${nm.nameEs}) emerge por: ${nm.apparentOrigin}`);
    const next = { ok: score.ok + (ok ? 1 : 0), bad: score.bad + (ok ? 0 : 1) };
    setScore(next);
    if (ok) {
      setTimeout(() => setMarks({}), 700);
      const nqi = qi + 1;
      setQi(nqi);
      if (nqi >= queue.length) void put('progress', { id: 'ident:pares', kind: 'ident', done: true, correct: next.ok, wrong: next.bad, score: next.ok / (next.ok + next.bad), at: Date.now() });
    }
  };

  return (
    <div className="split">
      <div className="stack">
        <div className="row">
          <div className="seg" role="group" aria-label="Modo">
            <button aria-pressed={mode === 'explorar'} onClick={() => { setMode('explorar'); setLabels(true); }}>Explorar</button>
            <button aria-pressed={mode === 'identificar'} onClick={() => { setMode('identificar'); setLabels(false); restart(); }}>Identificar</button>
          </div>
          {mode === 'explorar' ? <label className="switch"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Etiquetas</label> : null}
        </div>
        <BrainstemSvg selected={mode === 'explorar' ? selected : null} onPick={pick} showLabels={labels} marks={marks} />
      </div>
      <div className="stack sticky">
        {mode === 'identificar' ? (
          <div className="card" aria-live="polite">
            {target ? <h2 data-testid="ident-target">Toca el par {target}</h2> : <h2>¡Completado!</h2>}
            <p>Aciertos: {score.ok} · Errores: {score.bad} · {Math.min(qi, queue.length)}/{queue.length}</p>
            {feedback ? <p className={feedback.startsWith('¡') ? 'chip ok' : 'chip bad'} style={{ whiteSpace: 'normal' }}>{feedback}</p> : null}
            <button className="btn" onClick={restart}>Reiniciar</button>
          </div>
        ) : (
          <div className="card">
            {nerve ? <FichaSummary id={nerve.id} extra={`Salida: ${nerve.exit}. Componentes: ${nerve.components.join(', ')}`} /> : <p className="muted">Toca un nervio para ver su ficha.</p>}
          </div>
        )}
        <SchematicNote>Los trayectos están acortados; los nervios I y II no son de tronco.</SchematicNote>
      </div>
    </div>
  );
}
