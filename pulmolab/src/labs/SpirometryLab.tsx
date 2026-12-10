import { useMemo, useState } from 'react';
import { REFERENCE_VOLUMES, capacities, spirogram, forcedSpirometry, SPIROMETRY_MEASURABLE, type Volumes, type SpiroPattern } from '../lib/physiology';
import { LineChart, Slider, Assumptions } from '../components/Chart';

const NAMES: Record<string, string> = {
  VC: 'Volumen corriente', VRI: 'Volumen de reserva inspiratorio', VRE: 'Volumen de reserva espiratorio', VR: 'Volumen residual',
  CI: 'Capacidad inspiratoria', CRF: 'Capacidad residual funcional', CV: 'Capacidad vital', CPT: 'Capacidad pulmonar total',
};
const FORMULA: Record<string, string> = { CI: 'VC + VRI', CRF: 'VRE + VR', CV: 'VRI + VC + VRE', CPT: 'CV + VR' };

export function SpirometryDisclaimer() {
  return (
    <div className="notice" role="note" data-testid="spiro-disclaimer">
      <strong>Simulación didáctica. </strong>Esta espirometría no mide tu respiración, no usa ecuaciones de referencia y <strong>no sirve para diagnosticar</strong> ninguna enfermedad. Los patrones son ejemplos de libro de texto.
    </div>
  );
}

export function SpirometryLab() {
  const [v, setV] = useState<Volumes>(REFERENCE_VOLUMES);
  const [hl, setHl] = useState<string | null>('CV');
  const [pattern, setPattern] = useState<SpiroPattern>('normal');
  const c = capacities(v);
  const sg = useMemo(() => spirogram(v), [v]);
  const fs = useMemo(() => forcedSpirometry(pattern, c.CV), [pattern, c.CV]);
  const tEnd = sg[sg.length - 1].t;
  const set = (k: keyof Volumes) => (x: number) => setV((s) => ({ ...s, [k]: x }));

  // Bandas del espirograma para la magnitud seleccionada (volumen absoluto)
  const bandFor = (k: string): [number, number] | null => {
    switch (k) {
      case 'VR': return [0, v.VR];
      case 'VRE': return [v.VR, c.CRF];
      case 'VC': return [c.CRF, c.CRF + v.VC];
      case 'VRI': return [c.CRF + v.VC, c.CPT];
      case 'CI': return [c.CRF, c.CPT];
      case 'CRF': return [0, c.CRF];
      case 'CV': return [v.VR, c.CPT];
      case 'CPT': return [0, c.CPT];
      default: return null;
    }
  };
  const band = hl ? bandFor(hl) : null;
  const all: [string, number][] = [['VC', v.VC], ['VRI', v.VRI], ['VRE', v.VRE], ['VR', v.VR], ['CI', c.CI], ['CRF', c.CRF], ['CV', c.CV], ['CPT', c.CPT]];

  return (
    <div className="stack">
      <SpirometryDisclaimer />
      <div className="lab-grid">
        <div className="stack">
          <div className="card stack">
            <h3>Volúmenes (mL, BTPS)</h3>
            <Slider label="Volumen corriente (VC)" value={v.VC} min={300} max={1000} step={50} unit="mL" onChange={set('VC')} />
            <Slider label="Volumen de reserva inspiratorio (VRI)" value={v.VRI} min={1500} max={3500} step={100} unit="mL" onChange={set('VRI')} />
            <Slider label="Volumen de reserva espiratorio (VRE)" value={v.VRE} min={500} max={1600} step={50} unit="mL" onChange={set('VRE')} />
            <Slider label="Volumen residual (VR)" value={v.VR} min={800} max={3500} step={50} unit="mL" onChange={set('VR')} />
            <button className="btn secondary" onClick={() => setV(REFERENCE_VOLUMES)}>Valores de referencia didácticos</button>
          </div>
          <Assumptions items={[
            'Valores de referencia de un adulto joven de libro de texto: VC 500, VRI 3000, VRE 1100 y VR 1200 mL.',
            'Las capacidades se calculan como sumas de volúmenes; las unidades son mililitros en condiciones BTPS.',
            'El espirómetro solo registra cambios de volumen en la boca: el VR (y por tanto CRF y CPT) no puede medirse con él; requiere pletismografía, dilución de helio o lavado de nitrógeno.',
            'Curva forzada: vaciado exponencial ajustado a un FEV1/FVC típico de cada patrón; la curva flujo–volumen es ilustrativa.',
            'Patrones ilustrativos: no se comparan con ecuaciones de referencia (edad, sexo, talla, origen) ni con límites inferiores de normalidad.',
          ]} />
        </div>
        <div className="stack">
          <div className="card">
            <h3>Espirograma (volumen pulmonar absoluto)</h3>
            <LineChart title="Espirograma: respiración tranquila, inspiración máxima y espiración máxima" x={[0, Math.ceil(tEnd / 5) * 5]} y={[0, Math.ceil(c.CPT / 1000) * 1000 + 500]} xLabel="tiempo (s)" yLabel="volumen pulmonar (mL)"
              series={[{ points: sg.map((p) => ({ x: p.t, y: p.vol })), color: 'var(--accent)', label: 'Volumen pulmonar' }]}
              bands={band && hl ? [{ y0: band[0], y1: band[1], label: `${hl} = ${band[1] - band[0]} mL`, color: SPIROMETRY_MEASURABLE[hl as keyof typeof SPIROMETRY_MEASURABLE] ? '#0057b8' : '#c62828' }] : []}
              markers={[{ y: v.VR, label: 'nivel del VR (nunca se espira)', color: 'var(--bad)' }]} />
            <p className="small muted">La franja roja indica magnitudes que el espirómetro no puede medir. Selecciona una magnitud en la tabla.</p>
          </div>
          <div className="card table-wrap" tabIndex={0} role="region" aria-label="Tabla desplazable">
            <table className="data">
              <thead><tr><th>Magnitud</th><th>Cálculo</th><th>mL</th><th>L</th><th>¿Espirometría?</th></tr></thead>
              <tbody>
                {all.map(([k, val]) => (
                  <tr key={k} style={hl === k ? { background: 'var(--accent-soft)' } : undefined}>
                    <td><button className="chip" aria-pressed={hl === k} onClick={() => setHl(k)}>{k}</button> <span className="small">{NAMES[k]}</span></td>
                    <td className="small">{FORMULA[k] ?? 'volumen'}</td>
                    <td>{val}</td>
                    <td>{(val / 1000).toFixed(2)}</td>
                    <td>{SPIROMETRY_MEASURABLE[k as keyof typeof SPIROMETRY_MEASURABLE] ? <span className="badge ok">Sí</span> : <span className="badge warn" data-testid={`no-medible-${k}`}>No</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="small" style={{ marginTop: 10 }}><strong>Capacidad vital ≠ volumen residual:</strong> la CV ({c.CV} mL) es el máximo que puedes espirar; el VR ({v.VR} mL) es lo que queda dentro y nunca sale.</p>
          </div>
          <div className="card stack">
            <h3>Maniobra forzada (didáctica)</h3>
            <div className="seg-control" role="group" aria-label="Patrón">
              {(['normal', 'obstructivo', 'restrictivo'] as SpiroPattern[]).map((pp) => <button key={pp} aria-pressed={pattern === pp} onClick={() => setPattern(pp)}>{pp[0].toUpperCase() + pp.slice(1)}</button>)}
            </div>
            <div className="grid-2">
              <LineChart title={`Volumen–tiempo, patrón ${pattern}`} x={[0, 6]} y={[0, 5000]} xLabel="tiempo (s)" yLabel="volumen espirado (mL)" height={220}
                series={[{ points: fs.vt.map((p) => ({ x: p.t, y: p.v })), color: '#2a9d8f', label: 'Volumen espirado' }]}
                markers={[{ x: 1, label: 'FEV1' }, { x: 1, y: fs.FEV1, dot: true, color: '#2a9d8f' }, { y: fs.FVC, label: 'FVC' }]} />
              <LineChart title={`Flujo–volumen, patrón ${pattern}`} x={[0, 5000]} y={[0, 10]} xLabel="volumen espirado (mL)" yLabel="flujo (L/s)" height={220}
                series={[{ points: fs.fv.map((p) => ({ x: p.v, y: p.f })), color: '#e76f51', label: 'Flujo espiratorio' }]} />
            </div>
            <dl className="kv small">
              <dt>FVC</dt><dd>{fs.FVC} mL</dd>
              <dt>FEV1</dt><dd>{fs.FEV1} mL</dd>
              <dt>FEV1/FVC</dt><dd data-testid="ratio">{fs.ratio.toFixed(2)}</dd>
              <dt>Flujo pico</dt><dd>{fs.PEF} L/s</dd>
              <dt>Lectura didáctica</dt><dd>{pattern === 'obstructivo' ? 'Cociente reducido y curva flujo–volumen excavada: ejemplo de obstrucción.' : pattern === 'restrictivo' ? 'FVC reducida con cociente conservado: sugiere restricción, que solo se confirma midiendo la CPT (no disponible por espirometría).' : 'Ejemplo de curva sin alteraciones.'}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
