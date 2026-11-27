import { useEffect, useState } from 'react';
import { CSF_PATH, hydrocephalus, type Obstruction } from '../lib/csf';
import { SchematicNote } from '../components/common';

const ANCHOR: Record<string, [number, number]> = {
  plexo: [150, 112],
  'lateral-izq': [250, 112],
  'monro-izq': [222, 142],
  iii: [200, 165],
  acueducto: [200, 210],
  iv: [200, 250],
  aperturas: [200, 284],
  subaracnoideo: [62, 160],
  granulaciones: [190, 34],
  seno: [200, 22],
};

const BLOCK_POS: Record<Exclude<Obstruction, 'ninguna'>, [number, number][]> = {
  'monro-izq': [[222, 142]],
  'monro-ambos': [[178, 142], [222, 142]],
  acueducto: [[200, 210]],
  aperturas: [[200, 282], [164, 256], [236, 256]],
  granulaciones: [[180, 36], [220, 36]],
};

export function CsfLab() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [obs, setObs] = useState<Obstruction>('ninguna');
  const res = hydrocephalus(obs);
  const dil = new Set(res.dilated);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setStep((s) => (s + 1) % CSF_PATH.length), 1300);
    return () => clearInterval(t);
  }, [playing]);

  const cur = CSF_PATH[step];
  const [ax, ay] = ANCHOR[cur.id];
  const scale = (id: string) => (dil.has(id as never) ? 1.35 : 1);
  const tf = (id: string, cx: number, cy: number) => `translate(${cx} ${cy}) scale(${scale(id)}) translate(${-cx} ${-cy})`;
  const hl = (ids: string[]) => (ids.includes(cur.id) ? 'var(--s-select)' : 'var(--s-stroke)');

  return (
    <div className="split">
      <div className="stack">
        <div className="schematic-wrap">
          <svg viewBox="0 0 400 320" className="schematic" role="img" aria-label={`Esquema topológico del sistema ventricular. Paso actual: ${cur.label}. ${res.explanation}`}>
            <path d="M 200 44 Q 330 44 350 160 Q 350 290 200 304 Q 50 290 50 160 Q 70 44 200 44 Z" fill="var(--s-ventricle)" fillOpacity={dil.has('subaracnoideo') ? 0.45 : 0.18} stroke={hl(['subaracnoideo'])} />
            <path d="M 200 58 Q 316 60 334 160 Q 332 276 200 290 Q 68 276 66 160 Q 84 60 200 58 Z" fill="var(--s-white)" stroke="var(--s-stroke)" />
            <rect x="150" y="14" width="100" height="16" rx="6" fill="var(--s-tract-a)" fillOpacity="0.5" stroke={hl(['seno'])} />
            <text x="200" y="11" textAnchor="middle" className="axis">Seno sagital superior</text>
            {[180, 200, 220].map((x) => <ellipse key={x} cx={x} cy={36} rx="6" ry="6" fill="var(--s-ventricle)" stroke={hl(['granulaciones'])} />)}
            <g transform={tf('lateral-der', 150, 112)}>
              <path d="M 120 96 Q 150 84 178 100 L 178 128 Q 150 136 122 124 Z" className="f-ventricle" stroke={hl(['plexo', 'lateral-izq'])} />
            </g>
            <g transform={tf('lateral-izq', 250, 112)}>
              <path d="M 280 96 Q 250 84 222 100 L 222 128 Q 250 136 278 124 Z" className="f-ventricle" stroke={hl(['plexo', 'lateral-izq'])} />
            </g>
            <path d="M 178 126 L 194 150 M 222 126 L 206 150" stroke={hl(['monro-izq'])} strokeWidth="4" fill="none" />
            <g transform={tf('iii', 200, 165)}>
              <rect x="192" y="146" width="16" height="42" rx="5" className="f-ventricle" stroke={hl(['iii'])} />
            </g>
            <path d="M 200 188 L 200 232" stroke={hl(['acueducto'])} strokeWidth="4" />
            <g transform={tf('iv', 200, 250)}>
              <path d="M 200 232 L 226 252 L 200 270 L 174 252 Z" className="f-ventricle" stroke={hl(['iv'])} />
            </g>
            <path d="M 200 270 L 200 292 M 174 252 L 156 258 M 226 252 L 244 258" stroke={hl(['aperturas'])} strokeWidth="3" fill="none" />
            <text x="150" y="80" textAnchor="middle" className="label">V. lateral der.</text>
            <text x="250" y="80" textAnchor="middle" className="label">V. lateral izq.</text>
            <text x="236" y="170" className="label">III</text>
            <text x="212" y="214" className="label">Acueducto</text>
            <text x="232" y="244" className="label">IV</text>
            <text x="80" y="196" className="label">Espacio subaracnoideo</text>
            {obs !== 'ninguna'
              ? BLOCK_POS[obs].map(([x, y], i) => (
                  <g key={i} aria-hidden="true">
                    <circle cx={x} cy={y} r="9" fill="var(--bad)" />
                    <path d={`M ${x - 4} ${y - 4} L ${x + 4} ${y + 4} M ${x + 4} ${y - 4} L ${x - 4} ${y + 4}`} stroke="#fff" strokeWidth="2.2" />
                  </g>
                ))
              : null}
            <circle r="6" fill="var(--s-select)" style={{ transform: `translate(${ax}px, ${ay}px)`, transition: 'transform 0.8s ease' }} />
          </svg>
          <div className="schematic-badge">Esquema topológico · no anatómico</div>
        </div>
        <div className="row">
          <button className="btn" onClick={() => setStep((s) => (s - 1 + CSF_PATH.length) % CSF_PATH.length)}>Anterior</button>
          <button className="btn primary" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>{playing ? 'Pausar' : 'Reproducir recorrido'}</button>
          <button className="btn" onClick={() => setStep((s) => (s + 1) % CSF_PATH.length)}>Siguiente</button>
        </div>
        <ol className="card" style={{ paddingLeft: 36, margin: 0 }} aria-label="Pasos del recorrido">
          {CSF_PATH.map((p, i) => (
            <li key={p.id} aria-current={i === step ? 'step' : undefined} style={{ fontWeight: i === step ? 700 : 400, color: i === step ? 'var(--accent)' : undefined, padding: '3px 0' }}>
              {p.label} <span className="tiny">— {p.detail}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="stack sticky">
        <div className="card">
          <h3>Simular obstrucción</h3>
          <label className="field">Punto bloqueado
            <select value={obs} onChange={(e) => setObs(e.target.value as Obstruction)} data-testid="csf-obstruction">
              <option value="ninguna">Sin obstrucción</option>
              <option value="monro-izq">Agujero interventricular izquierdo</option>
              <option value="monro-ambos">Ambos agujeros interventriculares</option>
              <option value="acueducto">Acueducto mesencefálico</option>
              <option value="aperturas">Aperturas del IV ventrículo</option>
              <option value="granulaciones">Granulaciones aracnoideas (reabsorción)</option>
            </select>
          </label>
          <div className={`notice ${obs === 'ninguna' ? 'ok' : 'bad'}`} style={{ marginTop: 10 }} aria-live="polite" data-testid="csf-result">
            <span>
              <strong>{res.type === 'ninguna' ? 'Sin hidrocefalia' : `Hidrocefalia ${res.type}`}.</strong> {res.explanation}
            </span>
          </div>
        </div>
        <SchematicNote>Las proporciones y posiciones son topológicas: muestran conexiones, no la forma real de los ventrículos.</SchematicNote>
      </div>
    </div>
  );
}
