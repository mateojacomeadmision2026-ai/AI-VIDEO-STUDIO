import { useMemo, useState } from 'react';
import { elbowStatics, kneeStatics, WINTER, LENGTH_FRACTION, G } from './mechanics';
import { LineChart } from '@/components/LineChart';
import { Callout, Card, KeyValue, ModelTag, RefList, Segmented, Slider } from '@/design-system/components';

type Model = 'codo' | 'rodilla';

function Arrow({ x, y, dy, color, label }: { x: number; y: number; dy: number; color: string; label: string }) {
  const y2 = y + dy;
  const head = dy > 0 ? `M${x - 5},${y2 - 8} L${x},${y2} L${x + 5},${y2 - 8}` : `M${x - 5},${y2 + 8} L${x},${y2} L${x + 5},${y2 + 8}`;
  return (
    <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round">
      <line x1={x} y1={y} x2={x} y2={y2} />
      <path d={head} />
      <text x={x + 7} y={(y + y2) / 2} fill="var(--pv-fg)" stroke="none" fontSize="11.5">{label}</text>
    </g>
  );
}

/** Diagrama de cuerpo libre del segmento (vista sagital, escala libre). */
function Diagram({ model, angle, r }: { model: Model; angle: number; r: number }) {
  const ox = 90, oy = 120, len = 230;
  const a = (model === 'codo' ? -angle : angle) * (Math.PI / 180);
  const ex = ox + Math.cos(a) * len, ey = oy - (model === 'codo' ? Math.sin(-a) : -Math.sin(a)) * len * -1;
  const px = (f: number) => ox + Math.cos(a) * len * f;
  const py = (f: number) => oy + Math.sin(a) * len * f * (model === 'codo' ? 1 : 1);
  const comF = model === 'codo' ? WINTER.forearmHand.com : WINTER.legFoot.com;
  const loadF = model === 'codo' ? 1.08 : 1;
  const mx = ox + Math.cos(a) * r * 900;
  const my = oy + Math.sin(a) * r * 900;
  void ex; void ey;
  return (
    <svg viewBox="0 0 400 240" className="w-full" role="img" aria-label="Diagrama de cuerpo libre: segmento, eje articular, peso del segmento, carga y fuerza muscular">
      <line x1="10" y1={oy} x2="390" y2={oy} stroke="var(--chart-grid)" strokeDasharray="4 4" />
      {model === 'codo' ? <line x1={ox} y1={oy} x2={ox} y2={oy - 100} stroke="var(--pv-fg-3)" strokeWidth="10" strokeLinecap="round" opacity="0.5" /> : <line x1={ox - 90} y1={oy} x2={ox} y2={oy} stroke="var(--pv-fg-3)" strokeWidth="12" strokeLinecap="round" opacity="0.5" />}
      <line x1={ox} y1={oy} x2={px(1)} y2={py(1)} stroke="var(--color-bone)" strokeWidth="12" strokeLinecap="round" />
      <circle cx={ox} cy={oy} r="7" fill="var(--pv-bg)" stroke="var(--pv-fg)" strokeWidth="2" />
      <text x={ox - 8} y={oy + 24} fontSize="11" fill="var(--pv-fg-2)" textAnchor="middle">Eje</text>
      <Arrow x={px(comF)} y={py(comF)} dy={42} color="var(--series-1)" label="Peso del segmento" />
      <Arrow x={px(loadF)} y={py(loadF)} dy={60} color="var(--series-2)" label="Carga" />
      <Arrow x={mx} y={my} dy={-70} color="var(--series-3)" label="Fuerza muscular" />
      <text x="390" y="230" fontSize="10" fill="var(--pv-fg-3)" textAnchor="end">Esquema sin escala · {model === 'codo' ? 'ángulo desde la horizontal' : 'flexión de rodilla'}: {angle}°</text>
    </svg>
  );
}

export function ForceSimulator() {
  const [model, setModel] = useState<Model>('codo');
  const [mass, setMass] = useState(70);
  const [height, setHeight] = useState(1.75);
  const [load, setLoad] = useState(5);
  const [angle, setAngle] = useState(0);
  const [r, setR] = useState(0.04);
  const res = model === 'codo' ? elbowStatics({ bodyMass: mass, height, loadKg: load, forearmAngleDeg: angle, momentArmM: r }) : kneeStatics({ bodyMass: mass, height, ankleLoadKg: load, kneeFlexionDeg: angle, momentArmM: r });
  const curve = useMemo(() => Array.from({ length: 91 }, (_, i) => ({ x: i, y: (model === 'codo' ? elbowStatics({ bodyMass: mass, height, loadKg: load, forearmAngleDeg: i, momentArmM: r }) : kneeStatics({ bodyMass: mass, height, ankleLoadKg: load, kneeFlexionDeg: i, momentArmM: r })).muscleForceN })), [model, mass, height, load, r]);
  const n = (v: number, d = 1) => v.toFixed(d);
  const L = model === 'codo' ? LENGTH_FRACTION.forearm * height : LENGTH_FRACTION.leg * height;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <Card>
          <Segmented label="Modelo" value={model} onChange={(m) => { setModel(m); setR(m === 'codo' ? 0.04 : 0.045); setLoad(m === 'codo' ? 5 : 2); setAngle(0); }} options={[{ id: 'codo', label: 'Flexión de codo con carga' }, { id: 'rodilla', label: 'Extensión de rodilla sentado' }]} />
          <div className="mt-3"><Diagram model={model} angle={angle} r={r} /></div>
          <div className="mt-2 flex flex-wrap gap-1.5"><ModelTag kind="modelo-mecanico" /></div>
        </Card>
        <Card>
          <Slider label="Masa corporal hipotética" value={mass} min={40} max={120} unit=" kg" onChange={setMass} />
          <Slider label="Estatura hipotética" value={height} min={1.4} max={2.0} step={0.01} unit=" m" onChange={setHeight} hint={`Longitud del segmento estimada: ${n(L * 100)} cm (${model === 'codo' ? '0,146' : '0,246'} × estatura)`} />
          <Slider label={model === 'codo' ? 'Carga en la mano' : 'Carga en el tobillo'} value={load} min={0} max={model === 'codo' ? 20 : 10} step={0.5} unit=" kg" onChange={setLoad} />
          <Slider label={model === 'codo' ? 'Ángulo del antebrazo respecto a la horizontal' : 'Flexión de rodilla'} value={angle} min={0} max={90} unit="°" onChange={setAngle} />
          <Slider label="Brazo de momento del músculo (supuesto)" value={r} min={0.02} max={0.07} step={0.001} format={(v) => `${(v * 100).toFixed(1)} cm`} onChange={setR} hint="Valor hipotético e ilustrativo: en la realidad varía con el ángulo articular y entre personas." />
        </Card>
      </div>
      <div className="space-y-3">
        <Card>
          <p className="eyebrow mb-2">Resultados del modelo</p>
          <dl>
            <KeyValue k="Peso del segmento">{n(res.segmentWeightN)} N <span className="text-fg-3">({model === 'codo' ? `${WINTER.forearmHand.mass}` : `${WINTER.legFoot.mass}`} × masa × g)</span></KeyValue>
            <KeyValue k="Peso de la carga">{n(res.loadWeightN)} N</KeyValue>
            <KeyValue k="Brazo de palanca del segmento">{n(res.segmentLeverM * 100)} cm</KeyValue>
            <KeyValue k="Brazo de palanca de la carga">{n(res.loadLeverM * 100)} cm</KeyValue>
            <KeyValue k="Momento externo total"><b>{n(res.totalMomentNm, 2)} N·m</b> (segmento {n(res.segmentMomentNm, 2)} + carga {n(res.loadMomentNm, 2)})</KeyValue>
            <KeyValue k="Fuerza muscular requerida"><b className="text-accent">{n(res.muscleForceN, 0)} N</b>{res.ratioToLoad != null && <span className="text-fg-3"> · {n(res.ratioToLoad)} veces el peso de la carga</span>}</KeyValue>
          </dl>
        </Card>
        <LineChart title="Fuerza muscular requerida según el ángulo (resto de parámetros fijos)" series={[{ id: 'f', label: 'Fuerza muscular', points: curve }]} xLabel={model === 'codo' ? 'Ángulo del antebrazo' : 'Flexión de rodilla'} xUnit="°" yLabel="Fuerza" yUnit="N" cursorX={angle} onScrub={(x) => setAngle(Math.round(x))} height={190} csvName={`fuerza-${model}`} caveat="Resultado del modelo estático descrito abajo; no es una medición." />
        <Card>
          <p className="eyebrow mb-2">Ecuaciones</p>
          <pre className="overflow-x-auto rounded-xl bg-surface-2 p-3 font-mono text-[12.5px] leading-relaxed">{model === 'codo'
            ? `ΣM_codo = 0\nF_m · r = (m_s·g·d_s + m_c·g·d_c) · cos θ\nm_s = ${WINTER.forearmHand.mass}·M ; d_s = ${WINTER.forearmHand.com}·L_antebrazo\nL_antebrazo = 0,146·H ; d_c = L_antebrazo + 0,4·(0,108·H)\ng = ${G} m/s²`
            : `ΣM_rodilla = 0\nF_q · r = (m_s·g·d_s + m_c·g·L) · cos φ\nm_s = ${WINTER.legFoot.mass}·M ; d_s = ${WINTER.legFoot.com}·L\nL = 0,246·H (rodilla–tobillo)\ng = ${G} m/s²`}</pre>
          <p className="eyebrow mb-1 mt-3">Supuestos</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">
            <li>Equilibrio estático en el plano sagital (sin aceleraciones).</li>
            <li>Segmento rígido con masa y centro de masa según promedios poblacionales (Winter, 2009).</li>
            <li>Un único músculo equivalente con brazo de momento constante elegido por el usuario.</li>
            <li>{model === 'codo' ? 'Brazo vertical y codo como bisagra pura; carga en la palma.' : 'Muslo horizontal; carga concentrada en el tobillo.'}</li>
          </ul>
          <p className="eyebrow mb-1 mt-3">Limitaciones</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">
            <li>Ignora la co-contracción de antagonistas y el reparto entre sinergistas, por lo que no estima la fuerza de un músculo concreto.</li>
            <li>No calcula la fuerza de reacción articular completa (requeriría la dirección de la fuerza muscular).</li>
            <li>Los parámetros antropométricos son promedios y pueden diferir mucho en una persona.</li>
          </ul>
        </Card>
        <Callout tone="info">Útil para razonar: duplicar la distancia de la carga duplica su momento, y como los brazos de momento musculares son pequeños, las fuerzas musculares superan con mucho a la carga externa.</Callout>
        <Card><RefList ids={['winter-biomechanics', 'neumann-kinesiology']} /></Card>
      </div>
    </div>
  );
}
