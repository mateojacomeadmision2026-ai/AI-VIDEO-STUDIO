import { useMemo, useRef, useState } from 'react';
import { Badge, Button, Callout, Card, ModelTag, RefList, Segmented, Slider } from '@/design-system/components';

/**
 * Goniómetro virtual 2D.
 * - Modo esquema: un miembro esquemático en vista lateral con un ángulo "real" del modelo; el estudiante
 *   coloca fulcro y brazos y compara su lectura con el valor del modelo.
 * - Modo foto: mide ángulos sobre una imagen propia (procesada solo en el dispositivo).
 * Las mediciones sobre simulaciones o fotografías NO tienen exactitud clínica.
 */

interface JointProc {
  id: string;
  name: string;
  fulcrum: string;
  fixed: string;
  moving: string;
  position: string;
  ref: string;
  len: [number, number];
  /** Ángulo entre segmentos en posición 0 del movimiento (180° = alineados). */
}

const PROCS: JointProc[] = [
  { id: 'rodilla', name: 'Flexión de rodilla', fulcrum: 'Epicóndilo lateral del fémur', fixed: 'Línea media lateral del fémur, hacia el trocánter mayor', moving: 'Línea media lateral del peroné, hacia el maléolo lateral', position: 'Decúbito prono o supino, según la técnica', ref: 'AAOS: 0–135°', len: [150, 140] },
  { id: 'codo', name: 'Flexión de codo', fulcrum: 'Epicóndilo lateral del húmero', fixed: 'Línea media lateral del húmero, hacia el acromion', moving: 'Línea media lateral del radio, hacia la apófisis estiloides radial', position: 'Supino, brazo junto al cuerpo, antebrazo en supinación', ref: 'AAOS: 0–150°', len: [130, 120] },
  { id: 'cadera', name: 'Flexión de cadera', fulcrum: 'Cara lateral de la articulación, sobre el trocánter mayor', fixed: 'Línea media lateral de la pelvis', moving: 'Línea media lateral del fémur, hacia el epicóndilo lateral', position: 'Supino, rodilla flexionada', ref: 'AAOS: 0–120°', len: [120, 160] },
  { id: 'hombro', name: 'Flexión de hombro', fulcrum: 'Cara lateral del tubérculo mayor, próximo al centro de la articulación', fixed: 'Paralelo a la línea media axilar del tórax', moving: 'Línea media lateral del húmero, hacia el epicóndilo lateral', position: 'Supino, rodillas flexionadas', ref: 'AAOS: 0–180°', len: [140, 130] },
  { id: 'tobillo', name: 'Flexión dorsal de tobillo', fulcrum: 'Cara lateral del maléolo lateral', fixed: 'Línea media lateral del peroné, hacia la cabeza del peroné', moving: 'Paralelo a la cara lateral del 5.º metatarsiano', position: 'Sedestación con rodilla a 90° o supino', ref: 'AAOS: 0–20°', len: [150, 90] },
];

type P = { x: number; y: number };
const ang = (a: P, o: P, b: P) => {
  const u = { x: a.x - o.x, y: a.y - o.y }, v = { x: b.x - o.x, y: b.y - o.y };
  const d = Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y);
  return d ? (Math.acos(Math.max(-1, Math.min(1, (u.x * v.x + u.y * v.y) / d))) * 180) / Math.PI : 0;
};

function useDrag(svg: React.RefObject<SVGSVGElement | null>, set: (p: P) => void) {
  return (e: React.PointerEvent) => {
    e.preventDefault();
    const el = svg.current!;
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const vb = el.viewBox.baseVal;
      set({ x: ((ev.clientX - r.left) / r.width) * vb.width, y: ((ev.clientY - r.top) / r.height) * vb.height });
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
}

function GonioOverlay({ o, a, b, setO, setA, setB, svg }: { o: P; a: P; b: P; setO: (p: P) => void; setA: (p: P) => void; setB: (p: P) => void; svg: React.RefObject<SVGSVGElement | null> }) {
  const dO = useDrag(svg, setO), dA = useDrag(svg, setA), dB = useDrag(svg, setB);
  const measured = ang(a, o, b);
  const a1 = Math.atan2(a.y - o.y, a.x - o.x), a2 = Math.atan2(b.y - o.y, b.x - o.x);
  const r = 38;
  let diff = a2 - a1; while (diff > Math.PI) diff -= 2 * Math.PI; while (diff < -Math.PI) diff += 2 * Math.PI;
  const large = Math.abs(diff) > Math.PI ? 1 : 0;
  const sweep = diff > 0 ? 1 : 0;
  const handle = (p: P, on: (e: React.PointerEvent) => void, label: string, color: string) => (
    <g style={{ cursor: 'grab' }} onPointerDown={on} role="slider" aria-label={label} aria-valuetext={`${Math.round(p.x)}, ${Math.round(p.y)}`} tabIndex={0}>
      <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
      <circle cx={p.x} cy={p.y} r="8" fill={color} stroke="white" strokeWidth="2" />
    </g>
  );
  return (
    <g>
      <line x1={o.x} y1={o.y} x2={a.x} y2={a.y} stroke="#4cc3ff" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
      <line x1={o.x} y1={o.y} x2={b.x} y2={b.y} stroke="#ffc24b" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
      <path d={`M ${o.x + r * Math.cos(a1)} ${o.y + r * Math.sin(a1)} A ${r} ${r} 0 ${large} ${sweep} ${o.x + r * Math.cos(a2)} ${o.y + r * Math.sin(a2)}`} fill="none" stroke="white" strokeWidth="2" />
      <text x={o.x + 50} y={o.y - 12} fontSize="16" fontWeight="700" fill="var(--pv-fg)">{measured.toFixed(0)}°</text>
      {handle(a, dA, 'Extremo del brazo fijo', '#4cc3ff')}
      {handle(b, dB, 'Extremo del brazo móvil', '#ffc24b')}
      {handle(o, dO, 'Fulcro del goniómetro', '#ff6b6b')}
    </g>
  );
}

function SchematicMode() {
  const [procId, setProcId] = useState('rodilla');
  const proc = PROCS.find((p) => p.id === procId)!;
  const [modelAngle, setModelAngle] = useState(60);
  const [reveal, setReveal] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const J: P = { x: 210, y: 170 };
  const prox: P = { x: J.x - proc.len[0], y: J.y };
  const isAnkle = proc.id === 'tobillo';
  const theta = ((isAnkle ? 90 - modelAngle : modelAngle) * Math.PI) / 180;
  const dist: P = isAnkle ? { x: J.x + Math.cos(-theta) * proc.len[1], y: J.y - Math.sin(-theta) * proc.len[1] } : { x: J.x + Math.cos(theta) * proc.len[1], y: J.y + Math.sin(theta) * proc.len[1] };
  const [o, setO] = useState<P>({ x: 220, y: 120 });
  const [a, setA] = useState<P>({ x: 90, y: 110 });
  const [b, setB] = useState<P>({ x: 340, y: 110 });
  const measured = ang(a, o, b);
  const reading = isAnkle ? Math.abs(90 - measured) : 180 - measured;
  const truth = modelAngle;
  const err = Math.abs(reading - truth);
  const reset = () => { setO({ x: 220, y: 120 }); setA({ x: 90, y: 110 }); setB({ x: 340, y: 110 }); setReveal(false); };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Card className="p-2">
        <svg ref={svg} viewBox="0 0 420 340" className="w-full touch-none select-none rounded-2xl bg-surface-2" role="application" aria-label={`Goniómetro sobre esquema de ${proc.name}. Arrastra el fulcro (rojo) y los brazos (azul y ámbar).`}>
          <line x1={prox.x} y1={prox.y} x2={J.x} y2={J.y} stroke="var(--color-bone)" strokeWidth="22" strokeLinecap="round" />
          <line x1={J.x} y1={J.y} x2={dist.x} y2={dist.y} stroke="var(--color-bone)" strokeWidth="18" strokeLinecap="round" />
          <circle cx={J.x} cy={J.y} r="13" fill="var(--color-bone)" stroke="var(--pv-fg-3)" />
          <circle cx={prox.x + 6} cy={prox.y} r="5" fill="var(--pv-fg-3)" />
          <circle cx={dist.x} cy={dist.y} r="5" fill="var(--pv-fg-3)" />
          <text x={prox.x} y={prox.y - 18} fontSize="11" fill="var(--pv-fg-2)">Segmento proximal</text>
          <text x={Math.min(360, dist.x)} y={Math.min(330, dist.y + 24)} fontSize="11" fill="var(--pv-fg-2)" textAnchor="middle">Segmento distal</text>
          <GonioOverlay o={o} a={a} b={b} setO={setO} setA={setA} setB={setB} svg={svg} />
        </svg>
        <div className="flex flex-wrap items-center gap-2 p-2">
          <Badge tone="accent">Tu lectura: {reading.toFixed(0)}°</Badge>
          {reveal ? <Badge tone={err <= 5 ? 'ok' : err <= 10 ? 'warn' : 'danger'}>Ángulo del modelo: {truth}° · diferencia {err.toFixed(0)}°</Badge> : <Button size="sm" onClick={() => setReveal(true)}>Comparar con el modelo</Button>}
          <Button size="sm" icon="reset" onClick={reset}>Recolocar</Button>
        </div>
      </Card>
      <div className="space-y-3">
        <Card>
          <label className="text-sm font-medium" htmlFor="gon-j">Medición</label>
          <select id="gon-j" className="field mt-1 w-full" value={procId} onChange={(e) => { setProcId(e.target.value); reset(); }}>{PROCS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <Slider label="Ángulo del modelo (oculto al practicar)" value={modelAngle} min={isAnkle ? -20 : 0} max={isAnkle ? 20 : 130} unit="°" onChange={(v) => { setModelAngle(v); setReveal(false); }} format={(v) => (reveal ? `${v}°` : '—')} />
          <dl className="mt-2 space-y-2 text-sm">
            <div><dt className="font-semibold text-[#ff6b6b]">Fulcro</dt><dd className="text-fg-2">{proc.fulcrum}</dd></div>
            <div><dt className="font-semibold text-[#4cc3ff]">Brazo fijo</dt><dd className="text-fg-2">{proc.fixed}</dd></div>
            <div><dt className="font-semibold text-[#ffc24b]">Brazo móvil</dt><dd className="text-fg-2">{proc.moving}</dd></div>
            <div><dt className="font-semibold">Posición</dt><dd className="text-fg-2">{proc.position}</dd></div>
            <div><dt className="font-semibold">Referencia</dt><dd className="text-fg-2">{proc.ref} (Norkin y White, 2016)</dd></div>
          </dl>
        </Card>
        <ModelTag kind="medida-usuario" />
        <Callout tone="warn">Práctica de colocación sobre un esquema: la lectura no tiene exactitud clínica. La goniometría real requiere palpación de referencias óseas y estandarización.</Callout>
      </div>
    </div>
  );
}

function PhotoMode() {
  const [url, setUrl] = useState<string | null>(null);
  const [dim, setDim] = useState({ w: 600, h: 400 });
  const svg = useRef<SVGSVGElement>(null);
  const [o, setO] = useState<P>({ x: 300, y: 200 });
  const [a, setA] = useState<P>({ x: 150, y: 200 });
  const [b, setB] = useState<P>({ x: 420, y: 120 });
  const measured = ang(a, o, b);
  const onFile = (f: File) => {
    const u = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const s = 600 / img.width;
      setDim({ w: 600, h: img.height * s });
      setO({ x: 300, y: (img.height * s) / 2 }); setA({ x: 150, y: (img.height * s) / 2 }); setB({ x: 420, y: (img.height * s) / 3 });
      setUrl(u);
    };
    img.src = u;
  };
  return (
    <div className="space-y-3">
      <label className="field flex cursor-pointer items-center justify-center text-sm font-medium text-accent">
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        {url ? 'Cambiar imagen' : 'Elegir una fotografía (se procesa solo en este dispositivo)'}
      </label>
      {url && (
        <Card className="p-2">
          <svg ref={svg} viewBox={`0 0 ${dim.w} ${dim.h}`} className="w-full touch-none select-none rounded-xl" role="application" aria-label="Fotografía con goniómetro superpuesto">
            <image href={url} x="0" y="0" width={dim.w} height={dim.h} />
            <GonioOverlay o={o} a={a} b={b} setO={setO} setA={setA} setB={setB} svg={svg} />
          </svg>
          <p className="p-2 text-sm">Ángulo entre los brazos: <b>{measured.toFixed(0)}°</b> · complementario: {(180 - measured).toFixed(0)}°</p>
        </Card>
      )}
      <Callout tone="info">La imagen no se guarda ni se envía. Las mediciones en fotografías dependen de la perspectiva y la posición de la cámara (error de paralaje).</Callout>
    </div>
  );
}

export function Goniometer() {
  const [mode, setMode] = useState<'esquema' | 'foto'>('esquema');
  const view = useMemo(() => (mode === 'esquema' ? <SchematicMode /> : <PhotoMode />), [mode]);
  return (
    <div className="space-y-3">
      <Segmented label="Modo" value={mode} onChange={setMode} options={[{ id: 'esquema', label: 'Práctica sobre esquema' }, { id: 'foto', label: 'Sobre fotografía' }]} />
      {view}
      <RefList ids={['norkin-goniometry']} />
    </div>
  );
}
