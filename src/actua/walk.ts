import { CADENCE, FPS, TRACK, WALK, curve } from "./timeline";

// Figure proportions (px, figure-local, before scaling).
export const LEG = { thigh: 150, shin: 138 };
export const HIP_AMP = 24; // degrees at walk amount 1

export type WalkState = {
  phase: number; // cycles (0..1 per stride)
  amount: number; // 0..1+ stride amplitude
  distance: number; // px travelled (figure units)
  groundOffset: number; // px the ground has scrolled
  figureOffset: number; // px the figure has moved on screen
};

/** Distance covered per full cycle (two steps) for a given amplitude. */
const strideLength = (amount: number) => {
  const a = (HIP_AMP * amount * Math.PI) / 180;
  return 4 * (LEG.thigh + LEG.shin) * Math.sin(a) * 0.92;
};

const cache = new Map<number, WalkState>();

/** Integrate walking from frame 0 so phase/distance are continuous. */
export const walkStateAt = (frame: number): WalkState => {
  const hit = cache.get(frame);
  if (hit) return hit;
  let phase = 0.25;
  let distance = 0;
  let groundOffset = 0;
  let figureOffset = 0;
  for (let f = 0; f < frame; f++) {
    const t = f / FPS;
    const amount = curve(WALK, t);
    const cad = curve(CADENCE, t);
    // Phase only advances while walking, so the figure is truly still when standing.
    const dp = (cad / FPS) * Math.min(1, amount * 2.2);
    phase += dp;
    const dd = strideLength(amount) * dp;
    distance += dd;
    const track = curve(TRACK, t);
    groundOffset += dd * track;
    figureOffset += dd * (1 - track);
  }
  const s = { phase, amount: curve(WALK, frame / FPS), distance, groundOffset, figureOffset };
  cache.set(frame, s);
  return s;
};
