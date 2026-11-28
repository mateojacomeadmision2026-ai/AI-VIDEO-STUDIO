import { useMemo, useState } from 'react';
import { forceVelocity } from '../lib/physio';
import { Notice, PageTitle, Segmented } from '../components/ui';

type Mode = 'isometrica' | 'concentrica' | 'excentrica';

export function ContractionLab() {
  const [load, setLoad] = useState(60); // % de F0
  const [k, setK] = useState(0.25);
  const [ecc, setEcc] = useState(1.5);
  const loadRel = load / 100;
  // velocidad de equilibrio: buscamos v tal que F(v) = carga
  const vEq = useMemo(() => {
    let lo = -1, hi = 1;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (forceVelocity(mid, k, ecc) > loadRel) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }, [loadRel, k, ecc]);
  const mode: Mode = Math.abs(vEq) < 0.005 ? 'isometrica' : vEq > 0 ? 'concentrica' : 'excentrica';
  const W = 380, H = 220, x0 = 40, y0 = 180;
  const X = (v: number) => x0 + ((v + 1) / 2) * (W - 60); const Y = (f: number) => y0 - (f / 1.7) * 150;
  const pts = Array.from({ length: 101 }, (_, i) => -1 + i * 0.02).map((v) => `${X(v)},${Y(forceVelocity(v, k, ecc))}`).join(' ');
  const [demo, setDemo] = useState<Mode>('concentrica');
  const desc: Record<Mode, string> = {
    isometrica: 'La fuerza muscular iguala la carga: no hay cambio de longitud del conjunto músculo-tendón (p. ej., sostener un vaso).',
    concentrica: 'La fuerza supera la carga y el músculo se acorta (p. ej., subir una pesa con el bíceps).',
    excentrica: 'La carga supera la fuerza y el músculo se alarga mientras se contrae, frenando el movimiento (p. ej., bajar escaleras con el cuádriceps).',
  };
  return (
    <>
      <PageTitle title="Contracción y tipos de fibra" lead="Compara tipos de contracción, la relación fuerza–velocidad y las características de fibras y tipos de músculo." />
      <div className="split">
        <div className="card stack">
          <h2 style={{ margin: 0 }}>Fuerza–velocidad (modelo de Hill)</h2>
          <label className="lbl" htmlFor="load">Carga externa: {load} % de la fuerza isométrica máxima (F₀)</label>
          <input id="load" type="range" min={0} max={160} value={load} onChange={(e) => setLoad(Number(e.target.value))} />
          <p data-testid="contraction-mode" style={{ margin: 0 }}>Resultado: <strong>{mode === 'isometrica' ? 'Isométrica' : mode === 'concentrica' ? 'Concéntrica' : 'Excéntrica'}</strong> · velocidad relativa {vEq > 0 ? 'de acortamiento' : vEq < 0 ? 'de alargamiento' : ''} {Math.abs(vEq).toFixed(2)} × v<sub>máx</sub></p>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Curva fuerza–velocidad">
            <title>Curva fuerza–velocidad educativa</title>
            <line x1={x0} y1={y0} x2={W - 10} y2={y0} stroke="var(--fg-3)" /><line x1={X(0)} y1={y0 + 4} x2={X(0)} y2={20} stroke="var(--fg-3)" strokeDasharray="3 3" />
            <line x1={x0} y1={Y(1)} x2={W - 10} y2={Y(1)} stroke="var(--fg-3)" strokeDasharray="2 4" /><text x={W - 12} y={Y(1) - 4} fontSize="10" textAnchor="end" fill="var(--fg-3)">F₀</text>
            <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
            <line x1={x0} y1={Y(loadRel)} x2={W - 10} y2={Y(loadRel)} stroke="var(--blue)" strokeWidth={1.5} />
            <circle cx={X(vEq)} cy={Y(Math.min(loadRel, forceVelocity(vEq, k, ecc)))} r={6} fill="var(--blue)" />
            <text x={X(-0.5)} y={y0 + 18} fontSize="10" textAnchor="middle" fill="var(--fg-3)">← Alargamiento (excéntrica)</text>
            <text x={X(0.5)} y={y0 + 18} fontSize="10" textAnchor="middle" fill="var(--fg-3)">Acortamiento (concéntrica) →</text>
          </svg>
          <details>
            <summary className="small">Supuestos</summary>
            <p className="small">Rama concéntrica: ecuación de Hill normalizada F/F₀ = (1 − v)/(1 + v/k) con k = a/F₀ ajustable (por defecto 0,25, valor ilustrativo habitual). Rama excéntrica: curva saturante hasta {ecc.toFixed(2)} × F₀ (supuesto ilustrativo, no medido). Músculo totalmente activado, sin fatiga ni efectos de longitud.</p>
            <label className="lbl" htmlFor="k">k = a/F₀: {k.toFixed(2)}</label><input id="k" type="range" min={0.1} max={0.5} step={0.01} value={k} onChange={(e) => setK(Number(e.target.value))} />
            <label className="lbl" htmlFor="ecc">Máximo excéntrico: {ecc.toFixed(2)} × F₀</label><input id="ecc" type="range" min={1.1} max={1.8} step={0.05} value={ecc} onChange={(e) => setEcc(Number(e.target.value))} />
          </details>
        </div>
        <div className="card stack">
          <h2 style={{ margin: 0 }}>Comparar tipos de contracción</h2>
          <Segmented label="Tipo" value={demo} onChange={setDemo} options={[{ value: 'isometrica', label: 'Isométrica' }, { value: 'concentrica', label: 'Concéntrica' }, { value: 'excentrica', label: 'Excéntrica' }]} />
          <svg viewBox="0 0 300 120" role="img" aria-label={`Esquema de contracción ${demo}`}>
            <rect x={20} y={50} width={demo === 'concentrica' ? 150 : demo === 'excentrica' ? 230 : 190} height={24} rx={12} fill="color-mix(in srgb, var(--l-sup) 35%, var(--bg-soft))" stroke="var(--l-sup)" style={{ transition: 'width .6s ease' }} />
            <text x={150} y={30} textAnchor="middle" fontSize="12" fill="var(--fg-2)">{demo === 'isometrica' ? 'Longitud constante' : demo === 'concentrica' ? 'Se acorta ←' : 'Se alarga →'}</text>
            <text x={150} y={105} textAnchor="middle" fontSize="11" fill="var(--fg-3)">Fuerza {demo === 'isometrica' ? '= carga' : demo === 'concentrica' ? '> carga' : '< carga'}</text>
          </svg>
          <p className="small">{desc[demo]}</p>
        </div>
      </div>
      <h2>Tipos de fibra del músculo esquelético</h2>
      <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabla (desplazable horizontalmente)"><table className="t">
        <thead><tr><th>Propiedad</th><th>Tipo I</th><th>Tipo IIa</th><th>Tipo IIx</th></tr></thead>
        <tbody>
          <tr><td>Velocidad de contracción</td><td>Lenta</td><td>Rápida</td><td>Muy rápida</td></tr>
          <tr><td>Metabolismo predominante</td><td>Oxidativo</td><td>Oxidativo-glucolítico</td><td>Glucolítico</td></tr>
          <tr><td>Mitocondrias / mioglobina</td><td>Abundantes</td><td>Intermedias</td><td>Escasas</td></tr>
          <tr><td>Resistencia a la fatiga</td><td>Alta</td><td>Intermedia</td><td>Baja</td></tr>
          <tr><td>Tamaño de la unidad motora</td><td>Pequeña</td><td>Intermedia</td><td>Grande</td></tr>
          <tr><td>Ejemplo de predominio</td><td>Sóleo (postural)</td><td>Mixto en la mayoría</td><td>Esfuerzos breves y potentes</td></tr>
        </tbody>
      </table></div>
      <h2>Esquelético, cardíaco y liso</h2>
      <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabla (desplazable horizontalmente)"><table className="t">
        <thead><tr><th>Característica</th><th>Esquelético</th><th>Cardíaco</th><th>Liso</th></tr></thead>
        <tbody>
          <tr><td>Estriaciones</td><td>Sí</td><td>Sí</td><td>No</td></tr>
          <tr><td>Núcleos</td><td>Múltiples, periféricos</td><td>1–2, centrales</td><td>1, central</td></tr>
          <tr><td>Control</td><td>Voluntario (somático)</td><td>Involuntario, marcapasos intrínseco</td><td>Involuntario (autónomo, hormonal, local)</td></tr>
          <tr><td>Regulación del Ca²⁺</td><td>Troponina; DHPR–RyR1 mecánico</td><td>Troponina; Ca²⁺ inducido por Ca²⁺ (RyR2)</td><td>Calmodulina–MLCK</td></tr>
          <tr><td>Uniones entre células</td><td>No</td><td>Discos intercalares</td><td>Uniones comunicantes (unitario)</td></tr>
          <tr><td>Tétanos fisiológico</td><td>Posible</td><td>No (refractario largo)</td><td>Tono sostenido</td></tr>
        </tbody>
      </table></div>
      <Notice>Curvas y esquemas didácticos con supuestos explícitos; no son mediciones.</Notice>
    </>
  );
}
