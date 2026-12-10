import { useMemo, useState } from 'react';
import { mixUnits, solveVQUnit, alveolarPO2, DEFAULT_VQ } from '../lib/physiology';
import { LineChart, Slider, Assumptions } from '../components/Chart';

interface Cfg { vaA: number; qA: number; vaB: number; qB: number; shunt: number; fio2: number }
const NORMAL: Cfg = { vaA: 2.1, qA: 2.6, vaB: 2.1, qB: 2.6, shunt: 0.02, fio2: 0.21 };
const PRESETS: { label: string; cfg: Cfg }[] = [
  { label: 'Normal', cfg: NORMAL },
  { label: 'Neumonía (shunt)', cfg: { vaA: 2.6, qA: 2.6, vaB: 0, qB: 2.0, shunt: 0.02, fio2: 0.21 } },
  { label: 'Asma (V/Q baja)', cfg: { vaA: 3.0, qA: 2.6, vaB: 0.5, qB: 2.6, shunt: 0.02, fio2: 0.21 } },
  { label: 'Embolia (espacio muerto)', cfg: { vaA: 2.4, qA: 4.6, vaB: 2.4, qB: 0, shunt: 0.02, fio2: 0.21 } },
  { label: 'Neumonía + O2 al 60 %', cfg: { vaA: 2.6, qA: 2.6, vaB: 0, qB: 2.0, shunt: 0.02, fio2: 0.6 } },
];

export function VQLab() {
  const [c, setC] = useState<Cfg>(NORMAL);
  const p = { ...DEFAULT_VQ, fio2: c.fio2 };
  const qTotal = c.qA + c.qB;
  const res = useMemo(() => {
    const shuntQ = (c.shunt / (1 - c.shunt)) * qTotal;
    return mixUnits([{ va: c.vaA, q: c.qA }, { va: c.vaB, q: c.qB }, { va: 0, q: shuntQ }], { ...DEFAULT_VQ, fio2: c.fio2 });
  }, [c, qTotal]);
  const [uA, uB] = res.units;
  const PAO2ideal = alveolarPO2(c.fio2, res.PaCO2);
  const aA = PAO2ideal - res.PaO2;
  const curve = useMemo(() => {
    const pts: { x: number; o2: number; co2: number }[] = [];
    for (let e = -2; e <= 2.0001; e += 0.05) {
      const vq = 10 ** e;
      const u = solveVQUnit(vq, 1, p);
      pts.push({ x: vq, o2: u.PAO2, co2: u.PACO2 });
    }
    return pts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.fio2]);
  const set = (k: keyof Cfg) => (v: number) => setC((s) => ({ ...s, [k]: v }));
  const vqTxt = (u: typeof uA) => (u.q <= 1e-6 ? '∞ (espacio muerto)' : u.va <= 1e-6 ? '0 (shunt)' : u.vq.toFixed(2));
  const fmtP = (x: number) => (Number.isFinite(x) ? x.toFixed(0) : '—');
  return (
    <div className="lab-grid">
      <div className="stack">
        <div className="card stack">
          <div className="chips">{PRESETS.map((pr) => <button key={pr.label} className="chip" onClick={() => setC(pr.cfg)}>{pr.label}</button>)}</div>
          <h3 style={{ margin: 0 }}>Unidad A</h3>
          <Slider label="Ventilación alveolar A" value={c.vaA} min={0} max={6} step={0.1} unit="L/min" onChange={set('vaA')} format={(v) => v.toFixed(1)} />
          <Slider label="Perfusión A" value={c.qA} min={0} max={6} step={0.1} unit="L/min" onChange={set('qA')} format={(v) => v.toFixed(1)} />
          <h3 style={{ margin: 0 }}>Unidad B</h3>
          <Slider label="Ventilación alveolar B" value={c.vaB} min={0} max={6} step={0.1} unit="L/min" onChange={set('vaB')} format={(v) => v.toFixed(1)} />
          <Slider label="Perfusión B" value={c.qB} min={0} max={6} step={0.1} unit="L/min" onChange={set('qB')} format={(v) => v.toFixed(1)} />
          <Slider label="Cortocircuito anatómico" value={c.shunt} min={0} max={0.4} step={0.01} unit="del gasto" onChange={set('shunt')} format={(v) => `${Math.round(v * 100)} %`} />
          <Slider label="FiO2" value={c.fio2} min={0.21} max={1} step={0.01} onChange={set('fio2')} format={(v) => v.toFixed(2)} />
        </div>
        <Assumptions items={[
          'Dos unidades alveolares en paralelo más un cortocircuito anatómico, en estado estacionario.',
          'Sangre venosa mixta fija: PvO2 40 mmHg, PvCO2 46 mmHg, Hb 15 g/dL (en realidad cambiaría con el gasto y el consumo).',
          'Equilibrio completo entre gas alveolar y sangre capilar final (sin limitación por difusión).',
          'O2: curva de Hill estándar. CO2: curva lineal (0,67 mL/dL por mmHg). Se ignoran el efecto Haldane y la diferencia entre volúmenes inspirado y espirado.',
          'Presión barométrica 760 mmHg; conversión BTPS → STPD; PH2O 47 mmHg.',
          'PaO2 se obtiene invirtiendo el contenido de O2 mezclado; PaCO2 por media ponderada por flujo. El gradiente A–a usa la ecuación simplificada del gas alveolar con R = 0,8.',
        ]} />
      </div>
      <div className="stack">
        <div className="card table-wrap" tabIndex={0} role="region" aria-label="Tabla desplazable">
          <table className="data">
            <thead><tr><th>Unidad</th><th>V̇A (L/min)</th><th>Q̇ (L/min)</th><th>V/Q</th><th>PAO2</th><th>PACO2</th><th>Sat. capilar</th></tr></thead>
            <tbody>
              {[['A', uA], ['B', uB]].map(([n, u]) => {
                const x = u as typeof uA;
                return <tr key={n as string}><td>{n as string}</td><td>{x.va.toFixed(1)}</td><td>{x.q.toFixed(1)}</td><td>{vqTxt(x)}</td><td>{fmtP(x.PAO2)}</td><td>{fmtP(x.PACO2)}</td><td>{x.q > 0 ? `${(x.ScO2 * 100).toFixed(0)} %` : '—'}</td></tr>;
              })}
            </tbody>
          </table>
          <p className="small muted">Presiones en mmHg.</p>
        </div>
        <div className="card">
          <dl className="kv">
            <dt>PaO2 (mezcla)</dt><dd data-testid="pao2"><strong>{res.PaO2.toFixed(0)} mmHg</strong> · SaO2 {(res.SaO2 * 100).toFixed(1)} %</dd>
            <dt>PaCO2</dt><dd>{res.PaCO2.toFixed(0)} mmHg</dd>
            <dt>PAO2 ideal</dt><dd>{PAO2ideal.toFixed(0)} mmHg</dd>
            <dt>Gradiente A–a</dt><dd>{aA.toFixed(0)} mmHg</dd>
            <dt>Cortocircuito total</dt><dd>{Math.round(res.shuntFraction * 100)} % del gasto</dd>
            <dt>Espacio muerto alveolar</dt><dd>{Math.round(res.deadSpaceFraction * 100)} % de la ventilación alveolar</dd>
          </dl>
        </div>
        <div className="card">
          <LineChart title="PAO2 y PACO2 de una unidad en función de V/Q" x={[0.01, 100]} logX y={[0, Math.max(160, Math.ceil(alveolarPO2(c.fio2, 0) / 50) * 50)]} xLabel="V/Q (escala logarítmica)" yLabel="presión parcial (mmHg)"
            series={[{ points: curve.map((p2) => ({ x: p2.x, y: p2.o2 })), color: '#d8473b', label: 'PAO2' }, { points: curve.map((p2) => ({ x: p2.x, y: p2.co2 })), color: '#2a9d8f', label: 'PACO2' }]}
            markers={[uA, uB].filter((u) => u.q > 0 && u.va > 0).map((u, i) => ({ x: u.vq, y: u.PAO2, dot: true, color: 'var(--select)', label: i ? 'B' : 'A' }))} />
          <p className="small muted" style={{ margin: 0 }}>V/Q baja → gas alveolar parecido a la sangre venosa; V/Q alta → parecido al aire inspirado.</p>
        </div>
      </div>
    </div>
  );
}
