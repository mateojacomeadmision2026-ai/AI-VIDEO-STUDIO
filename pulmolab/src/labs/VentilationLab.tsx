import { useEffect, useMemo, useRef, useState } from 'react';
import { simulateVentilation, DEFAULT_VENT, type VentParams } from '../lib/physiology';
import { ThoraxDiagram } from '../atlas/diagrams';
import { DiagramProvider } from '../atlas/DiagramKit';
import { LineChart, Slider, Assumptions } from '../components/Chart';

const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function VentilationLab() {
  const [p, setP] = useState<VentParams>(DEFAULT_VENT);
  const [playing, setPlaying] = useState(!reduceMotion());
  const [t, setT] = useState(0);
  const [ptx, setPtx] = useState(false);
  const data = useMemo(() => simulateVentilation(p, 2), [p]);
  const period = 60 / p.rate;
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const step = (now: number) => {
      if (last.current) setT((x) => (x + (now - last.current) / 1000) % (period * 2));
      last.current = now;
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf.current); last.current = 0; };
  }, [playing, period]);

  const idx = Math.min(data.length - 1, Math.round(t / 0.01));
  const s = data[idx];
  const vmax = Math.max(...data.map((d) => d.vol));
  const vt = Math.round(vmax);
  const phase = vmax > 0 ? s.vol / vmax : 0;
  const pleural = ptx ? 0 : s.ppl;
  const set = (k: keyof VentParams) => (v: number) => setP((x) => ({ ...x, [k]: v }));

  return (
    <div className="lab-grid">
      <div className="stack">
        <div className="card stack">
          <Slider label="Frecuencia respiratoria" value={p.rate} min={6} max={30} step={1} unit="resp/min" onChange={set('rate')} />
          <Slider label="Presión muscular inspiratoria máxima" value={p.musclePressure} min={1} max={15} step={0.5} unit="cmH2O" onChange={set('musclePressure')} />
          <Slider label="Distensibilidad del sistema" value={p.compliance} min={0.03} max={0.2} step={0.005} unit="L/cmH2O" onChange={set('compliance')} format={(v) => v.toFixed(3)} />
          <Slider label="Resistencia de la vía aérea" value={p.resistance} min={0.5} max={15} step={0.5} unit="cmH2O·s/L" onChange={set('resistance')} />
          <div className="row">
            <button className="btn" onClick={() => setPlaying(!playing)} aria-pressed={playing}>{playing ? 'Pausar' : 'Reproducir'}</button>
            <button className="btn secondary" onClick={() => { setP(DEFAULT_VENT); setPtx(false); }}>Restablecer</button>
          </div>
          {!playing && <Slider label="Instante del ciclo" value={+t.toFixed(2)} min={0} max={+(period * 2).toFixed(2)} step={0.02} unit="s" onChange={setT} />}
          <button className="chip" aria-pressed={ptx} onClick={() => setPtx(!ptx)}>Simular neumotórax derecho</button>
          <div className="row small">
            <span className="badge">Preajustes:</span>
            <button className="chip" onClick={() => setP({ ...DEFAULT_VENT, compliance: 0.04 })}>Fibrosis (C ↓)</button>
            <button className="chip" onClick={() => setP({ ...DEFAULT_VENT, resistance: 10 })}>Broncoconstricción (R ↑)</button>
            <button className="chip" onClick={() => setP({ ...DEFAULT_VENT, rate: 24, musclePressure: 10 })}>Ejercicio</button>
          </div>
        </div>
        <Assumptions items={[
          'Modelo de un compartimento: P_mus = V/C + R·(dV/dt); V = volumen por encima de la CRF.',
          'Presión muscular que crece suavemente durante el 40 % del ciclo (inspiración) y se relaja con rapidez (τ = 0,15 s); la espiración es pasiva, por retroceso elástico.',
          'Presión pleural al final de la espiración = −5 cmH2O; distensibilidad pulmonar = 2 × la del sistema.',
          'Presión alveolar = −R·flujo (relativa a la atmósfera). Las presiones se expresan en cmH2O y los volúmenes en mL (BTPS).',
          'El neumotórax se representa como presión pleural igual a la atmosférica en el lado afectado (presión transpulmonar ≈ 0 → colapso por retroceso elástico). No modela un neumotórax a tensión.',
          'Valores ilustrativos; no representan a ninguna persona concreta.',
        ]} />
      </div>
      <div className="stack">
        <div className="card">
          <div className="grid-2" style={{ alignItems: 'center' }}>
            <DiagramProvider value={{ showLabels: true, interactive: false }}>
              <svg className="diagram" viewBox="0 0 360 380" role="img" aria-label={`Tórax esquemático en ${s.flow > 0.01 ? 'inspiración' : s.flow < -0.01 ? 'espiración' : 'pausa'}`}>
                <ThoraxDiagram phase={phase} collapse={ptx ? 'derecho' : null} />
              </svg>
            </DiagramProvider>
            <dl className="kv small" aria-live="off">
              <dt>Fase</dt><dd>{s.flow > 0.01 ? 'Inspiración (activa)' : s.flow < -0.01 ? 'Espiración (pasiva)' : 'Sin flujo'}</dd>
              <dt>Volumen sobre CRF</dt><dd>{Math.round(s.vol)} mL (VT ≈ {vt} mL)</dd>
              <dt>Flujo</dt><dd>{s.flow.toFixed(2)} L/s</dd>
              <dt>P alveolar</dt><dd>{s.palv.toFixed(1)} cmH2O</dd>
              <dt>P pleural{ptx ? ' (lado D)' : ''}</dt><dd>{pleural.toFixed(1)} cmH2O</dd>
              <dt>P transpulmonar</dt><dd>{(s.palv - pleural).toFixed(1)} cmH2O</dd>
              <dt>Ventilación minuto</dt><dd>{((vt * p.rate) / 1000).toFixed(1)} L/min</dd>
            </dl>
          </div>
          {ptx && <div className="notice" role="status"><strong>Neumotórax: </strong>al igualarse la presión pleural con la atmosférica, el pulmón derecho se retrae por su retroceso elástico y deja de expandirse con la caja torácica.</div>}
        </div>
        <div className="card">
          <LineChart title="Volumen pulmonar sobre CRF frente al tiempo" x={[0, period * 2]} y={[0, Math.max(800, Math.ceil(vmax / 200) * 200)]} xLabel="tiempo (s)" yLabel="volumen (mL)"
            series={[{ points: data.map((d) => ({ x: d.t, y: d.vol })), color: 'var(--accent)', label: 'Volumen' }]} markers={[{ x: t, color: 'var(--select)' }]} />
        </div>
        <div className="card">
          <LineChart title="Presiones alveolar y pleural frente al tiempo" x={[0, period * 2]} y={[-14, 4]} xLabel="tiempo (s)" yLabel="presión (cmH2O)"
            series={[
              { points: data.map((d) => ({ x: d.t, y: d.palv })), color: '#2a9d8f', label: 'P alveolar' },
              { points: data.map((d) => ({ x: d.t, y: d.ppl })), color: '#e76f51', label: 'P pleural' },
            ]} markers={[{ x: t, color: 'var(--select)' }, { y: 0, label: 'P atmosférica (0)' }]} />
        </div>
      </div>
    </div>
  );
}
