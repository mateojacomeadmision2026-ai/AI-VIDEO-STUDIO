import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import type { EntityRef } from '@/domain/model/types';
import { entityPath, ENTITY_LABELS } from '@/domain/model/labels';
import { neighborhood } from '@/data/repository';

const TYPE_COLOR: Record<string, string> = {
  event: '#e2574c',
  civilization: '#d6b26e',
  person: '#6aa6ff',
  place: '#36b3a8',
  route: '#8e7cf0',
};

/** Grafo radial de conexiones navegables entre entidades. */
export function ConnectionGraph({ entity }: { entity: EntityRef }) {
  const navigate = useNavigate();
  const { nodes } = useMemo(() => neighborhood(entity), [entity]);
  const center = nodes[0];
  const others = nodes.slice(1, 15);
  if (!center || others.length === 0) return null;
  const W = 560;
  const H = 360;
  const cx = W / 2;
  const cy = H / 2;
  const rx = 210;
  const ry = 130;
  const positioned = others.map((n, i) => {
    const a = (i / others.length) * Math.PI * 2 - Math.PI / 2;
    return { ...n, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
  });
  const trunc = (s: string, n = 22) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  return (
    <figure className="overflow-hidden rounded-3xl border border-line bg-surface-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="group" aria-label={`Conexiones de ${center.title}`}>
        {positioned.map((n) => (
          <line key={`l-${n.type}-${n.id}`} x1={cx} y1={cy} x2={n.x} y2={n.y} stroke="var(--border-strong)" strokeWidth={1.2} />
        ))}
        <g>
          <circle cx={cx} cy={cy} r={34} fill="var(--surface-solid)" stroke="var(--gold)" strokeWidth={2} />
          <text x={cx} y={cy + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--text)">{trunc(center.title, 16)}</text>
        </g>
        {positioned.map((n) => (
          <g
            key={`n-${n.type}-${n.id}`}
            role="link"
            tabIndex={0}
            aria-label={`${ENTITY_LABELS[n.type]}: ${n.title}`}
            className="cursor-pointer focus:outline-none"
            onClick={() => navigate(entityPath(n.type, n.id))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate(entityPath(n.type, n.id));
              }
            }}
          >
            <circle cx={n.x} cy={n.y} r={9} fill={TYPE_COLOR[n.type] ?? '#999'} stroke="var(--surface-solid)" strokeWidth={2} />
            <text x={n.x} y={n.y + 23} textAnchor="middle" fontSize={11} fill="var(--text)">{trunc(n.title)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="flex flex-wrap gap-3 border-t border-line px-4 py-2.5 text-xs text-muted">
        {Object.entries(TYPE_COLOR).slice(0, 4).map(([t, c]) => (
          <span key={t} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} aria-hidden /> {ENTITY_LABELS[t as keyof typeof ENTITY_LABELS]}
          </span>
        ))}
        <span className="ml-auto">Pulsa un nodo para navegar</span>
      </figcaption>
    </figure>
  );
}
