import { useState } from 'react';
import { interpretAcidBase } from '../lib/physiology';
import { Slider, Assumptions } from '../components/Chart';

const EXAMPLES = [
  { label: 'Normal', hco3: 24, paco2: 40 },
  { label: 'Hipoventilación aguda', hco3: 26, paco2: 60 },
  { label: 'EPOC con hipercapnia crónica', hco3: 31, paco2: 58 },
  { label: 'Hiperventilación (ansiedad, altitud)', hco3: 22, paco2: 28 },
  { label: 'Cetoacidosis compensada', hco3: 12, paco2: 26 },
  { label: 'Vómitos (alcalosis metabólica)', hco3: 34, paco2: 47 },
];

export function AcidBaseLab() {
  const [hco3, setHco3] = useState(24);
  const [paco2, setPaco2] = useState(40);
  const r = interpretAcidBase(hco3, paco2);
  const pos = Math.max(0, Math.min(100, ((r.pH - 6.9) / (7.9 - 6.9)) * 100));
  return (
    <div className="lab-grid">
      <div className="stack">
        <div className="card stack">
          <Slider label="HCO3−" value={hco3} min={5} max={45} step={1} unit="mmol/L" onChange={setHco3} />
          <Slider label="PaCO2" value={paco2} min={15} max={90} step={1} unit="mmHg" onChange={setPaco2} />
          <div className="chips">{EXAMPLES.map((e) => <button key={e.label} className="chip" onClick={() => { setHco3(e.hco3); setPaco2(e.paco2); }}>{e.label}</button>)}</div>
        </div>
        <Assumptions items={[
          'pH = 6,1 + log10[HCO3− / (0,03 × PaCO2)].',
          'Rangos de referencia didácticos: pH 7,35–7,45; PaCO2 35–45 mmHg; HCO3− 22–26 mmol/L.',
          'Compensaciones aproximadas: acidosis metabólica (Winter) PaCO2 ≈ 1,5·HCO3− + 8 ± 2; alcalosis metabólica PaCO2 ≈ 40 + 0,7·ΔHCO3−; acidosis respiratoria HCO3− +1 (aguda) a +3,5 (crónica) por cada 10 mmHg; alcalosis respiratoria −2 (aguda) a −4,5 (crónica) por cada 10 mmHg.',
          'No incluye anión gap, delta-delta, albúmina ni datos clínicos: es un ejercicio de lectura, no una interpretación clínica.',
        ]} />
      </div>
      <div className="stack">
        <div className="card">
          <p className="kpi" data-testid="ph">pH {r.pH.toFixed(2)}</p>
          <div style={{ position: 'relative', height: 26, borderRadius: 999, background: 'linear-gradient(90deg, #c62828, #f2a7a0 40%, #8fd19e 45%, #8fd19e 55%, #9cc9f0 60%, #0a66d8)' }} aria-hidden="true">
            <span style={{ position: 'absolute', left: `${pos}%`, top: -4, width: 4, height: 34, background: 'var(--fg)', borderRadius: 2, transform: 'translateX(-50%)' }} />
          </div>
          <div className="row small muted"><span>6,9</span><span className="spacer" /><span>7,35–7,45</span><span className="spacer" /><span>7,9</span></div>
        </div>
        <div className="card">
          <dl className="kv">
            <dt>Estado</dt><dd>{r.estado === 'acidemia' ? 'Acidemia' : r.estado === 'alcalemia' ? 'Alcalemia' : 'pH en rango'}</dd>
            <dt>Alteración primaria</dt><dd data-testid="primario">{r.primario}</dd>
            <dt>Compensación esperada</dt><dd>{r.compensacion}</dd>
            <dt>Notas</dt><dd><ul style={{ margin: 0, paddingLeft: 18 }}>{r.notas.map((n) => <li key={n}>{n}</li>)}</ul></dd>
          </dl>
        </div>
      </div>
    </div>
  );
}
