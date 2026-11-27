import { useEffect, useState } from 'react';
import { evaluateReflex, REFLEX_STEPS, type ReflexConfig } from '../lib/reflex';
import { SchematicNote } from '../components/common';

const SEG: Record<string, string> = {
  golpe: 'M 236 222 L 262 236',
  huso: 'M 110 172 L 150 172',
  ia: 'M 130 172 Q 170 120 226 78 L 286 82',
  sinapsis: 'M 286 82 L 300 112',
  alfa: 'M 300 112 Q 250 150 150 176',
  cuadriceps: 'M 60 168 Q 140 150 226 178',
  inter: 'M 292 118 L 284 126 Q 220 190 140 214',
};

export function ReflexLab() {
  const [cfg, setCfg] = useState<ReflexConfig>({ afferentCut: false, efferentCut: false, umnLesion: false, spinalShock: false, interneuronBlock: false });
  const [step, setStep] = useState(-1);
  const res = evaluateReflex(cfg);
  const order = REFLEX_STEPS.map((s) => s.id);
  const brokenIdx = res.brokenAt ? order.indexOf(res.brokenAt as (typeof order)[number]) : -1;

  useEffect(() => {
    if (step < 0) return;
    if (step >= order.length - 1) return;
    if (brokenIdx >= 0 && step >= brokenIdx && res.brokenAt !== 'inter') return;
    const t = setTimeout(() => setStep((s) => s + 1), 700);
    return () => clearTimeout(t);
  }, [step, brokenIdx, order.length, res.brokenAt]);

  const active = (id: string) => step >= 0 && order.indexOf(id as (typeof order)[number]) <= step;
  const kneeAngle = step >= order.indexOf('cuadriceps') && res.grade > 0 ? -18 - (res.grade - 2) * 8 : 0;
  const set = (k: keyof ReflexConfig) => (e: React.ChangeEvent<HTMLInputElement>) => setCfg({ ...cfg, [k]: e.target.checked });

  return (
    <div className="split">
      <div className="stack">
        <div className="schematic-wrap">
          <svg viewBox="0 0 400 320" className="schematic" role="img" aria-label={`Esquema del arco reflejo rotuliano. Resultado: ${res.label}`}>
            <ellipse cx="300" cy="96" rx="58" ry="46" className="f-white" stroke="var(--s-stroke)" />
            <path d="M 300 60 L 290 76 L 282 96 L 290 120 L 300 130 L 310 120 L 318 96 L 310 76 Z" className="f-cortex" />
            <text x="300" y="40" textAnchor="middle" className="label">Médula L2–L4</text>
            <ellipse cx="226" cy="78" rx="12" ry="8" className="f-nucleus-3" stroke="var(--s-stroke)" />
            <text x="214" y="62" textAnchor="middle" className="label">Ganglio raíz post.</text>
            <circle cx="292" cy="118" r="5" className="f-nucleus-2" />
            <path d="M 30 190 L 228 190 L 236 210 L 30 214 Z" className="f-brainstem" opacity="0.35" />
            <path d="M 60 168 Q 140 150 226 178 L 226 190 L 60 190 Z" className="f-nucleus-2" opacity="0.8" />
            <text x="120" y="164" className="label">Cuádriceps</text>
            <path d="M 60 214 Q 140 232 228 212 L 228 204 L 60 204 Z" className="f-nucleus" opacity="0.8" />
            <text x="100" y="236" className="label">Isquiotibiales</text>
            <g transform={`rotate(${kneeAngle} 232 206)`} style={{ transition: 'transform 0.4s ease' }}>
              <path d="M 224 206 L 240 206 L 246 304 L 230 304 Z" className="f-brainstem" opacity="0.5" />
            </g>
            <path d="M 262 236 L 280 222" stroke="var(--text-2)" strokeWidth="5" strokeLinecap="round" />
            {Object.entries(SEG).map(([id, d]) => (
              <path key={id} d={d} fill="none" stroke={active(id) ? (id === 'inter' ? 'var(--s-tract-a)' : 'var(--s-select)') : id === 'alfa' || id === 'inter' ? 'var(--s-tract-d)' : 'var(--s-tract-a)'} strokeWidth={active(id) ? 4 : 2} strokeOpacity={id === 'cuadriceps' || id === 'golpe' ? 0 : 1} strokeDasharray={id === 'inter' ? '5 3' : undefined} />
            ))}
            {res.brokenAt ? (
              <g aria-hidden="true">
                {(() => {
                  const p = res.brokenAt === 'ia' ? [190, 102] : res.brokenAt === 'alfa' ? [240, 150] : [250, 162];
                  return (
                    <>
                      <circle cx={p[0]} cy={p[1]} r="9" fill="var(--bad)" />
                      <path d={`M ${p[0] - 4} ${p[1] - 4} L ${p[0] + 4} ${p[1] + 4} M ${p[0] + 4} ${p[1] - 4} L ${p[0] - 4} ${p[1] + 4}`} stroke="#fff" strokeWidth="2.2" />
                    </>
                  );
                })()}
              </g>
            ) : null}
            {cfg.umnLesion || cfg.spinalShock ? <text x="300" y="160" textAnchor="middle" className="label">✕ control descendente</text> : null}
          </svg>
          <div className="schematic-badge">Esquema funcional · no a escala</div>
        </div>
        <div className="row">
          <button className="btn primary" onClick={() => setStep(0)}>Percutir el tendón</button>
          <button className="btn" onClick={() => setStep(-1)}>Reiniciar</button>
        </div>
        <ol className="card" style={{ paddingLeft: 36, margin: 0 }}>
          {REFLEX_STEPS.map((s, i) => (
            <li key={s.id} style={{ fontWeight: i === step ? 700 : 400, color: i <= step ? 'var(--accent)' : undefined, padding: '3px 0' }}>
              {s.label} <span className="tiny">— {s.detail}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="stack sticky">
        <div className="card">
          <h3>Simular lesiones</h3>
          <label className="switch"><input type="checkbox" checked={cfg.afferentCut} onChange={set('afferentCut')} /> Sección de la raíz posterior (aferente)</label>
          <label className="switch"><input type="checkbox" checked={cfg.efferentCut} onChange={set('efferentCut')} /> Lesión de motoneurona inferior</label>
          <label className="switch"><input type="checkbox" checked={cfg.umnLesion} onChange={set('umnLesion')} /> Lesión de motoneurona superior (crónica)</label>
          <label className="switch"><input type="checkbox" checked={cfg.spinalShock} onChange={set('spinalShock')} /> Fase de shock medular (aguda)</label>
          <label className="switch"><input type="checkbox" checked={cfg.interneuronBlock} onChange={set('interneuronBlock')} /> Bloqueo de la interneurona inhibidora</label>
          <div className={`notice ${res.grade === 2 ? 'ok' : 'bad'}`} style={{ marginTop: 10 }} aria-live="polite" data-testid="reflex-result">
            <span>
              <strong>{res.label}</strong> (grado {res.grade}/4). {res.explanation} {res.antagonistRelaxes ? '' : 'Sin inhibición recíproca efectiva del antagonista.'}
            </span>
          </div>
        </div>
        <div className="card">
          <h3>Reflejos osteotendinosos</h3>
          <table className="data">
            <tbody>
              <tr><td>Bicipital</td><td>C5–C6</td></tr>
              <tr><td>Braquiorradial</td><td>C5–C6</td></tr>
              <tr><td>Tricipital</td><td>C7–C8</td></tr>
              <tr><td>Rotuliano</td><td>L2–L4</td></tr>
              <tr><td>Aquíleo</td><td>S1–S2</td></tr>
            </tbody>
          </table>
        </div>
        <SchematicNote />
      </div>
    </div>
  );
}
