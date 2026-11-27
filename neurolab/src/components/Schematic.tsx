import type { KeyboardEvent } from 'react';
import type { Shape, View } from '../diagrams/views';

interface Props {
  view: View;
  hiddenLayers?: Set<string>;
  selectedId?: string | null;
  onSelect?: (s: Shape) => void;
  showLabels?: boolean;
  /** Si se indica, solo estas estructuras aparecen a plena opacidad. */
  focusIds?: Set<string> | null;
  ariaLabel?: string;
  hideBadge?: boolean;
}

export function ShapeEl({ s, selected, dim, onSelect }: { s: Shape; selected: boolean; dim: boolean; onSelect?: (s: Shape) => void }) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(s);
    }
  };
  const common = {
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': s.label,
    'aria-pressed': selected,
    'data-shape': s.id,
    'data-layer': s.layer,
    onClick: () => onSelect?.(s),
    onKeyDown: onKey,
  };
  const cls = `shape ${s.fill ? 'f-' + s.fill : ''} ${selected ? 'selected' : ''} ${dim ? 'dim' : ''}`;
  if (s.line) {
    return (
      <g {...common} className={`line-group ${dim ? 'dim' : ''}`}>
        <title>{s.label}</title>
        <path d={s.line.d} className={`shape line-shape ${s.line.cls} ${selected ? 'selected' : ''} ${dim ? 'dim' : ''}`} style={{ strokeWidth: selected ? s.line.width + 2 : s.line.width }} strokeDasharray={s.line.dash} />
        <path d={s.line.d} className="hit" />
      </g>
    );
  }
  return (
    <g {...common}>
      <title>{s.label}</title>
      {s.ellipse ? <ellipse cx={s.ellipse[0]} cy={s.ellipse[1]} rx={s.ellipse[2]} ry={s.ellipse[3]} className={cls} /> : <path d={s.d} className={cls} />}
    </g>
  );
}

export function Schematic({ view, hiddenLayers, selectedId, onSelect, showLabels = true, focusIds, ariaLabel, hideBadge }: Props) {
  const visible = view.shapes.filter((s) => !hiddenLayers?.has(s.layer));
  const [, , W, H] = view.viewBox.split(' ').map(Number);
  return (
    <div className="schematic-wrap">
      <svg className="schematic" viewBox={view.viewBox} role="group" aria-label={ariaLabel ?? `${view.title}. Esquema funcional simplificado.`} data-view={view.id}>
        {visible.map((s) => (
          <ShapeEl key={s.id} s={s} selected={selectedId === s.id} dim={!!focusIds && !focusIds.has(s.id)} onSelect={onSelect} />
        ))}
        {showLabels
          ? visible
              .filter((s) => !focusIds || focusIds.has(s.id))
              .map((s) => (
                <text key={'t-' + s.id} x={s.lx} y={s.ly} textAnchor="middle" className="label">
                  {s.short ?? s.label.replace(/ \((der|izq)\.\)$/, '')}
                </text>
              ))
          : null}
        {view.orientation.top ? <text x={W / 2} y={11} textAnchor="middle" className="axis">{view.orientation.top}</text> : null}
        {view.orientation.bottom ? <text x={W / 2} y={H - 4} textAnchor="middle" className="axis">{view.orientation.bottom}</text> : null}
        {view.orientation.left ? <text x={6} y={H / 2} className="axis" transform={`rotate(-90 6 ${H / 2})`} textAnchor="middle" dy="6">{view.orientation.left}</text> : null}
        {view.orientation.right ? <text x={W - 6} y={H / 2} className="axis" transform={`rotate(90 ${W - 6} ${H / 2})`} textAnchor="middle" dy="6">{view.orientation.right}</text> : null}
      </svg>
      {hideBadge ? null : <div className="schematic-badge">Esquema simplificado · no es neuroimagen</div>}
    </div>
  );
}
