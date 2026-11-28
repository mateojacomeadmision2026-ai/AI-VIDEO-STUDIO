import { useMemo, useState } from 'react';
import { fickRelative, capillaryEquilibration, DIFF_COEF } from '../lib/physiology';
import { LineChart, Slider, Assumptions } from '../components/Chart';

export function DiffusionLab() {
  const [gas, setGas] = useState<'O2' | 'CO2'>('O2');
  const [area, setArea] = useState(70);
  const [thick, setThick] = useState(0.5);
  const [pa, setPa] = useState(100);
  const [transit, setTransit] = useState(0.75);
  const pv = gas === 'O2' ? 40 : 46;
  const pAlv = gas === 'O2' ? pa : 40;
  const dP = Math.abs(pAlv - pv);
  const flux = fickRelative(area, thick, dP, DIFF_COEF[gas]);
  const ref = fickRelative(70, 0.5, 60, 1);
  const curve = useMemo(() => capillaryEquilibration(pAlv, pv, thick / 0.5, area / 70, 0.75), [pAlv, pv, thick, area]);
  const atTransit = curve.reduce((best, p) => (Math.abs(p.t - transit) < Math.abs(best.t - transit) ? p : best), curve[0]);
  const fraction = (atTransit.p - pv) / (pAlv - pv || 1);
  const equil = fraction >= 0.95;
  return (
    <div className="lab-grid">
      <div className="stack">
        <div className="card stack">
          <div className="seg-control" role="group" aria-label="Gas">
            {(['O2', 'CO2'] as const).map((g) => <button key={g} aria-pressed={gas === g} onClick={() => setGas(g)}>{g}</button>)}
          </div>
          <Slider label="Área de intercambio" value={area} min={10} max={100} step={5} unit="m²" onChange={setArea} />
          <Slider label="Espesor de la barrera" value={thick} min={0.2} max={3} step={0.1} unit="µm" onChange={setThick} format={(v) => v.toFixed(1)} />
          {gas === 'O2' && <Slider label="PAO2 (alveolar)" value={pa} min={40} max={600} step={5} unit="mmHg" onChange={setPa} />}
          <Slider label="Tiempo de tránsito capilar" value={transit} min={0.15} max={0.75} step={0.05} unit="s" onChange={setTransit} format={(v) => v.toFixed(2)} />
          <div className="row small">
            <span className="badge">Preajustes:</span>
            <button className="chip" onClick={() => { setArea(70); setThick(0.5); setPa(100); setTransit(0.75); }}>Reposo</button>
            <button className="chip" onClick={() => setTransit(0.25)}>Ejercicio intenso</button>
            <button className="chip" onClick={() => { setThick(2.5); }}>Fibrosis (espesor ↑)</button>
            <button className="chip" onClick={() => { setArea(30); }}>Enfisema (área ↓)</button>
            <button className="chip" onClick={() => { setPa(60); }}>Altitud (PAO2 ↓)</button>
          </div>
        </div>
        <Assumptions items={[
          'Ley de Fick: flujo ∝ área × coeficiente de difusión × ΔP / espesor. Se muestra relativo a la referencia (70 m², 0,5 µm, ΔP O2 = 60 mmHg).',
          'Coeficiente de difusión relativo CO2/O2 ≈ 20 (sobre todo por su mayor solubilidad).',
          'Sangre venosa mixta fija: PvO2 40 mmHg, PvCO2 46 mmHg; PACO2 40 mmHg.',
          'Equilibrio capilar exponencial con constante de tiempo proporcional a espesor/área (≈ 0,055 s en reposo); se ignora la no linealidad debida a la curva de la hemoglobina.',
          'Se considera "equilibrio" cuando la sangre alcanza el 95 % del gradiente inicial.',
        ]} />
      </div>
      <div className="stack">
        <div className="card">
          <h3>Flujo de difusión relativo ({gas})</h3>
          <div className="progress" style={{ height: 18 }} aria-hidden="true"><span style={{ width: `${Math.min(100, (flux / Math.max(ref, flux, 1e-9)) * 100 / (gas === 'CO2' ? 3 : 1.5))}%` }} /></div>
          <p className="kpi" style={{ margin: '8px 0' }}>{flux.toFixed(2)} × referencia</p>
          <p className="small muted">ΔP = {dP.toFixed(0)} mmHg · A = {area} m² · T = {thick.toFixed(1)} µm. {gas === 'CO2' ? 'Aunque el gradiente del CO2 es pequeño (~6 mmHg), su alta difusibilidad compensa.' : ''}</p>
        </div>
        <div className="card">
          <LineChart title={`P${gas} capilar a lo largo del tránsito`} x={[0, 0.75]} y={gas === 'O2' ? [30, Math.max(110, pAlv + 10)] : [38, 48]} xLabel="tiempo en el capilar (s)" yLabel={`P${gas} (mmHg)`}
            series={[{ points: curve.map((p) => ({ x: p.t, y: p.p })), color: gas === 'O2' ? '#d8473b' : '#2a9d8f', label: `P${gas} sangre capilar` }]}
            markers={[{ y: pAlv, label: `P${gas} alveolar`, color: 'var(--fg-2)' }, { x: transit, label: 'fin del tránsito', color: 'var(--select)' }, { x: atTransit.t, y: atTransit.p, dot: true, color: 'var(--select)' }]} />
          <p role="status" className={`notice ${equil ? 'info' : ''}`} style={{ marginTop: 8 }}>
            {equil ? <><strong>Equilibrio alcanzado</strong> antes del final del tránsito ({Math.round(fraction * 100)} % del gradiente).</>
              : <><strong>Limitación por difusión:</strong> la sangre sale del capilar con solo el {Math.round(fraction * 100)} % del gradiente equilibrado.</>}
          </p>
        </div>
      </div>
    </div>
  );
}
