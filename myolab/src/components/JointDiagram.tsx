import type { Movement } from '../data/types';

type View = 'sagital' | 'frontal' | 'transversal';
interface Spec { prox: number; base: number; sign: 1 | -1; proxLabel: string; distLabel: string; bar?: boolean; tri?: boolean }

/** Convenciones del esquema (ángulos SVG: 0° = derecha, 90° = abajo). Derecha = anterior (sagital) o lateral (frontal). */
const SPECS: Record<string, Partial<Record<View, Spec>>> = {
  hombro: { sagital: { prox: -90, base: 90, sign: -1, proxLabel: 'Tronco', distLabel: 'Brazo' }, frontal: { prox: -90, base: 90, sign: -1, proxLabel: 'Tronco', distLabel: 'Brazo' } },
  codo: { sagital: { prox: -90, base: 90, sign: -1, proxLabel: 'Brazo', distLabel: 'Antebrazo' } },
  muneca: { sagital: { prox: -90, base: 90, sign: -1, proxLabel: 'Antebrazo', distLabel: 'Mano' }, frontal: { prox: -90, base: 90, sign: -1, proxLabel: 'Antebrazo', distLabel: 'Mano' } },
  dedos: { sagital: { prox: -90, base: 90, sign: -1, proxLabel: 'Metacarpo', distLabel: 'Dedo' } },
  cadera: { sagital: { prox: -90, base: 90, sign: -1, proxLabel: 'Pelvis', distLabel: 'Muslo' }, frontal: { prox: -90, base: 90, sign: -1, proxLabel: 'Pelvis', distLabel: 'Muslo' } },
  rodilla: { sagital: { prox: -90, base: 90, sign: 1, proxLabel: 'Muslo', distLabel: 'Pierna' } },
  tobillo: { sagital: { prox: -90, base: 0, sign: -1, proxLabel: 'Pierna', distLabel: 'Pie' } },
  subastragalina: { frontal: { prox: -90, base: 0, sign: -1, proxLabel: 'Pierna', distLabel: 'Planta', bar: true } },
  cervical: { sagital: { prox: 90, base: -90, sign: 1, proxLabel: 'Tórax', distLabel: 'Cabeza/cuello' }, frontal: { prox: 90, base: -90, sign: 1, proxLabel: 'Tórax', distLabel: 'Cabeza/cuello' } },
  tronco: { sagital: { prox: 90, base: -90, sign: 1, proxLabel: 'Pelvis', distLabel: 'Tronco' }, frontal: { prox: 90, base: -90, sign: 1, proxLabel: 'Pelvis', distLabel: 'Tronco' } },
  atm: { sagital: { prox: 180, base: 20, sign: 1, proxLabel: 'Cráneo', distLabel: 'Mandíbula' } },
  escapulotoracica: { frontal: { prox: -90, base: 0, sign: -1, proxLabel: 'Tórax', distLabel: 'Escápula', tri: true } },
};

const VIEW_HINT: Record<View, [string, string]> = { sagital: ['Posterior', 'Anterior'], frontal: ['Medial', 'Lateral'], transversal: ['Medial', 'Lateral'] };
const VIEW_NAME: Record<View, string> = { sagital: 'Vista lateral (plano sagital)', frontal: 'Vista anterior (plano frontal)', transversal: 'Vista superior (plano transversal)' };

const pt = (cx: number, cy: number, len: number, deg: number) => [cx + len * Math.cos((deg * Math.PI) / 180), cy + len * Math.sin((deg * Math.PI) / 180)];

export function JointDiagram({ jointId, movement, angle, active }: { jointId: string; movement: Movement; angle: number; active?: boolean }) {
  const W = 320, H = 300, cx = 160, cy = 150, L = 105;
  if (!movement.anim) {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Movimiento cualitativo: ${movement.es}`}>
        <title>{movement.es}: representación cualitativa, sin ángulo</title>
        <circle cx={cx} cy={cy} r={60} fill="var(--bg-soft)" stroke="var(--fg-3)" />
        <path d={`M${cx - 40} ${cy}a40 40 0 0 1 80 0`} fill="none" stroke="var(--accent)" strokeWidth={4} markerEnd="url(#jarr)" />
        <defs><marker id="jarr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--accent)" /></marker></defs>
        <text x={cx} y={cy + 95} textAnchor="middle" fontSize="13" fill="var(--fg-2)">{movement.es}</text>
        <text x={cx} y={cy + 115} textAnchor="middle" fontSize="11" fill="var(--fg-3)">Sin animación angular (movimiento no planar simple)</text>
      </svg>
    );
  }
  const view = movement.anim.view;
  const [left, right] = VIEW_HINT[view];
  if (view === 'transversal') {
    const th = -90 + angle;
    const [x, y] = pt(cx, cy, 80, th);
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${movement.es}: ${Math.round(angle)} grados`}>
        <title>{`${VIEW_NAME[view]} — ${movement.es} ${Math.round(Math.abs(angle))}° (esquema, no medición)`}</title>
        <text x={cx} y={20} textAnchor="middle" fontSize="11" fill="var(--fg-3)">Anterior ↑ · {VIEW_NAME[view]}</text>
        <circle cx={cx} cy={cy} r={70} fill="color-mix(in srgb, var(--l-sup) 14%, var(--bg-soft))" stroke="var(--fg-3)" />
        <line x1={cx} y1={cy} x2={cx} y2={cy - 80} stroke="var(--fg-3)" strokeDasharray="4 4" />
        <line x1={cx} y1={cy} x2={x} y2={y} stroke={active ? 'var(--accent)' : 'var(--fg)'} strokeWidth={6} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={7} fill="var(--fg)" />
        <text x={20} y={H - 14} fontSize="11" fill="var(--fg-3)">← {left}</text><text x={W - 20} y={H - 14} fontSize="11" textAnchor="end" fill="var(--fg-3)">{right} →</text>
        <text x={cx} y={H - 30} textAnchor="middle" fontSize="20" fontWeight={700} fill="var(--fg)">{Math.round(Math.abs(angle))}°</text>
      </svg>
    );
  }
  const spec = SPECS[jointId]?.[view] ?? { prox: -90, base: 90, sign: -1 as const, proxLabel: 'Proximal', distLabel: 'Distal' };
  const th = spec.base + spec.sign * angle;
  const [px, py] = pt(cx, cy, L, spec.prox);
  const [dx, dy] = pt(cx, cy, L, th);
  const [bx, by] = pt(cx, cy, L * 0.6, spec.base);
  const arcR = 42;
  const [a1x, a1y] = pt(cx, cy, arcR, spec.base);
  const [a2x, a2y] = pt(cx, cy, arcR, th);
  const sweep = spec.sign * angle < 0 ? 0 : 1;
  const large = Math.abs(angle) > 180 ? 1 : 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${movement.es}: ${Math.round(Math.abs(angle))} grados`}>
      <title>{`${VIEW_NAME[view]} — ${movement.es} ${Math.round(Math.abs(angle))}° (esquema, no medición)`}</title>
      <text x={cx} y={16} textAnchor="middle" fontSize="11" fill="var(--fg-3)">{VIEW_NAME[view]}</text>
      <line x1={cx} y1={cy} x2={bx} y2={by} stroke="var(--fg-3)" strokeDasharray="4 4" />
      {spec.tri ? (
        <g transform={`rotate(${-angle} ${cx} ${cy})`}>
          <path d={`M${cx - 45} ${cy - 50}L${cx + 45} ${cy - 50}L${cx - 30} ${cy + 70}z`} fill="color-mix(in srgb, var(--l-int) 22%, var(--bg-soft))" stroke={active ? 'var(--accent)' : 'var(--fg)'} strokeWidth={3} />
          <text x={cx + 50} y={cy - 54} fontSize="11" fill="var(--fg-3)">acromion</text><text x={cx - 30} y={cy + 86} fontSize="11" fill="var(--fg-3)" textAnchor="middle">ángulo inferior</text>
        </g>
      ) : (
        <>
          <line x1={cx} y1={cy} x2={px} y2={py} stroke="var(--fg-2)" strokeWidth={12} strokeLinecap="round" opacity={0.55} />
          {spec.bar ? (() => { const [ox, oy] = pt(cx, cy + 20, 60, th + 180); const [ex, ey] = pt(cx, cy + 20, 60, th); return <line x1={ox} y1={oy} x2={ex} y2={ey} stroke={active ? 'var(--accent)' : 'var(--fg)'} strokeWidth={10} strokeLinecap="round" />; })()
            : <line x1={cx} y1={cy} x2={dx} y2={dy} stroke={active ? 'var(--accent)' : 'var(--fg)'} strokeWidth={10} strokeLinecap="round" />}
          {Math.abs(angle) > 0.5 && !spec.bar && <path d={`M${a1x} ${a1y}A${arcR} ${arcR} 0 ${large} ${sweep} ${a2x} ${a2y}`} fill="none" stroke="var(--accent)" strokeWidth={2.5} />}
        </>
      )}
      <circle cx={cx} cy={cy} r={9} fill="var(--bg-elev)" stroke="var(--fg)" strokeWidth={3} />
      <text x={px + (spec.prox === 180 ? -4 : 10)} y={py + (spec.prox === 90 ? -6 : 14)} fontSize="11" fill="var(--fg-3)">{spec.proxLabel}</text>
      {!spec.tri && <text x={dx + 8} y={dy} fontSize="11" fill="var(--fg-2)">{spec.distLabel}</text>}
      <text x={14} y={H - 12} fontSize="11" fill="var(--fg-3)">← {left}</text><text x={W - 14} y={H - 12} fontSize="11" textAnchor="end" fill="var(--fg-3)">{right} →</text>
      <text x={W - 14} y={40} textAnchor="end" fontSize="22" fontWeight={700} fill="var(--fg)">{Math.round(Math.abs(angle))}°</text>
    </svg>
  );
}
