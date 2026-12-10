import { useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/design-system/Icon';
import { downloadText } from '@/utils/text';

export interface Series {
  id: string;
  label: string;
  points: { x: number; y: number }[];
  /** 1–3: ranura de la paleta categórica. */
  slot?: 1 | 2 | 3;
  dashed?: boolean;
}

export interface LineChartProps {
  title: string;
  series: Series[];
  xLabel: string;
  yLabel: string;
  xUnit?: string;
  yUnit?: string;
  /** Cursor vertical sincronizado (p. ej., con una animación 3D). */
  cursorX?: number | null;
  bands?: { from: number; to: number; label: string }[];
  caveat?: ReactNode;
  height?: number;
  xDomain?: [number, number];
  yDomain?: [number, number];
  onScrub?: (x: number) => void;
  csvName?: string;
}

function niceTicks(min: number, max: number, count = 5) {
  const span = max - min || 1;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= count) ?? mag * 10;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
}

/**
 * Gráfica de líneas accesible: un solo eje Y, rejilla recesiva, cruz + tooltip al pasar,
 * leyenda para ≥2 series, vista de tabla, zoom en X y exportación CSV.
 */
export function LineChart({ title, series, xLabel, yLabel, xUnit = '', yUnit = '', cursorX, bands, caveat, height = 240, xDomain, yDomain, onScrub, csvName }: LineChartProps) {
  const uid = useId();
  const [hover, setHover] = useState<number | null>(null);
  const [zoom, setZoom] = useState<[number, number] | null>(null);
  const [table, setTable] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const W = 640, H = height, m = { l: 48, r: 14, t: 12, b: 38 };
  const all = series.flatMap((s) => s.points);
  const fullX: [number, number] = xDomain ?? [Math.min(...all.map((p) => p.x)), Math.max(...all.map((p) => p.x))];
  const [x0, x1] = zoom ?? fullX;
  const vis = all.filter((p) => p.x >= x0 && p.x <= x1);
  let [y0, y1] = yDomain ?? [Math.min(...vis.map((p) => p.y)), Math.max(...vis.map((p) => p.y))];
  if (!yDomain) { const pad = (y1 - y0) * 0.1 || 1; y0 -= pad; y1 += pad; }
  const sx = (x: number) => m.l + ((x - x0) / (x1 - x0 || 1)) * (W - m.l - m.r);
  const sy = (y: number) => H - m.b - ((y - y0) / (y1 - y0 || 1)) * (H - m.t - m.b);
  const xt = niceTicks(x0, x1, 6);
  const yt = niceTicks(y0, y1, 5);
  const paths = useMemo(() => series.map((s) => s.points.filter((p) => p.x >= x0 - 1e-9 && p.x <= x1 + 1e-9).map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join('')), [series, x0, x1, y0, y1]); // eslint-disable-line react-hooks/exhaustive-deps

  const toX = (clientX: number) => {
    const r = svg.current!.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    return x0 + ((px - m.l) / (W - m.l - m.r)) * (x1 - x0);
  };
  const nearest = (s: Series, x: number) => s.points.reduce((b, p) => (Math.abs(p.x - x) < Math.abs(b.x - x) ? p : b), s.points[0]!);
  const fmt = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1));

  const exportCsv = () => {
    const xs = [...new Set(series.flatMap((s) => s.points.map((p) => p.x)))].sort((a, b) => a - b);
    const head = [`${xLabel}${xUnit ? ` (${xUnit})` : ''}`, ...series.map((s) => `${s.label}${yUnit ? ` (${yUnit})` : ''}`)].join(',');
    const rows = xs.map((x) => [x, ...series.map((s) => s.points.find((p) => p.x === x)?.y.toFixed(3) ?? '')].join(','));
    downloadText(`${csvName ?? 'datos'}.csv`, [`# ${title}`, head, ...rows].join('\n'), 'text/csv');
  };

  const hx = hover ?? null;
  return (
    <figure className="card p-4" aria-labelledby={`${uid}-t`}>
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <figcaption id={`${uid}-t`} className="text-sm font-semibold">{title}</figcaption>
        <div className="flex gap-1">
          {zoom && <button className="chip" onClick={() => setZoom(null)}><Icon name="zoomOut" size={13} />Restablecer</button>}
          <button className="chip" onClick={() => setZoom([x0 + (x1 - x0) * 0.25, x1 - (x1 - x0) * 0.25])} aria-label="Acercar en el eje X"><Icon name="zoomIn" size={13} />Zoom</button>
          <button className="chip" onClick={() => setTable((t) => !t)} aria-pressed={table}><Icon name="grid" size={13} />Tabla</button>
          <button className="chip" onClick={exportCsv}><Icon name="download" size={13} />CSV</button>
        </div>
      </div>
      {series.length >= 2 && (
        <ul className="mb-1 flex flex-wrap gap-3 text-xs text-fg-2" aria-label="Leyenda">
          {series.map((s) => (
            <li key={s.id} className="flex items-center gap-1.5">
              <svg width="18" height="8" aria-hidden="true"><line x1="1" y1="4" x2="17" y2="4" stroke={`var(--series-${s.slot ?? 1})`} strokeWidth="2.5" strokeDasharray={s.dashed ? '4 3' : undefined} strokeLinecap="round" /></svg>
              {s.label}
            </li>
          ))}
        </ul>
      )}
      {table ? (
        <div className="max-h-64 overflow-auto text-xs">
          <table className="w-full tabular">
            <thead className="sticky top-0 bg-elevated"><tr><th className="p-1 text-left">{xLabel} {xUnit && `(${xUnit})`}</th>{series.map((s) => <th key={s.id} className="p-1 text-right">{s.label} {yUnit && `(${yUnit})`}</th>)}</tr></thead>
            <tbody>
              {series[0]!.points.filter((_, i) => i % Math.max(1, Math.round(series[0]!.points.length / 40)) === 0).map((p) => (
                <tr key={p.x} className="border-t border-line"><td className="p-1">{fmt(p.x)}</td>{series.map((s) => <td key={s.id} className="p-1 text-right">{fmt(nearest(s, p.x).y)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-pan-y select-none"
          role="img"
          aria-label={`${title}. Eje X: ${xLabel}${xUnit ? ` en ${xUnit}` : ''}. Eje Y: ${yLabel}${yUnit ? ` en ${yUnit}` : ''}.`}
          onPointerMove={(e) => setHover(Math.min(x1, Math.max(x0, toX(e.clientX))))}
          onPointerLeave={() => setHover(null)}
          onPointerDown={(e) => onScrub?.(Math.min(x1, Math.max(x0, toX(e.clientX))))}
        >
          {bands?.filter((b) => b.to > x0 && b.from < x1).map((b, i) => (
            <g key={b.label}>
              {i % 2 === 0 && <rect x={sx(Math.max(x0, b.from))} y={m.t} width={sx(Math.min(x1, b.to)) - sx(Math.max(x0, b.from))} height={H - m.t - m.b} fill="var(--chart-band)" />}
            </g>
          ))}
          {yt.map((v) => (
            <g key={`y${v}`}>
              <line x1={m.l} x2={W - m.r} y1={sy(v)} y2={sy(v)} stroke="var(--chart-grid)" />
              <text x={m.l - 6} y={sy(v)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--pv-fg-3)">{v}</text>
            </g>
          ))}
          {y0 < 0 && y1 > 0 && <line x1={m.l} x2={W - m.r} y1={sy(0)} y2={sy(0)} stroke="var(--chart-axis)" />}
          {xt.map((v) => <text key={`x${v}`} x={sx(v)} y={H - m.b + 16} textAnchor="middle" fontSize="11" fill="var(--pv-fg-3)">{v}</text>)}
          <text x={(m.l + W - m.r) / 2} y={H - 4} textAnchor="middle" fontSize="11.5" fill="var(--pv-fg-2)">{xLabel}{xUnit && ` (${xUnit})`}</text>
          <text transform={`translate(12 ${(m.t + H - m.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize="11.5" fill="var(--pv-fg-2)">{yLabel}{yUnit && ` (${yUnit})`}</text>
          {paths.map((d, i) => <path key={series[i]!.id} d={d} fill="none" stroke={`var(--series-${series[i]!.slot ?? i + 1})`} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={series[i]!.dashed ? '6 4' : undefined} />)}
          {cursorX != null && cursorX >= x0 && cursorX <= x1 && <line x1={sx(cursorX)} x2={sx(cursorX)} y1={m.t} y2={H - m.b} stroke="var(--pv-fg)" strokeWidth="1.25" strokeDasharray="3 3" />}
          {hx != null && (
            <g pointerEvents="none">
              <line x1={sx(hx)} x2={sx(hx)} y1={m.t} y2={H - m.b} stroke="var(--chart-axis)" />
              {series.map((s, i) => { const p = nearest(s, hx); return <circle key={s.id} cx={sx(p.x)} cy={sy(p.y)} r="4.5" fill={`var(--series-${s.slot ?? i + 1})`} stroke="var(--pv-elevated)" strokeWidth="2" />; })}
            </g>
          )}
        </svg>
      )}
      {hx != null && !table && (
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs tabular text-fg-2" aria-live="polite">
          <span className="text-fg">{xLabel}: {fmt(hx)}{xUnit}</span>
          {series.map((s) => <span key={s.id}>{s.label}: <b className="text-fg">{fmt(nearest(s, hx).y)}{yUnit}</b></span>)}
        </div>
      )}
      {caveat && <p className="mt-2 text-[11.5px] leading-snug text-fg-3">{caveat}</p>}
    </figure>
  );
}
