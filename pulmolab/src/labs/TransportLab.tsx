import { useMemo, useState } from 'react';
import { adjustedP50, saturation, o2Content, STD_SHIFT, P50_STD, CO2_TRANSPORT, type ShiftParams } from '../lib/physiology';
import { LineChart, Slider, Assumptions } from '../components/Chart';

export function TransportLab() {
  const [s, setS] = useState<ShiftParams>(STD_SHIFT);
  const [hb, setHb] = useState(15);
  const [pao2, setPao2] = useState(100);
  const [fetal, setFetal] = useState(false);
  const p50 = fetal ? 19 : adjustedP50(s);
  const std = useMemo(() => Array.from({ length: 121 }, (_, i) => ({ x: i, y: saturation(i, P50_STD) * 100 })), []);
  const cur = useMemo(() => Array.from({ length: 121 }, (_, i) => ({ x: i, y: saturation(i, p50) * 100 })), [p50]);
  const sa = saturation(pao2, p50);
  const sv = saturation(40, p50);
  const ca = o2Content(hb, pao2, p50);
  const cv = o2Content(hb, 40, p50);
  const set = (k: keyof ShiftParams) => (v: number) => { setFetal(false); setS((x) => ({ ...x, [k]: v })); };
  const shift = p50 > P50_STD + 0.3 ? 'derecha (menor afinidad: más liberación tisular)' : p50 < P50_STD - 0.3 ? 'izquierda (mayor afinidad)' : 'posición estándar';
  return (
    <div className="lab-grid">
      <div className="stack">
        <div className="card stack">
          <Slider label="pH" value={s.pH} min={7.0} max={7.7} step={0.01} onChange={set('pH')} format={(v) => v.toFixed(2)} />
          <Slider label="Temperatura" value={s.temp} min={33} max={42} step={0.5} unit="°C" onChange={set('temp')} />
          <Slider label="PCO2" value={s.pco2} min={20} max={80} step={1} unit="mmHg" onChange={set('pco2')} />
          <Slider label="2,3-BPG" value={s.dpg} min={3} max={8} step={0.1} unit="mmol/L" onChange={set('dpg')} format={(v) => v.toFixed(1)} />
          <Slider label="Hemoglobina" value={hb} min={6} max={20} step={0.5} unit="g/dL" onChange={setHb} />
          <Slider label="PaO2" value={pao2} min={20} max={120} step={1} unit="mmHg" onChange={setPao2} />
          <div className="row small">
            <span className="badge">Preajustes:</span>
            <button className="chip" onClick={() => { setFetal(false); setS(STD_SHIFT); }}>Estándar</button>
            <button className="chip" onClick={() => { setFetal(false); setS({ pH: 7.3, temp: 39, pco2: 50, dpg: 5 }); }}>Músculo en ejercicio</button>
            <button className="chip" onClick={() => { setFetal(false); setS({ ...STD_SHIFT, dpg: 7 }); }}>Altitud crónica</button>
            <button className="chip" onClick={() => { setFetal(false); setS({ ...STD_SHIFT, pH: 7.55, pco2: 28 }); }}>Alcalosis</button>
            <button className="chip" aria-pressed={fetal} onClick={() => setFetal(!fetal)}>Hb fetal (P50 ≈ 19)</button>
          </div>
        </div>
        <Assumptions items={[
          `Ecuación de Hill con n = 2,7 y P50 estándar = ${P50_STD} mmHg (pH 7,40; 37 °C; PCO2 40 mmHg).`,
          'Desplazamientos aproximados: Δlog P50/ΔpH ≈ −0,48 (Bohr); +0,024 por °C; +0,06 por unidad de log PCO2; 2,3-BPG: +0,8 mmHg por mmol/L sobre 5 (ilustrativo).',
          'CaO2 = 1,34 × Hb × SaO2 + 0,003 × PaO2 (mL O2/dL). Sangre venosa mixta: PvO2 = 40 mmHg con la misma curva.',
          'La Hb fetal se representa solo con una P50 menor; el CO y la metahemoglobina no se modelan.',
          'Fracciones del transporte de CO2: valores de referencia aproximados que varían ligeramente entre textos.',
        ]} />
      </div>
      <div className="stack">
        <div className="card">
          <LineChart title="Curva de disociación de la oxihemoglobina" x={[0, 120]} y={[0, 100]} xLabel="PO2 (mmHg)" yLabel="saturación de Hb (%)"
            series={[{ points: std, color: 'var(--fg-3)', label: 'Estándar', dash: '5 4' }, { points: cur, color: '#d8473b', label: 'Condiciones actuales' }]}
            markers={[{ x: p50, y: 50, dot: true, color: '#d8473b', label: `P50 = ${p50.toFixed(1)}` }, { x: pao2, y: sa * 100, dot: true, color: 'var(--accent)', label: 'arterial' }, { x: 40, y: sv * 100, dot: true, color: '#6b5bd2', label: 'venosa' }]} />
          <p className="small">Curva desplazada a la <strong>{shift}</strong>.</p>
        </div>
        <div className="card">
          <dl className="kv small">
            <dt>P50</dt><dd data-testid="p50">{p50.toFixed(1)} mmHg</dd>
            <dt>SaO2</dt><dd>{(sa * 100).toFixed(1)} %</dd>
            <dt>CaO2</dt><dd>{ca.toFixed(1)} mL O2/dL (unido a Hb {(1.34 * hb * sa).toFixed(1)}; disuelto {(0.003 * pao2).toFixed(2)})</dd>
            <dt>CvO2 (PvO2 40)</dt><dd>{cv.toFixed(1)} mL O2/dL</dd>
            <dt>Extracción</dt><dd>{(ca - cv).toFixed(1)} mL O2/dL ({Math.round(((ca - cv) / ca) * 100)} %)</dd>
          </dl>
        </div>
        <div className="card">
          <h3>Transporte de CO2</h3>
          {CO2_TRANSPORT.map((c) => (
            <div key={c.forma} style={{ marginBottom: 8 }}>
              <div className="row small"><span>{c.forma}</span><span className="spacer" /><span>≈ {Math.round(c.fraccion * 100)} %</span></div>
              <div className="progress" aria-hidden="true"><span style={{ width: `${c.fraccion * 100}%`, background: '#2a9d8f' }} /></div>
            </div>
          ))}
          <p className="small muted" style={{ margin: 0 }}>El bicarbonato se forma en el eritrocito por la anhidrasa carbónica y sale a cambio de cloruro (desplazamiento de Hamburger). Efecto Haldane: la Hb desoxigenada transporta más CO2.</p>
        </div>
      </div>
    </div>
  );
}
