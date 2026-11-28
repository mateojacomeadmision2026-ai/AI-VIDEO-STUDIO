export interface Series { points: { x: number; y: number }[]; color: string; label: string; dash?: string; width?: number }
export interface Marker { x?: number; y?: number; label?: string; color?: string; dot?: boolean }
export interface Band { y0: number; y1: number; label: string; color: string }

/** Gráfica de líneas SVG ligera (sin dependencias externas). */
export function LineChart({ series, x, y, xLabel, yLabel, markers = [], bands = [], height = 240, logX = false, title }: {
  series: Series[]; x: [number, number]; y: [number, number]; xLabel: string; yLabel: string; markers?: Marker[]; bands?: Band[]; height?: number; logX?: boolean; title: string;
}) {
  const W = 520, H = height, ml = 54, mr = 14, mt = 12, mb = 42;
  const fx = (v: number) => {
    if (logX) { const l0 = Math.log10(x[0]), l1 = Math.log10(x[1]); return ml + ((Math.log10(Math.max(v, x[0])) - l0) / (l1 - l0)) * (W - ml - mr); }
    return ml + ((v - x[0]) / (x[1] - x[0])) * (W - ml - mr);
  };
  const fy = (v: number) => mt + (1 - (v - y[0]) / (y[1] - y[0])) * (H - mt - mb);
  const ticks = (a: number, b: number, n = 5) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const xt = logX ? [0.01, 0.1, 1, 10, 100].filter((t) => t >= x[0] && t <= x[1]) : ticks(x[0], x[1]);
  const fmt = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(0) : Math.abs(v) >= 1 ? v.toFixed(1).replace(/\.0$/, '') : v.toFixed(2).replace(/0$/, ''));
  return (
    <figure style={{ margin: 0 }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
        <title>{title}</title>
        {bands.map((b) => (
          <g key={b.label}>
            <rect x={ml} width={W - ml - mr} y={fy(b.y1)} height={Math.max(0, fy(b.y0) - fy(b.y1))} fill={b.color} opacity={0.18} />
            <text x={W - mr - 4} y={fy((b.y0 + b.y1) / 2) + 4} textAnchor="end">{b.label}</text>
          </g>
        ))}
        {ticks(y[0], y[1]).map((t) => (
          <g key={`y${t}`}><path className="grid-line" d={`M${ml},${fy(t)} H${W - mr}`} /><text x={ml - 6} y={fy(t) + 4} textAnchor="end">{fmt(t)}</text></g>
        ))}
        {xt.map((t) => (
          <g key={`x${t}`}><path className="grid-line" d={`M${fx(t)},${mt} V${H - mb}`} /><text x={fx(t)} y={H - mb + 16} textAnchor="middle">{fmt(t)}</text></g>
        ))}
        <path className="axis" d={`M${ml},${mt} V${H - mb} H${W - mr}`} fill="none" />
        <text x={(ml + W - mr) / 2} y={H - 6} textAnchor="middle">{xLabel}</text>
        <text x={14} y={(mt + H - mb) / 2} textAnchor="middle" transform={`rotate(-90 14 ${(mt + H - mb) / 2})`}>{yLabel}</text>
        {series.map((s) => (
          <path key={s.label} className="series" stroke={s.color} strokeDasharray={s.dash} strokeWidth={s.width}
            d={s.points.filter((p) => Number.isFinite(p.y)).map((p, i) => `${i ? 'L' : 'M'}${fx(p.x).toFixed(1)},${fy(Math.max(y[0], Math.min(y[1], p.y))).toFixed(1)}`).join(' ')} />
        ))}
        {markers.map((m, i) => (
          <g key={i}>
            {m.x !== undefined && m.y === undefined && <path d={`M${fx(m.x)},${mt} V${H - mb}`} stroke={m.color ?? 'var(--fg-3)'} strokeDasharray="4 3" />}
            {m.y !== undefined && m.x === undefined && <path d={`M${ml},${fy(m.y)} H${W - mr}`} stroke={m.color ?? 'var(--fg-3)'} strokeDasharray="4 3" />}
            {m.x !== undefined && m.y !== undefined && m.dot && <circle cx={fx(m.x)} cy={fy(m.y)} r={5} fill={m.color ?? 'var(--accent)'} stroke="var(--bg-elev)" strokeWidth={2} />}
            {m.label && <text x={m.x !== undefined ? fx(m.x) + 6 : ml + 6} y={m.y !== undefined ? fy(m.y) - 7 : mt + 12} style={{ fill: m.color ?? 'var(--fg-2)' }}>{m.label}</text>}
          </g>
        ))}
      </svg>
      <figcaption className="legend" style={{ marginTop: 4 }}>
        {series.map((s) => <span key={s.label}><i style={{ background: s.color }} />{s.label}</span>)}
      </figcaption>
    </figure>
  );
}

export function Slider({ label, value, min, max, step, unit, onChange, format }: { label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (v: number) => void; format?: (v: number) => string }) {
  const id = `sl-${label.replace(/\W+/g, '-')}`;
  return (
    <label className="field" htmlFor={id}>
      <span>{label}: <strong style={{ color: 'var(--fg)' }}>{format ? format(value) : value}{unit ? ` ${unit}` : ''}</strong></span>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Assumptions({ items }: { items: string[] }) {
  return (
    <details className="card" open>
      <summary style={{ cursor: 'pointer', fontWeight: 650 }}>Supuestos del modelo</summary>
      <ul className="assumptions">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </details>
  );
}
