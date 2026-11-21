// Single source of truth for timing: subtitles, light, walking and camera.
// All times are in seconds.

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_S = 45;

export type Line = {
  /** Words; wrap a word in *asterisks* to emphasise it (bigger, bolder, glow). */
  text: string;
  /** Seconds after the block start when this line begins to appear. */
  delay?: number;
  /** Reveal the line word by word instead of all at once. */
  byWord?: boolean;
  size?: number;
};

export type Block = {
  start: number;
  end: number;
  lines: Line[];
  /** Big punch-in entrance for musical hits. */
  impact?: boolean;
};

export const BLOCKS: Block[] = [
  { start: 0.5, end: 2.85, lines: [{ text: "Sigues esperando…", byWord: true }] },
  {
    start: 3.15,
    end: 5.85,
    lines: [{ text: "…como si un día" }, { text: "todo fuera a cambiar solo.", delay: 0.85, size: 66 }],
  },
  { start: 6.2, end: 8.85, lines: [{ text: "Pero no cambia.", byWord: true }] },
  {
    start: 9.15,
    end: 11.85,
    lines: [{ text: "Cambia" }, { text: "cuando tú te *mueves.*", delay: 0.7, byWord: true }],
  },
  {
    start: 12.15,
    end: 14.85,
    lines: [{ text: "No necesitas" }, { text: "sentirte listo.", delay: 0.8 }],
  },
  { start: 15.15, end: 17.85, lines: [{ text: "Necesitas *empezar.*", byWord: true }] },
  {
    start: 18.1,
    end: 20.65,
    lines: [{ text: "Porque pensar" }, { text: "no te transforma.", delay: 0.75 }],
  },
  {
    start: 21.0,
    end: 23.85,
    impact: true,
    lines: [{ text: "*Actuar…*", size: 150 }, { text: "sí.", delay: 1.1, size: 96 }],
  },
  {
    start: 24.3,
    end: 27.8,
    lines: [{ text: "Da miedo." }, { text: "Sí.", delay: 1.4 }],
  },
  {
    start: 28.05,
    end: 30.85,
    lines: [
      { text: "Pero quedarte igual", size: 70 },
      { text: "también debería darte miedo.", delay: 0.9, size: 58 },
    ],
  },
  { start: 31.0, end: 32.3, lines: [{ text: "Haz la llamada.", byWord: true }] },
  { start: 32.5, end: 33.6, lines: [{ text: "Empieza *hoy.*", byWord: true }] },
  { start: 33.8, end: 34.9, lines: [{ text: "Da el primer paso.", byWord: true }] },
  {
    start: 35.2,
    end: 39.7,
    lines: [{ text: "No esperes" }, { text: "otra señal.", delay: 1.0 }],
  },
  { start: 40.0, end: 45, impact: true, lines: [{ text: "*Esta es.*", size: 150 }] },
];

// ---------------------------------------------------------------- curves
export type Pts = [number, number][];

const smooth = (x: number) => x * x * (3 - 2 * x);

/** Piecewise interpolation with smoothstep easing between keys. */
export const curve = (pts: Pts, t: number): number => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t1, v1] = pts[i];
    const [t0, v0] = pts[i - 1];
    if (t <= t1) return v0 + (v1 - v0) * smooth((t - t0) / (t1 - t0 || 1));
  }
  return pts[pts.length - 1][1];
};

/** Intensity of the light on the horizon. */
export const LIGHT: Pts = [
  [0, 0.12], [9, 0.18], [12, 0.26], [15, 0.32], [18, 0.6], [20.7, 0.66],
  [21.0, 0.95], [23.5, 0.62], [24.5, 0.38], [27.8, 0.4], [28.5, 0.55],
  [31, 0.62], [35, 0.72], [39.7, 1.0], [40.0, 1.15], [42.5, 1.45], [44.3, 2.2], [45, 2.2],
];

/** Sky brightening ("el fondo se vuelve más claro"). */
export const SKY: Pts = [[0, 0], [15, 0.05], [21, 0.12], [24.5, 0.04], [28, 0.08], [35, 0.15], [40, 0.45], [44, 0.75]];

/** Walk amplitude: 0 = standing, 1 = full stride. */
export const WALK: Pts = [
  [0, 0], [9.55, 0], [10.6, 0.62], [12.5, 0.75], [15, 0.82], [18, 0.95], [23.8, 1.0],
  [24.5, 0], [27.7, 0], [28.6, 1.12], [45, 1.15],
];

/** Steps per second (cycles / s). */
export const CADENCE: Pts = [[0, 0.55], [10.5, 0.62], [15, 0.7], [18, 0.78], [24, 0.8], [28, 0.92], [35, 0.98], [45, 0.98]];

/** How much the camera tracks the walker (1 = the ground moves, 0 = the figure moves). */
export const TRACK: Pts = [[0, 1], [40.2, 1], [42.2, 0.62], [45, 0.62]];

/** Overall fade from/to black. */
export const FADE: Pts = [[0, 0], [0.6, 1], [44.15, 1], [45, 0]];

// Camera shots: zoom (scale) and focus point in frame coordinates.
export type Shot = { start: number; end: number; from: number; to: number; fx: number; fy: number };
export const SHOTS: Shot[] = [
  { start: 0, end: 6.1, from: 1.0, to: 1.14, fx: 0.42, fy: 0.62 },     // wide, still, slow zoom
  { start: 6.1, end: 9.1, from: 1.55, to: 1.64, fx: 0.4, fy: 0.31 },   // cut closer
  { start: 9.1, end: 12.1, from: 1.28, to: 1.22, fx: 0.42, fy: 0.6 },   // first step
  { start: 12.1, end: 21.0, from: 1.12, to: 1.02, fx: 0.42, fy: 0.62 }, // tracking walk
  { start: 21.0, end: 24.2, from: 1.08, to: 1.16, fx: 0.42, fy: 0.62 }, // impact
  { start: 24.2, end: 28.0, from: 1.45, to: 1.55, fx: 0.4, fy: 0.33 },  // stops: closer
  { start: 28.0, end: 35.0, from: 1.2, to: 1.06, fx: 0.42, fy: 0.62 },  // decided walk
  { start: 35.0, end: 45.0, from: 1.1, to: 1.03, fx: 0.42, fy: 0.62 },  // into the light
];

/** Musical hits: flash + shake. */
export const HITS = [21.0, 40.0];
