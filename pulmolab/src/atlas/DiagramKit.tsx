import { createContext, useContext, type ReactNode, type KeyboardEvent } from 'react';
import { getFicha } from '../content';

export interface DiagramCtx {
  selected?: string | null;
  highlight?: string[] | null;
  onSelect?: (id: string) => void;
  showLabels: boolean;
  /** false = solo ilustración (sin botones enfocables). */
  interactive?: boolean;
}
const Ctx = createContext<DiagramCtx>({ showLabels: true });
export const DiagramProvider = Ctx.Provider;
export const useDiagram = () => useContext(Ctx);

/** Región clicable/enfocable enlazada a una ficha. */
export function R({ id, children, label }: { id: string; children: ReactNode; label?: string }) {
  const { selected, highlight, onSelect, interactive } = useDiagram();
  const name = label ?? getFicha(id)?.nombre ?? id;
  if (interactive === false) return <g data-id={id}>{children}</g>;
  const cls = ['region'];
  if (selected === id) cls.push('selected');
  if (highlight && highlight.length && !highlight.includes(id)) cls.push('dim');
  const act = () => onSelect?.(id);
  return (
    <g
      className={cls.join(' ')}
      data-id={id}
      role="button"
      tabIndex={0}
      aria-label={name}
      aria-pressed={selected === id}
      onClick={(e) => { e.stopPropagation(); act(); }}
      onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } }}
    >
      <title>{name}</title>
      {children}
    </g>
  );
}

/** Etiqueta con línea guía. (x,y) = punto anatómico; (tx,ty) = texto. */
export function L({ x, y, tx, ty, text, anchor }: { x: number; y: number; tx: number; ty: number; text: string; anchor?: 'start' | 'end' | 'middle' }) {
  const { showLabels } = useDiagram();
  if (!showLabels) return null;
  const a = anchor ?? (tx < x ? 'end' : 'start');
  const w = text.length * 6.3 + 6;
  const bx = a === 'end' ? tx - w + 2 : a === 'middle' ? tx - w / 2 : tx - 3;
  return (
    <g aria-hidden="true">
      <path className="leader" d={`M${x},${y} L${tx},${ty}`} />
      <rect className="label-bg" x={bx} y={ty - 9} width={w} height={13} rx={3} />
      <text className="label" x={tx} y={ty + 1} textAnchor={a}>{text}</text>
    </g>
  );
}

export interface DiagramDef {
  id: string;
  titulo: string;
  descripcion: string;
  viewBox: string;
  /** IDs de ficha presentes como regiones (para identificación visual y validación). */
  regiones: string[];
  render: () => ReactNode;
  nota?: string;
}
