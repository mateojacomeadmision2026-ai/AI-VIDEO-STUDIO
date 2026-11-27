import { useEffect, useState } from 'react';
import { evaluateSynapse, psp, summation, SYNAPSE_STEPS, THRESHOLD_MV, type SynapseConfig } from '../lib/synapse';
import { LineChart } from '../components/LineChart';
import { SchematicNote } from '../components/common';

export function SynapseLab() {
  const [cfg, setCfg] = useState<SynapseConfig>({ botulinum: false, curare: false, neostigmine: false, lowCa: false });
  const [step, setStep] = useState(-1);
  const [nExc, setNExc] = useState(3);
  const [nInh, setNInh] = useState(0);
  const [interval, setInterval_] = useState(2);
  const res = evaluateSynapse(cfg);
  const sum = summation(nExc, nInh, interval);

  useEffect(() => {
    if (step < 0 || step >= SYNAPSE_STEPS.length - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), 800);
    return () => clearTimeout(t);
  }, [step]);

  const vesiclesReleased = step >= 2 ? Math.round(6 * res.release) : 0;
  const ts = Array.from({ length: 121 }, (_, i) => i * 0.25);
  const set = (k: keyof SynapseConfig) => (e: React.ChangeEvent<HTMLInputElement>) => setCfg({ ...cfg, [k]: e.target.checked });

  return (
    <div className="stack">
      <div className="split">
        <div className="stack">
          <div className="schematic-wrap">
            <svg viewBox="0 0 400 260" className="schematic" role="img" aria-label={`Esquema de sinapsis química. Paso: ${step >= 0 ? SYNAPSE_STEPS[step].label : 'reposo'}.`}>
              <path d="M 120 10 L 280 10 L 290 120 Q 200 140 110 120 Z" className="f-nucleus" stroke="var(--s-stroke)" />
              <text x="200" y="28" textAnchor="middle" className="label">Botón presináptico</text>
              {[150, 180, 210, 240, 165, 225].map((x, i) => {
                const released = i < vesiclesReleased;
                return <circle key={i} cx={x} cy={released ? 118 : 70 + (i % 2) * 20} r="9" className="f-area" stroke="var(--s-stroke)" style={{ transition: 'cy 0.6s ease' }} opacity={released && step >= 3 ? 0.25 : 1} />;
              })}
              {[130, 270].map((x) => (
                <rect key={x} x={x - 6} y="104" width="12" height="16" rx="3" fill={step >= 1 ? 'var(--ok)' : 'var(--fill-strong)'} />
              ))}
              <text x="96" y="110" textAnchor="end" className="label">Canal Ca²⁺</text>
              {step >= 3
                ? Array.from({ length: Math.round(18 * res.release) }, (_, i) => (
                    <circle key={i} cx={140 + ((i * 37) % 120)} cy={132 + ((i * 13) % 20)} r="2.4" fill="var(--s-tract-d)" />
                  ))
                : null}
              <path d="M 100 160 Q 200 140 300 160 L 310 250 L 90 250 Z" className="f-nucleus-3" stroke="var(--s-stroke)" />
              <text x="200" y="230" textAnchor="middle" className="label">Membrana postsináptica</text>
              {[140, 170, 200, 230, 260].map((x, i) => (
                <rect key={x} x={x - 7} y="150" width="14" height="14" rx="3" fill={cfg.curare && i % 4 !== 0 ? 'var(--bad)' : step >= 4 ? 'var(--s-select)' : 'var(--s-tract-a)'} />
              ))}
              <text x="320" y="160" className="label">Receptores</text>
              {step >= 1 ? <text x="200" y="100" textAnchor="middle" className="label">Ca²⁺ ↓</text> : null}
              {step >= 6 ? <text x="200" y="146" textAnchor="middle" className="label">{cfg.neostigmine ? 'AChE inhibida' : 'AChE degrada ACh'}</text> : null}
            </svg>
            <div className="schematic-badge">Esquema · unión neuromuscular simplificada</div>
          </div>
          <div className="row">
            <button className="btn primary" onClick={() => setStep(0)}>Enviar potencial de acción</button>
            <button className="btn" onClick={() => setStep(-1)}>Reiniciar</button>
          </div>
          <ol className="card" style={{ paddingLeft: 36, margin: 0 }}>
            {SYNAPSE_STEPS.map((s, i) => (
              <li key={s.id} style={{ fontWeight: i === step ? 700 : 400, color: i <= step ? 'var(--accent)' : undefined, padding: '3px 0' }}>
                {s.label} <span className="tiny">— {s.detail}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="stack sticky">
          <div className="card">
            <h3>Toxinas y fármacos</h3>
            <label className="switch"><input type="checkbox" checked={cfg.botulinum} onChange={set('botulinum')} /> Toxina botulínica</label>
            <label className="switch"><input type="checkbox" checked={cfg.curare} onChange={set('curare')} /> Curare (d-tubocurarina)</label>
            <label className="switch"><input type="checkbox" checked={cfg.neostigmine} onChange={set('neostigmine')} /> Neostigmina</label>
            <label className="switch"><input type="checkbox" checked={cfg.lowCa} onChange={set('lowCa')} /> Ca²⁺ extracelular bajo</label>
            <div className={`notice ${res.reachesThreshold ? 'ok' : 'bad'}`} style={{ marginTop: 10 }} aria-live="polite" data-testid="synapse-result">
              <span>
                <strong>{res.reachesThreshold ? 'Supera el umbral → contracción' : 'No alcanza el umbral → sin contracción'}</strong> (potencial de placa {res.epspPeak} mV; umbral didáctico {THRESHOLD_MV} mV). {res.notes.join(' ')}
              </span>
            </div>
          </div>
          <div className="card">
            <LineChart
              series={[{ name: 'Potencial postsináptico', x: ts, y: ts.map((t) => psp(t, res.epspPeak, 2 * res.durationFactor)), color: 'var(--accent)' }]}
              xLabel="ms"
              yLabel="mV (relativo)"
              yMin={0}
              yMax={45}
              height={200}
              hLines={[{ y: THRESHOLD_MV, label: 'Umbral' }]}
              summary={`Potencial de placa de ${res.epspPeak} mV`}
            />
          </div>
        </div>
      </div>
      <div className="card">
        <h2>Sumación espacial y temporal (neurona central)</h2>
        <div className="split">
          <LineChart
            series={[{ name: 'Potencial en el cono axónico', x: sum.t, y: sum.v, color: sum.fires ? 'var(--ok)' : 'var(--accent)' }]}
            xLabel="ms"
            yLabel="mV sobre reposo"
            yMin={-15}
            yMax={30}
            height={220}
            hLines={[{ y: THRESHOLD_MV, label: 'Umbral' }]}
            summary={`Máximo ${sum.max.toFixed(1)} mV; ${sum.fires ? 'dispara' : 'no dispara'}`}
          />
          <div className="stack">
            <label className="field">PPSE (excitadores): {nExc}<input type="range" min={0} max={8} value={nExc} onChange={(e) => setNExc(+e.target.value)} aria-label="Número de PPSE" /></label>
            <label className="field">PPSI (inhibidores): {nInh}<input type="range" min={0} max={6} value={nInh} onChange={(e) => setNInh(+e.target.value)} aria-label="Número de PPSI" /></label>
            <label className="field">Intervalo entre entradas: {interval} ms (0 = simultáneas: sumación espacial)<input type="range" min={0} max={15} step={0.5} value={interval} onChange={(e) => setInterval_(+e.target.value)} aria-label="Intervalo" /></label>
            <p aria-live="polite" data-testid="summation-result"><strong>{sum.fires ? 'Se alcanza el umbral: potencial de acción' : 'No se alcanza el umbral'}</strong> · máx. {sum.max.toFixed(1)} mV</p>
          </div>
        </div>
      </div>
      <SchematicNote>Las amplitudes son didácticas y no corresponden a mediciones reales.</SchematicNote>
    </div>
  );
}
