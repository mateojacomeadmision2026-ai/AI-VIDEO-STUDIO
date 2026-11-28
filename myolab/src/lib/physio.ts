/**
 * Modelos físicos EDUCATIVOS con supuestos explícitos. No son mediciones.
 */

/** Parámetros (µm). Por defecto: valores clásicos aproximados de fibra de rana (Gordon, Huxley y Julian, 1966).
 * thin = longitud de cada filamento fino desde el centro del disco Z. */
export interface SarcomereParams { thick: number; thin: number; bareZone: number; zDisc: number }
export const FROG: SarcomereParams = { thick: 1.6, thin: 1.025, bareZone: 0.2, zDisc: 0.07 };

/** Puntos de quiebre del modelo geométrico de solapamiento. */
export function ltBreakpoints(p: SarcomereParams = FROG) {
  return {
    floor: p.thick - 0.33,                 // extrapolación a fuerza 0 en la rama ascendente (≈1,27 µm en rana; supuesto)
    steep: p.thick + p.zDisc,              // filamento grueso choca con los discos Z
    plateauStart: 2 * p.thin - 0.05,       // los filamentos finos se encuentran/solapan en el centro
    plateauEnd: 2 * p.thin + p.bareZone,   // fin de la meseta: solapamiento máximo con puentes
    zero: p.thick + 2 * p.thin,            // sin solapamiento
  };
}

/** Fuerza isométrica activa relativa (0–1) según la longitud de sarcómero L (µm). Lineal por tramos, educativo. */
export function lengthTension(L: number, p: SarcomereParams = FROG): number {
  const b = ltBreakpoints(p);
  if (L >= b.zero || L <= b.floor) return 0;
  if (L >= b.plateauEnd) return (b.zero - L) / (b.zero - b.plateauEnd);
  if (L >= b.plateauStart) return 1;
  if (L >= b.steep) return 0.85 + 0.15 * (L - b.steep) / (b.plateauStart - b.steep);
  return 0.85 * (L - b.floor) / (b.steep - b.floor);
}

/** Geometría para dibujar (µm). Banda A = filamento grueso; banda I = L − A; zona H = parte del grueso sin finos. */
export function sarcomereGeometry(L: number, p: SarcomereParams = FROG) {
  const aBand = Math.min(p.thick, L);
  const iBand = Math.max(0, L - p.thick);
  const hZone = Math.max(0, Math.min(p.thick, L - 2 * p.thin));
  const overlapEach = Math.max(0, (p.thick - hZone) / 2);
  return { L, aBand, iBand, hZone, overlapEach, thin: p.thin, thick: p.thick };
}

/** Ecuación de Hill: (F + a)(v + b) = (F0 + a) b. Devuelve F/F0 para v/vmax ∈ [-1, 1].
 * Concéntrica (v>0): hipérbola con a/F0 = k (por defecto 0.25, supuesto).
 * Excéntrica (v<0): curva saturante hasta `eccMax` × F0 (supuesto ilustrativo 1,5; no es un dato medido). */
export function forceVelocity(vRel: number, k = 0.25, eccMax = 1.5): number {
  const v = Math.max(-1, Math.min(1, vRel));
  if (v >= 0) return Math.max(0, (1 - v) / (1 + v / k));
  const s = -v;
  return 1 + (eccMax - 1) * (1 - Math.exp(-s / 0.15)); // saturación hacia eccMax (supuesto)
}

/** Equilibrio estático de una palanca: F_m · d_m · sin(θm) = F_r · d_r · sin(θr). */
export interface LeverInput { cls: 1 | 2 | 3; load: number; loadArm: number; muscleArm: number; muscleAngle: number; loadAngle: number }
export function leverForce(inp: LeverInput) {
  const sm = Math.sin((inp.muscleAngle * Math.PI) / 180);
  const sr = Math.sin((inp.loadAngle * Math.PI) / 180);
  if (inp.muscleArm <= 0 || sm <= 1e-6) return { muscleForce: Infinity, advantage: 0, loadTorque: inp.load * inp.loadArm * sr };
  const loadTorque = inp.load * inp.loadArm * sr;
  const muscleForce = loadTorque / (inp.muscleArm * sm);
  return { muscleForce, advantage: (inp.muscleArm * sm) / (inp.loadArm * Math.max(sr, 1e-6)), loadTorque };
}
