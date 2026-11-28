import type { ReactElement } from 'react';
import { SarcomereSVG } from './SarcomereSVG';

function TiposMusculo() {
  return (
    <svg viewBox="0 0 600 200" role="img" aria-label="Esquema comparativo de los tres tipos de músculo">
      <title>Esquema: esquelético, cardíaco y liso (no a escala)</title>
      <g fontSize="13" fill="var(--fg-2)" textAnchor="middle">
        <text x="100" y="190">Esquelético</text><text x="300" y="190">Cardíaco</text><text x="500" y="190">Liso</text>
      </g>
      <g>{[0, 1, 2].map((r) => <g key={r}><rect x={30} y={30 + r * 45} width={140} height={34} rx={14} fill="color-mix(in srgb, var(--l-sup) 25%, var(--bg-soft))" stroke="var(--l-sup)" />
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1={40 + i * 10} y1={32 + r * 45} x2={40 + i * 10} y2={62 + r * 45} stroke="var(--l-sup)" strokeWidth={1} />)}
        <ellipse cx={60 + r * 30} cy={32 + r * 45} rx={7} ry={3} fill="var(--l-pro)" /><ellipse cx={130 - r * 10} cy={62 + r * 45} rx={7} ry={3} fill="var(--l-pro)" /></g>)}</g>
      <g>
        <path d="M220 50h60l20 25h60M300 75v50m-80 0h80l20 25h40" fill="none" stroke="var(--l-sup)" strokeWidth={22} strokeLinejoin="round" opacity={0.35} />
        {[[250, 50], [330, 75], [250, 125], [350, 150]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={7} ry={4} fill="var(--l-pro)" />)}
        {[290, 310].map((x) => <line key={x} x1={x} y1={58} x2={x + 6} y2={92} stroke="var(--fg)" strokeWidth={3} />)}
        <text x="318" y="112" fontSize="11" fill="var(--fg-3)">disco intercalar</text>
      </g>
      <g>{[0, 1, 2, 3].map((i) => <g key={i}><path d={`M${420 + (i % 2) * 20} ${45 + i * 34}q80 -18 160 0q-80 18 -160 0z`} fill="color-mix(in srgb, var(--l-int) 25%, var(--bg-soft))" stroke="var(--l-int)" /><ellipse cx={500 + (i % 2) * 10} cy={45 + i * 34} rx={9} ry={3} fill="var(--l-pro)" /></g>)}</g>
    </svg>
  );
}

function Jerarquia() {
  const items = ['Músculo (epimisio)', 'Fascículo (perimisio)', 'Fibra (endomisio)', 'Miofibrilla', 'Sarcómero', 'Actina · Miosina'];
  return (
    <svg viewBox="0 0 640 120" role="img" aria-label="Jerarquía estructural del músculo esquelético">
      <title>Jerarquía: del músculo a los miofilamentos</title>
      {items.map((t, i) => {
        const x = 10 + i * 105; const r = 40 - i * 5;
        return <g key={t}>
          <circle cx={x + 45} cy={50} r={r} fill="color-mix(in srgb, var(--l-sup) 18%, var(--bg-soft))" stroke="var(--l-sup)" />
          <text x={x + 45} y={108} fontSize="11" textAnchor="middle" fill="var(--fg-2)">{t}</text>
          {i < items.length - 1 && <path d={`M${x + 45 + r + 4} 50h${105 - 2 * r + 6}`} stroke="var(--fg-3)" markerEnd="url(#ar)" />}
        </g>;
      })}
      <defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--fg-3)" /></marker></defs>
    </svg>
  );
}

function UNM() {
  return (
    <svg viewBox="0 0 600 220" role="img" aria-label="Esquema de la unión neuromuscular">
      <title>Unión neuromuscular (esquema)</title>
      <path d="M260 10v60q0 30 40 30h0q40 0 40-30V10" fill="color-mix(in srgb, var(--blue) 15%, var(--bg-soft))" stroke="var(--blue)" strokeWidth={2} />
      {[[280, 70], [300, 80], [320, 70], [290, 55], [312, 55]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill="var(--bg-elev)" stroke="var(--blue)" />)}
      <rect x={120} y={120} width={360} height={60} rx={10} fill="color-mix(in srgb, var(--l-sup) 18%, var(--bg-soft))" stroke="var(--l-sup)" />
      <path d="M240 120q20 -10 30 0t30 0 30 0 30 0" fill="none" stroke="var(--l-sup)" strokeWidth={2} />
      {[270, 300, 330].map((x) => <rect key={x} x={x - 4} y={114} width={8} height={8} fill="var(--green)" />)}
      <g fontSize="12" fill="var(--fg-2)">
        <text x={350} y={30}>Terminal axónico (motoneurona)</text>
        <text x={350} y={60}>Vesículas de ACh</text>
        <text x={360} y={112}>Receptores nicotínicos</text>
        <text x={140} y={200}>Fibra muscular: placa motora → potencial de acción → túbulos T</text>
        <text x={140} y={104}>Hendidura sináptica (acetilcolinesterasa)</text>
      </g>
    </svg>
  );
}

function Palancas() {
  const lever = (x: number, title: string, f: number, r: number, fulcrum: number) => (
    <g key={title}>
      <line x1={x} y1={80} x2={x + 160} y2={80} stroke="var(--fg)" strokeWidth={5} strokeLinecap="round" />
      <path d={`M${x + fulcrum - 10} 100l10-18 10 18z`} fill="var(--fg-3)" />
      <path d={`M${x + f} 30v40`} stroke="var(--accent)" strokeWidth={3} markerEnd="url(#arR)" />
      <rect x={x + r - 10} y={84} width={20} height={20} fill="var(--l-pro)" />
      <text x={x + 80} y={135} textAnchor="middle" fontSize="13" fill="var(--fg-2)">{title}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 600 150" role="img" aria-label="Tres clases de palanca">
      <title>Clases de palanca: F fuerza (rojo), fulcro (triángulo), R resistencia (cuadro)</title>
      <defs><marker id="arR" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--accent)" /></marker></defs>
      {lever(15, 'Clase 1: F – fulcro – R', 10, 150, 80)}
      {lever(215, 'Clase 2: fulcro – R – F', 150, 80, 10)}
      {lever(415, 'Clase 3: fulcro – F – R', 60, 150, 10)}
    </svg>
  );
}

export function Diagram({ id }: { id: string }) {
  const map: Record<string, ReactElement> = {
    'tipos-musculo': <TiposMusculo />, jerarquia: <Jerarquia />, unm: <UNM />, palancas: <Palancas />,
    sarcomero: <SarcomereSVG L={2.2} />,
  };
  const el = map[id];
  if (!el) return null;
  return <figure className="svgbox" style={{ margin: '12px 0' }}>{el}<figcaption className="small muted" style={{ padding: '4px 8px' }}>Esquema didáctico vectorial, no a escala ni derivado de imagen real.</figcaption></figure>;
}
