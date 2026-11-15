import { Easing, interpolate } from "remotion";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** 0→1 entre start y start+dur con easing suave. */
export const prog = (frame: number, start: number, dur = 18, ease = Easing.out(Easing.cubic)) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Entra en `start`, sale en `end` (si se indica). */
export const inOut = (frame: number, start: number, end = Infinity, fin = 14, fout = 12) => {
  const a = prog(frame, start, fin);
  const b = end === Infinity ? 1 : 1 - prog(frame, end - fout, fout, Easing.in(Easing.quad));
  return Math.min(a, b);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Ruido 1D determinista (suma de senos) para micro-movimientos. */
export const wobble = (t: number, seed = 0) =>
  Math.sin(t * 1.3 + seed) * 0.5 + Math.sin(t * 2.7 + seed * 1.7) * 0.3 + Math.sin(t * 0.7 + seed * 3.1) * 0.2;
