import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { prog } from "../anim";
import { C, FONT_BODY } from "../theme";

export type Series = {
  points: [number, number][]; // valores normalizados 0..1
  color: string;
  at: number;
  dur?: number;
  width?: number;
  dashed?: boolean;
  label?: string;
  labelAt?: number; // índice del punto donde colocar la etiqueta
  glow?: boolean;
};

const pathFrom = (pts: [number, number][], w: number, h: number) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${(x * w).toFixed(1)},${((1 - y) * h).toFixed(1)}`).join(" ");

const lengthOf = (pts: [number, number][], w: number, h: number) => {
  let L = 0;
  for (let i = 1; i < pts.length; i++) {
    L += Math.hypot((pts[i][0] - pts[i - 1][0]) * w, (pts[i][1] - pts[i - 1][1]) * h);
  }
  return L;
};

/** Gráfico de líneas animado (los trazos se dibujan progresivamente). */
export const LineChart: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  series: Series[];
  xLabel?: string;
  yLabel?: string;
  xTicks?: { at: number; label: string }[];
  at: number;
  opacity?: number;
  children?: React.ReactNode;
}> = ({ x, y, w, h, series, xLabel, yLabel, xTicks = [], at, opacity = 1, children }) => {
  const f = useCurrentFrame();
  const axes = prog(f, at, 14);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity }}>
      <svg width={w} height={h} style={{ overflow: "visible", position: "absolute" }}>
        <defs>
          <filter id="glw" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <line x1={0} y1={h} x2={w * axes} y2={h} stroke="rgba(200,220,255,0.5)" strokeWidth={2} />
        <line x1={0} y1={h} x2={0} y2={h - h * axes} stroke="rgba(200,220,255,0.5)" strokeWidth={2} />
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={0} x2={w} y1={h * g} y2={h * g} stroke="rgba(200,220,255,0.07)" strokeWidth={1} />
        ))}
        {series.map((s, i) => {
          const L = lengthOf(s.points, w, h);
          const p = prog(f, s.at, s.dur ?? 40, Easing.inOut(Easing.cubic));
          return (
            <path
              key={i}
              d={pathFrom(s.points, w, h)}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width ?? 5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.dashed ? "10 10" : `${L} ${L}`}
              strokeDashoffset={s.dashed ? 0 : L * (1 - p)}
              opacity={s.dashed ? p : 1}
              filter={s.glow === false ? undefined : "url(#glw)"}
            />
          );
        })}
      </svg>
      {series.map((s, i) => {
        if (!s.label) return null;
        const idx = s.labelAt ?? s.points.length - 1;
        const [px, py] = s.points[idx];
        const p = prog(f, s.at + (s.dur ?? 40) * 0.8, 12);
        return (
          <div
            key={`l${i}`}
            style={{
              position: "absolute",
              left: px * w + 14,
              top: (1 - py) * h - 18,
              color: s.color,
              fontFamily: FONT_BODY,
              fontWeight: 700,
              fontSize: 24,
              opacity: p,
              whiteSpace: "nowrap",
              textShadow: "0 2px 8px #000",
            }}
          >
            {s.label}
          </div>
        );
      })}
      {xLabel ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            width: w,
            top: h + (xTicks.length ? 46 : 14),
            textAlign: "center",
            color: C.muted,
            fontFamily: FONT_BODY,
            fontSize: 22,
            opacity: axes,
          }}
        >
          {xLabel}
        </div>
      ) : null}
      {xTicks.map((t) => (
        <div
          key={t.label}
          style={{
            position: "absolute",
            left: t.at * w - 80,
            width: 160,
            top: h + 10,
            textAlign: "center",
            color: C.text,
            fontFamily: FONT_BODY,
            fontSize: 20,
            opacity: axes * 0.85,
          }}
        >
          {t.label}
        </div>
      ))}
      {yLabel ? (
        <div
          style={{
            position: "absolute",
            left: -18,
            top: h / 2,
            transform: "translate(-100%, -50%) rotate(-90deg)",
            transformOrigin: "100% 50%",
            color: C.muted,
            fontFamily: FONT_BODY,
            fontSize: 22,
            whiteSpace: "nowrap",
            opacity: axes,
          }}
        >
          {yLabel}
        </div>
      ) : null}
      {children}
    </div>
  );
};

/** Muestras de una función en [0,1]. */
export const sample = (fn: (x: number) => number, n = 80): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = i / n;
    return [x, fn(x)];
  });
