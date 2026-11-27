// Gráfica de líneas en SVG (sin librerías). Accesible: incluye resumen textual.
export interface Series {
  name: string;
  x: number[];
  y: number[];
  color: string;
  dashed?: boolean;
}

interface Props {
  series: Series[];
  xLabel: string;
  yLabel: string;
  yMin: number;
  yMax: number;
  xMin?: number;
  xMax?: number;
  height?: number;
  hLines?: { y: number; label: string }[];
  summary: string;
}

export function LineChart({ series, xLabel, yLabel, yMin, yMax, xMin, xMax, height = 260, hLines = [], summary }: Props) {
  const W = 640;
  const H = height;
  const m = { l: 48, r: 12, t: 12, b: 36 };
  const allX = series.flatMap((s) => s.x);
  const x0 = xMin ?? Math.min(...allX);
  const x1 = xMax ?? Math.max(...allX);
  const sx = (x: number) => m.l + ((x - x0) / (x1 - x0 || 1)) * (W - m.l - m.r);
  const sy = (y: number) => m.t + (1 - (y - yMin) / (yMax - yMin || 1)) * (H - m.t - m.b);
  const yTicks = 5;
  const xTicks = 5;
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label={summary}>
        <rect x={m.l} y={m.t} width={W - m.l - m.r} height={H - m.t - m.b} fill="var(--bg-sunk)" rx="6" />
        {Array.from({ length: yTicks + 1 }, (_, i) => {
          const v = yMin + ((yMax - yMin) * i) / yTicks;
          return (
            <g key={'y' + i}>
              <line x1={m.l} x2={W - m.r} y1={sy(v)} y2={sy(v)} stroke="var(--sep)" />
              <text x={m.l - 6} y={sy(v) + 3} textAnchor="end" fontSize="10" fill="var(--text-3)">{Math.round(v)}</text>
            </g>
          );
        })}
        {Array.from({ length: xTicks + 1 }, (_, i) => {
          const v = x0 + ((x1 - x0) * i) / xTicks;
          return <text key={'x' + i} x={sx(v)} y={H - m.b + 14} textAnchor="middle" fontSize="10" fill="var(--text-3)">{Math.round(v * 10) / 10}</text>;
        })}
        {hLines.map((h) => (
          <g key={h.label}>
            <line x1={m.l} x2={W - m.r} y1={sy(h.y)} y2={sy(h.y)} stroke="var(--warn)" strokeDasharray="4 4" />
            <text x={W - m.r - 4} y={sy(h.y) - 4} textAnchor="end" fontSize="10" fill="var(--warn)">{h.label}</text>
          </g>
        ))}
        {series.map((s) => (
          <polyline
            key={s.name}
            fill="none"
            stroke={s.color}
            strokeWidth="2"
            strokeDasharray={s.dashed ? '5 4' : undefined}
            points={s.x.map((x, i) => `${sx(x).toFixed(1)},${sy(Math.max(yMin, Math.min(yMax, s.y[i]))).toFixed(1)}`).join(' ')}
          />
        ))}
        <text x={(W + m.l) / 2} y={H - 4} textAnchor="middle" fontSize="11" fill="var(--text-2)">{xLabel}</text>
        <text x={12} y={(H - m.b) / 2} textAnchor="middle" fontSize="11" fill="var(--text-2)" transform={`rotate(-90 12 ${(H - m.b) / 2})`}>{yLabel}</text>
      </svg>
      <figcaption className="row tiny" style={{ gap: 14 }}>
        {series.map((s) => (
          <span key={s.name} className="row" style={{ gap: 4 }}>
            <span style={{ width: 14, height: 3, background: s.color, display: 'inline-block', borderRadius: 2 }} />
            {s.name}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
