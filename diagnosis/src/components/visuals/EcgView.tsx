import { useMemo, useRef, useState } from 'react';
import type { EcgSpec } from '@/engine/types';
import { beatTimes, LEADS, tracePath } from './ecgModel';

const COL_S = 2.5;
const ROW_H = 30;

function Grid({ w, h }: { w: number; h: number }) {
  const small: string[] = [];
  const big: string[] = [];
  for (let x = 0; x <= w; x += 1) (x % 5 === 0 ? big : small).push(`M${x},0V${h}`);
  for (let y = 0; y <= h; y += 1) (y % 5 === 0 ? big : small).push(`M0,${y}H${w}`);
  return (
    <g aria-hidden="true">
      <path d={small.join('')} stroke="var(--grid)" strokeWidth={0.1} />
      <path d={big.join('')} stroke="var(--grid)" strokeWidth={0.3} />
    </g>
  );
}

/** ECG de 12 derivaciones + tira de ritmo con calibrador interactivo. Trazado didáctico generado, no un registro real. */
export function EcgView({ spec, title = 'ECG de 12 derivaciones', interactive = true }: { spec: EcgSpec; title?: string; interactive?: boolean }) {
  const beats = useMemo(() => beatTimes(spec, 10.5), [spec]);
  const W = COL_S * 25 * 4;
  const H = ROW_H * 4;
  const twelve = useMemo(
    () =>
      LEADS.map((lead, i) => {
        const col = Math.floor(i / 3);
        const row = i % 3;
        return { lead, d: tracePath(spec, lead, col * COL_S, COL_S, beats, col * COL_S * 25, row * ROW_H + ROW_H / 2 + 3), x: col * COL_S * 25, y: row * ROW_H + 6 };
      }),
    [spec, beats],
  );
  const rhythm = useMemo(() => tracePath(spec, 'II', 0, 10, beats, 0, 3 * ROW_H + ROW_H / 2 + 3), [spec, beats]);
  const [cal, setCal] = useState<[number, number]>([beats[1] ?? 1, beats[2] ?? 2]);
  const next = useRef(0);
  const svgRef = useRef<SVGSVGElement>(null);

  const onClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!interactive || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mmX = ((e.clientX - rect.left) / rect.width) * W;
    const mmY = ((e.clientY - rect.top) / rect.height) * H;
    if (mmY < 3 * ROW_H) return;
    const t = Math.max(0, Math.min(10, mmX / 25));
    setCal((c) => {
      const n: [number, number] = [...c];
      n[next.current] = t;
      next.current = 1 - next.current;
      return n;
    });
  };
  const dt = Math.abs(cal[1] - cal[0]);
  return (
    <figure className="m-0">
      <div className="overflow-x-auto rounded-lg border border-line">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block min-w-[640px] w-full bg-surface"
          role="img"
          aria-label={`${title}. Ritmo ${spec.rhythm}, frecuencia aproximada ${spec.rate} lpm. Trazado didáctico generado.`}
          onClick={onClick}
        >
          <Grid w={W} h={H} />
          {twelve.map((l) => (
            <g key={l.lead}>
              <text x={l.x + 1.5} y={l.y} fontSize={3.5} fill="var(--muted)">{l.lead}</text>
              <path d={l.d} fill="none" stroke="var(--ink)" strokeWidth={0.35} strokeLinejoin="round" />
            </g>
          ))}
          <text x={1.5} y={3 * ROW_H + 6} fontSize={3.5} fill="var(--muted)">II (ritmo)</text>
          <path d={rhythm} fill="none" stroke="var(--ink)" strokeWidth={0.35} />
          {interactive &&
            cal.map((t, i) => (
              <line key={i} x1={t * 25} x2={t * 25} y1={3 * ROW_H} y2={H} stroke="var(--info)" strokeWidth={0.4} strokeDasharray="1.5 1" />
            ))}
        </svg>
      </div>
      {interactive && (
        <div className="mt-2 grid gap-2 text-sm sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          {[0, 1].map((i) => (
            <label key={i} className="block">
              <span className="text-muted">Calibrador {i === 0 ? 'A' : 'B'} (s)</span>
              <input
                type="range"
                min={0}
                max={10}
                step={0.01}
                value={cal[i]}
                onChange={(e) => setCal((c) => (i === 0 ? [Number(e.target.value), c[1]] : [c[0], Number(e.target.value)]))}
                className="w-full accent-[var(--info)]"
              />
            </label>
          ))}
          <output className="tabular card px-3 py-2" aria-live="polite">
            Δ {Math.round(dt * 1000)} ms{dt > 0.2 ? ` · ≈ ${Math.round(60 / dt)} lpm si es un intervalo RR` : ''}
          </output>
        </div>
      )}
      <figcaption className="mt-1 text-xs text-muted">
        Papel a 25 mm/s y 10 mm/mV: cuadro pequeño = 40 ms; cuadro grande = 200 ms. {interactive && 'Toca la tira de ritmo para colocar los calibradores. '}
        Trazado generado con un modelo didáctico simplificado: no es un registro de un paciente real.
      </figcaption>
    </figure>
  );
}
