import type { KeyboardEvent } from 'react';

export const MAP_LABELS: Record<string, string> = {
  cabeza: 'Cabeza', cuello: 'Cuello', torax: 'Tórax', espalda: 'Espalda', abdomen: 'Abdomen', pelvis: 'Pelvis y periné',
  hombro: 'Hombro y cintura escapular', brazo: 'Brazo', antebrazo: 'Antebrazo', mano: 'Mano', cadera: 'Región glútea / cadera',
  muslo: 'Muslo', pierna: 'Pierna', pie: 'Pie',
};

type Shape = { id: string; d: string };
const sym = (id: string, left: string, right: string): Shape[] => [{ id, d: left }, { id, d: right }];
const rr = (x: number, y: number, w: number, h: number, r = 8) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1-${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1-${r}-${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r}-${r}z`;
const el = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0-${2 * rx} 0z`;

const COMMON: Shape[] = [
  { id: 'cabeza', d: el(100, 38, 22, 28) },
  { id: 'cuello', d: rr(89, 63, 22, 20, 5) },
  ...sym('hombro', el(63, 97, 15, 14), el(137, 97, 15, 14)),
  ...sym('brazo', rr(46, 106, 19, 62, 9), rr(135, 106, 19, 62, 9)),
  ...sym('antebrazo', rr(40, 170, 17, 64, 8), rr(143, 170, 17, 64, 8)),
  ...sym('mano', el(48, 248, 10, 15), el(152, 248, 10, 15)),
  ...sym('muslo', rr(73, 226, 26, 88, 12), rr(101, 226, 26, 88, 12)),
  ...sym('pierna', rr(75, 318, 22, 80, 10), rr(103, 318, 22, 80, 10)),
  ...sym('pie', el(85, 410, 13, 7), el(115, 410, 13, 7)),
];
const ANTERIOR: Shape[] = [
  { id: 'torax', d: rr(70, 83, 60, 60, 14) },
  { id: 'abdomen', d: rr(73, 145, 54, 48, 10) },
  { id: 'pelvis', d: 'M72 195h56l-6 30H78z' },
  ...COMMON,
];
const POSTERIOR: Shape[] = [
  { id: 'espalda', d: rr(70, 83, 60, 110, 14) },
  ...sym('cadera', el(86, 210, 15, 15), el(114, 210, 15, 15)),
  ...COMMON,
];

export function BodyMap({ view, highlight = [], selected, onSelect, title }: {
  view: 'anterior' | 'posterior'; highlight?: string[]; selected?: string; onSelect?: (id: string) => void; title?: string;
}) {
  const shapes = view === 'anterior' ? ANTERIOR : POSTERIOR;
  const key = (e: KeyboardEvent, id: string) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(id); } };
  return (
    <svg viewBox="0 0 200 430" role="group" aria-label={title ?? `Mapa corporal esquemático, vista ${view}`} style={{ maxHeight: 520 }}>
      <title>{title ?? `Esquema topográfico (${view}), no a escala`}</title>
      <g>
        {shapes.map((s, i) => {
          const on = highlight.includes(s.id) || selected === s.id;
          return (
            <path key={s.id + i} d={s.d} className="hit" data-region={s.id}
              fill={selected === s.id ? 'var(--accent)' : on ? 'color-mix(in srgb, var(--accent) 45%, var(--bg-soft))' : 'var(--bg-soft)'}
              stroke="var(--fg-3)" strokeWidth={0.8}
              tabIndex={onSelect && i === shapes.findIndex((x) => x.id === s.id) ? 0 : -1}
              role={onSelect ? 'button' : undefined}
              aria-label={MAP_LABELS[s.id]} aria-pressed={onSelect ? selected === s.id : undefined}
              onClick={() => onSelect?.(s.id)} onKeyDown={(e) => key(e, s.id)}>
              <title>{MAP_LABELS[s.id]}</title>
            </path>
          );
        })}
      </g>
      <text x="100" y="427" textAnchor="middle" fontSize="9" fill="var(--fg-3)">{view === 'anterior' ? 'Vista anterior' : 'Vista posterior'} · esquema, no a escala</text>
    </svg>
  );
}
