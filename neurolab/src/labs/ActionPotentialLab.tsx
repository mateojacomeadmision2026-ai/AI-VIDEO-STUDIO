import { useMemo, useState } from 'react';
import { LineChart } from '../components/LineChart';
import { DEFAULT_HH, DEFAULT_IONS, goldman, nernst, simulate, withDrugs, type Ions } from '../lib/hh';

export function ActionPotentialLab() {
  const [amp, setAmp] = useState(10);
  const [dur, setDur] = useState(1);
  const [second, setSecond] = useState(false);
  const [gap, setGap] = useState(10);
  const [ttx, setTtx] = useState(false);
  const [tea, setTea] = useState(false);
  const [temp, setTemp] = useState(6.3);
  const [showGates, setShowGates] = useState(false);

  const trace = useMemo(() => {
    const stimuli = [{ start: 5, duration: dur, amplitude: amp }];
    if (second) stimuli.push({ start: 5 + gap, duration: dur, amplitude: amp });
    return simulate(withDrugs({ ...DEFAULT_HH, tempC: temp }, { ttx, tea }), stimuli, 50, 0.01, 5);
  }, [amp, dur, second, gap, ttx, tea, temp]);

  const peak = Math.max(...trace.V);
  const [ions, setIons] = useState<Ions>(DEFAULT_IONS);
  const ek = nernst(1, ions.Ko, ions.Ki);
  const ena = nernst(1, ions.Nao, ions.Nai);
  const ecl = nernst(-1, ions.Clo, ions.Cli);
  const vm = goldman(ions);

  return (
    <div className="stack">
      <div className="split">
        <div className="card">
          <h2>Simulación de Hodgkin-Huxley</h2>
          <LineChart
            series={[
              { name: 'Potencial de membrana (mV)', x: trace.t, y: trace.V, color: 'var(--accent)' },
              ...(showGates
                ? [
                    { name: 'm × 100', x: trace.t, y: trace.m.map((v) => v * 100), color: 'var(--s-tract-d)', dashed: true },
                    { name: 'h × 100', x: trace.t, y: trace.h.map((v) => v * 100), color: 'var(--ok)', dashed: true },
                    { name: 'n × 100', x: trace.t, y: trace.n.map((v) => v * 100), color: 'var(--warn)', dashed: true },
                  ]
                : []),
            ]}
            xLabel="Tiempo (ms)"
            yLabel="mV"
            yMin={-90}
            yMax={showGates ? 100 : 60}
            hLines={[{ y: -65, label: 'Reposo (−65 mV)' }]}
            summary={`Gráfica del potencial de membrana. Pico máximo ${peak.toFixed(1)} mV. ${trace.spikes.length} potenciales de acción.`}
          />
          <p aria-live="polite" data-testid="ap-result">
            <strong>{trace.spikes.length === 0 ? 'Sin potencial de acción' : `${trace.spikes.length} potencial${trace.spikes.length > 1 ? 'es' : ''} de acción`}</strong> · pico {peak.toFixed(1)} mV
            {trace.spikes.length ? ` · primer pico a ${trace.spikes[0]} ms` : ''}
          </p>
          <p className="tiny">Modelo del axón gigante de calamar (Hodgkin y Huxley, 1952), integrado con Runge-Kutta de 4.º orden. Valores didácticos: no representan una neurona humana concreta.</p>
        </div>
        <div className="card stack sticky">
          <h3>Estímulo</h3>
          <label className="field">Intensidad: {amp} µA/cm²
            <input type="range" min={0} max={40} step={0.5} value={amp} onChange={(e) => setAmp(+e.target.value)} aria-label="Intensidad del estímulo" />
          </label>
          <label className="field">Duración: {dur} ms
            <input type="range" min={0.1} max={5} step={0.1} value={dur} onChange={(e) => setDur(+e.target.value)} aria-label="Duración del estímulo" />
          </label>
          <label className="switch"><input type="checkbox" checked={second} onChange={(e) => setSecond(e.target.checked)} /> Segundo estímulo (periodo refractario)</label>
          {second ? (
            <label className="field">Intervalo: {gap} ms
              <input type="range" min={1} max={30} step={0.5} value={gap} onChange={(e) => setGap(+e.target.value)} aria-label="Intervalo entre estímulos" />
            </label>
          ) : null}
          <h3>Fármacos y condiciones</h3>
          <label className="switch"><input type="checkbox" checked={ttx} onChange={(e) => setTtx(e.target.checked)} /> Tetrodotoxina (bloquea Na⁺)</label>
          <label className="switch"><input type="checkbox" checked={tea} onChange={(e) => setTea(e.target.checked)} /> TEA (bloquea 90 % de K⁺)</label>
          <label className="field">Temperatura: {temp} °C
            <input type="range" min={0} max={30} step={0.1} value={temp} onChange={(e) => setTemp(+e.target.value)} aria-label="Temperatura" />
          </label>
          <label className="switch"><input type="checkbox" checked={showGates} onChange={(e) => setShowGates(e.target.checked)} /> Mostrar compuertas m, h, n</label>
        </div>
      </div>
      <div className="card">
        <h2>Calculadora de Nernst y Goldman (37 °C)</h2>
        <div className="grid tight">
          {(
            [
              ['Ko', 'K⁺ ext (mM)'], ['Ki', 'K⁺ int (mM)'], ['Nao', 'Na⁺ ext (mM)'], ['Nai', 'Na⁺ int (mM)'], ['Clo', 'Cl⁻ ext (mM)'], ['Cli', 'Cl⁻ int (mM)'],
            ] as [keyof Ions, string][]
          ).map(([k, label]) => (
            <label key={k} className="field">{label}
              <input type="number" min={0.1} step={0.1} value={ions[k]} onChange={(e) => setIons({ ...ions, [k]: Math.max(0.1, +e.target.value || 0.1) })} />
            </label>
          ))}
        </div>
        <div className="row" style={{ marginTop: 12 }} data-testid="nernst">
          <span className="chip accent">E<sub>K</sub> = {ek.toFixed(1)} mV</span>
          <span className="chip accent">E<sub>Na</sub> = {ena.toFixed(1)} mV</span>
          <span className="chip accent">E<sub>Cl</sub> = {ecl.toFixed(1)} mV</span>
          <span className="chip ok">V<sub>m</sub> (Goldman, P<sub>K</sub>:P<sub>Na</sub>:P<sub>Cl</sub> = 1:0,04:0,45) = {vm.toFixed(1)} mV</span>
        </div>
        <p className="tiny" style={{ marginTop: 8 }}>Prueba a subir el K⁺ extracelular (hiperpotasemia): la membrana se despolariza.</p>
      </div>
    </div>
  );
}
