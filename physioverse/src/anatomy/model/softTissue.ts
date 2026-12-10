import { Vector3 } from 'three';
import { DIGIT_BASE, DIGIT_LENGTHS, type V3 } from '@/simulation-engine/rig';
import { fusiform } from '@/graphics/geometry/sweep';
import { ctxFor, profile, rounded, type Ctx } from './builders';
import type { Anchor, DynamicPart, Strand } from './types';
import type { TissueKind } from '@/graphics/materials';
import type { LayerId } from '@/types/content';

/**
 * Tejidos blandos deformables. Cada músculo se describe por hebras que pasan por anclajes
 * (origen → puntos de paso → inserción) fijados a distintos segmentos del rig, de modo que
 * se estiran, acortan y curvan al mover las articulaciones. Las posiciones se ubicaron a partir
 * de las descripciones de origen e inserción de Moore (2018); su forma es esquemática.
 */

const THUMB_DIR = new Vector3(0.55, -0.75, 0.38).normalize();
/** Factor de volumen de los vientres musculares (compensa que cada músculo se represente con pocas hebras). */
const MUSCLE_BULK = 1.45;

function build(c: Ctx): DynamicPart[] {
  const { P, S } = c;
  const A = (seg: string, x: number, y: number, z: number): Anchor => ({ seg: S(seg), p: P(x, y, z) });
  const dir = (x: number, y: number, z: number): V3 => P(x, y, z);
  /** Punto sobre la falange k del dedo d (t a lo largo) con desplazamiento palmar (+) o dorsal (−). */
  const D = (d: number, k: number, t: number, palm: number): Anchor => {
    const base = new Vector3(...DIGIT_BASE[d]!);
    const dv = d === 1 ? THUMB_DIR : new Vector3(0, -1, 0);
    const lens = DIGIT_LENGTHS[d]!;
    let off = 0;
    for (let i = 0; i < k; i++) off += lens[i]!;
    off += lens[k]! * t;
    const p = base.addScaledVector(dv, off);
    return { seg: S(`digit${d}_${k}`), p: P(p.x, p.y, p.z + palm) };
  };

  const parts: DynamicPart[] = [];
  const mus = (id: string, strands: Anchor[][], belly: number, tendon: number, o: { t0?: number; t1?: number; peak?: number; flatten?: number; out?: V3; layer?: LayerId } = {}) => {
    const t0 = o.t0 ?? 0.1;
    const t1 = o.t1 ?? 0.15;
    parts.push({
      structureId: id,
      tissue: 'muscle',
      layer: o.layer ?? 'musculos-superficiales',
      strands: strands.map((anchors) => ({
        anchors,
        radius: fusiform(belly * MUSCLE_BULK, tendon * 1.1, t0, t1, o.peak ?? 0.5),
        flatten: o.flatten ?? 0.7,
        flattenDir: o.out,
        tendon: [t0, t1] as [number, number],
        rings: 24,
        radial: 14,
      })),
    });
  };
  const band = (id: string, tissue: TissueKind, layer: LayerId, strands: Anchor[][], r: number, o: { flatten?: number; out?: V3; radius?: (t: number) => number } = {}) => {
    parts.push({
      structureId: id,
      tissue,
      layer,
      strands: strands.map((anchors): Strand => ({ anchors, radius: o.radius ?? rounded(r, 0.8), flatten: o.flatten ?? 1, flattenDir: o.out, rings: Math.max(8, anchors.length * 5), radial: 8 })),
    });
  };
  const DEEP: { layer: LayerId } = { layer: 'musculos-profundos' };
  const back = dir(0, 0, -1);
  const front = dir(0, 0, 1);
  const lat = dir(1, 0, 0);
  const med = dir(-1, 0, 0);

  // ───────────── Cadera y muslo ─────────────
  mus('gluteo_mayor', [
    [A('pelvis', 0.035, 1.0, -0.115), A('pelvis', 0.09, 0.95, -0.128), A('thigh', 0.15, 0.83, -0.03)],
    [A('pelvis', 0.03, 0.95, -0.115), A('pelvis', 0.08, 0.9, -0.122), A('thigh', 0.14, 0.81, -0.035)],
    [A('pelvis', 0.065, 1.035, -0.108), A('pelvis', 0.12, 0.965, -0.105), A('thigh', 0.165, 0.85, -0.01)],
    [A('pelvis', 0.025, 0.91, -0.1), A('pelvis', 0.07, 0.87, -0.108), A('thigh', 0.13, 0.79, -0.035)],
  ], 0.03, 0.012, { flatten: 0.55, out: back, t0: 0.05, t1: 0.2 });
  mus('gluteo_medio', [
    [A('pelvis', 0.12, 1.05, -0.05), A('pelvis', 0.152, 0.98, -0.03), A('thigh', 0.166, 0.905, -0.006)],
    [A('pelvis', 0.136, 1.05, 0.0), A('pelvis', 0.155, 0.98, 0.0), A('thigh', 0.17, 0.905, 0.004)],
    [A('pelvis', 0.09, 1.04, -0.075), A('pelvis', 0.135, 0.98, -0.06), A('thigh', 0.162, 0.9, -0.016)],
  ], 0.02, 0.009, { flatten: 0.5, out: lat });
  mus('gluteo_menor', [
    [A('pelvis', 0.12, 1.0, -0.02), A('thigh', 0.163, 0.9, 0.01)],
    [A('pelvis', 0.11, 1.0, -0.05), A('thigh', 0.16, 0.9, 0.0)],
  ], 0.013, 0.007, { ...DEEP, flatten: 0.5, out: lat });
  mus('tensor_fascia_lata', [[A('pelvis', 0.122, 0.99, 0.056), A('thigh', 0.15, 0.92, 0.042), A('thigh', 0.162, 0.85, 0.02)]], 0.013, 0.008, { out: lat });
  mus('iliopsoas', [
    [A('lumbar', 0.028, 1.15, -0.035), A('pelvis', 0.05, 1.02, 0.0), A('pelvis', 0.075, 0.93, 0.045), A('thigh', 0.078, 0.85, -0.006)],
    [A('pelvis', 0.11, 1.03, 0.0), A('pelvis', 0.087, 0.93, 0.046), A('thigh', 0.079, 0.851, -0.004)],
  ], 0.02, 0.008, { ...DEEP, t1: 0.12 });
  mus('sartorio', [[A('pelvis', 0.122, 0.99, 0.061), A('thigh', 0.11, 0.85, 0.066), A('thigh', 0.07, 0.7, 0.056), A('thigh', 0.045, 0.56, 0.0), A('shank', 0.055, 0.45, 0.02), A('shank', 0.066, 0.43, 0.03)]], 0.0095, 0.005, { flatten: 0.6, out: front, t0: 0.04, t1: 0.08 });
  mus('recto_femoral', [[A('pelvis', 0.108, 0.95, 0.055), A('thigh', 0.108, 0.85, 0.066), A('thigh', 0.1, 0.7, 0.073), A('thigh', 0.092, 0.57, 0.062), A('patella', 0.09, 0.544, 0.048)]], 0.024, 0.01, { out: front, t0: 0.08, t1: 0.14 });
  mus('vasto_lateral', [
    [A('thigh', 0.15, 0.87, 0.0), A('thigh', 0.158, 0.72, 0.02), A('thigh', 0.132, 0.58, 0.042), A('patella', 0.106, 0.531, 0.045)],
    [A('thigh', 0.14, 0.8, -0.026), A('thigh', 0.153, 0.68, 0.0), A('patella', 0.11, 0.526, 0.04)],
  ], 0.025, 0.009, { flatten: 0.65, out: lat, peak: 0.45 });
  mus('vasto_medial', [
    [A('thigh', 0.08, 0.8, 0.02), A('thigh', 0.06, 0.65, 0.036), A('thigh', 0.058, 0.56, 0.042), A('patella', 0.074, 0.521, 0.043)],
    [A('thigh', 0.075, 0.7, 0.0), A('thigh', 0.053, 0.6, 0.02), A('patella', 0.072, 0.511, 0.04)],
  ], 0.022, 0.009, { flatten: 0.7, out: med, peak: 0.72 });
  mus('vasto_intermedio', [[A('thigh', 0.12, 0.82, 0.03), A('thigh', 0.11, 0.7, 0.046), A('patella', 0.09, 0.544, 0.04)]], 0.02, 0.009, DEEP);
  mus('aductor_largo', [[A('pelvis', 0.035, 0.89, 0.056), A('thigh', 0.07, 0.8, 0.032), A('thigh', 0.1, 0.7, 0.0)]], 0.016, 0.007, { out: med });
  mus('aductor_mayor', [
    [A('pelvis', 0.05, 0.85, -0.04), A('thigh', 0.072, 0.75, -0.022), A('thigh', 0.078, 0.6, -0.022), A('thigh', 0.07, 0.53, -0.01)],
    [A('pelvis', 0.035, 0.86, 0.01), A('thigh', 0.09, 0.72, -0.01)],
    [A('pelvis', 0.065, 0.84, -0.06), A('thigh', 0.058, 0.7, -0.036), A('thigh', 0.064, 0.55, -0.016)],
  ], 0.021, 0.008, { ...DEEP, out: med });
  mus('gracil', [[A('pelvis', 0.015, 0.87, 0.045), A('thigh', 0.034, 0.75, 0.01), A('thigh', 0.034, 0.6, -0.01), A('thigh', 0.04, 0.52, -0.02), A('shank', 0.05, 0.45, 0.005), A('shank', 0.063, 0.43, 0.026)]], 0.01, 0.004, { out: med, t1: 0.25 });
  mus('biceps_femoral', [
    [A('pelvis', 0.07, 0.855, -0.076), A('thigh', 0.1, 0.75, -0.072), A('thigh', 0.122, 0.62, -0.062), A('thigh', 0.133, 0.53, -0.036), A('shank', 0.132, 0.45, -0.02)],
    [A('thigh', 0.12, 0.7, -0.03), A('thigh', 0.131, 0.58, -0.047), A('shank', 0.132, 0.455, -0.022)],
  ], 0.019, 0.007, { out: back });
  mus('semitendinoso', [[A('pelvis', 0.06, 0.85, -0.082), A('thigh', 0.075, 0.75, -0.077), A('thigh', 0.06, 0.62, -0.066), A('thigh', 0.05, 0.53, -0.046), A('shank', 0.05, 0.47, -0.03), A('shank', 0.06, 0.43, 0.022)]], 0.016, 0.0045, { out: back, t1: 0.35 });
  mus('semimembranoso', [[A('pelvis', 0.068, 0.855, -0.07), A('thigh', 0.08, 0.72, -0.056), A('thigh', 0.066, 0.58, -0.05), A('shank', 0.06, 0.475, -0.03)]], 0.018, 0.008, { ...DEEP, out: back, t0: 0.25 });

  // ───────────── Pierna ─────────────
  mus('gastrocnemio', [
    [A('thigh', 0.066, 0.53, -0.035), A('shank', 0.06, 0.44, -0.062), A('shank', 0.066, 0.33, -0.073), A('shank', 0.082, 0.2, -0.057), A('foot', 0.09, 0.04, -0.075)],
    [A('thigh', 0.114, 0.53, -0.035), A('shank', 0.12, 0.44, -0.057), A('shank', 0.115, 0.34, -0.067), A('shank', 0.098, 0.2, -0.057), A('foot', 0.092, 0.04, -0.075)],
  ], 0.022, 0.006, { out: back, t0: 0.06, t1: 0.42, peak: 0.35 });
  mus('soleo', [
    [A('shank', 0.11, 0.42, -0.035), A('shank', 0.092, 0.3, -0.06), A('shank', 0.087, 0.17, -0.057), A('foot', 0.09, 0.045, -0.072)],
    [A('shank', 0.075, 0.38, -0.04), A('shank', 0.078, 0.25, -0.056), A('foot', 0.09, 0.045, -0.072)],
  ], 0.021, 0.006, { ...DEEP, out: back, t1: 0.3 });
  mus('tibial_anterior', [[A('shank', 0.11, 0.44, 0.026), A('shank', 0.106, 0.3, 0.036), A('shank', 0.092, 0.15, 0.036), A('shank', 0.08, 0.09, 0.036), A('foot', 0.073, 0.06, 0.042), A('foot', 0.07, 0.036, 0.07)]], 0.013, 0.0042, { out: front, t1: 0.45 });
  mus('fibular_largo', [[A('shank', 0.136, 0.43, -0.005), A('shank', 0.139, 0.3, -0.01), A('shank', 0.131, 0.15, -0.02), A('shank', 0.126, 0.09, -0.031), A('foot', 0.123, 0.05, -0.031), A('foot', 0.119, 0.02, 0.02), A('foot', 0.09, 0.011, 0.06), A('foot', 0.072, 0.02, 0.08)]], 0.012, 0.0038, { out: lat, t1: 0.55, peak: 0.4 });
  mus('fibular_corto', [[A('shank', 0.133, 0.28, -0.016), A('shank', 0.131, 0.15, -0.026), A('shank', 0.127, 0.09, -0.033), A('foot', 0.125, 0.048, -0.029), A('foot', 0.123, 0.025, 0.03), A('foot', 0.12, 0.022, 0.064)]], 0.01, 0.0038, { ...DEEP, out: lat, t1: 0.5 });
  mus('tibial_posterior', [[A('shank', 0.1, 0.4, -0.026), A('shank', 0.09, 0.25, -0.031), A('shank', 0.075, 0.12, -0.026), A('shank', 0.068, 0.085, -0.023), A('foot', 0.064, 0.055, -0.016), A('foot', 0.072, 0.042, 0.04)]], 0.012, 0.004, { ...DEEP, t1: 0.45 });
  mus('extensor_largo_dedos', [[A('shank', 0.121, 0.43, 0.016), A('shank', 0.118, 0.3, 0.031), A('shank', 0.101, 0.12, 0.041), A('foot', 0.096, 0.06, 0.05), A('foot', 0.1, 0.036, 0.1), A('toes', 0.1, 0.024, 0.17)]], 0.01, 0.0032, { out: front, t1: 0.5 });

  // ───────────── Tronco ─────────────
  mus('recto_abdominal', [
    [A('pelvis', 0.018, 0.9, 0.075), A('pelvis', 0.026, 0.98, 0.1), A('lumbar', 0.035, 1.07, 0.116), A('thorax', 0.04, 1.18, 0.12), A('thorax', 0.05, 1.262, 0.106)],
    [A('pelvis', 0.028, 0.905, 0.07), A('pelvis', 0.045, 0.98, 0.096), A('lumbar', 0.062, 1.07, 0.11), A('thorax', 0.068, 1.18, 0.114), A('thorax', 0.078, 1.262, 0.1)],
  ], 0.013, 0.008, { flatten: 0.42, out: front, t0: 0.05, t1: 0.05 });
  mus('oblicuo_externo', [
    [A('thorax', 0.14, 1.24, 0.04), A('lumbar', 0.132, 1.12, 0.07), A('pelvis', 0.122, 1.03, 0.052)],
    [A('thorax', 0.125, 1.2, 0.082), A('lumbar', 0.1, 1.1, 0.102), A('pelvis', 0.06, 1.0, 0.102)],
    [A('thorax', 0.146, 1.28, 0.0), A('lumbar', 0.146, 1.13, 0.02), A('pelvis', 0.136, 1.05, 0.0)],
  ], 0.014, 0.008, { flatten: 0.35, out: dir(1, 0, 0.5), t0: 0.05, t1: 0.1 });
  mus('transverso_abdominal', [
    [A('thorax', 0.13, 1.18, 0.0), A('lumbar', 0.128, 1.1, 0.03), A('lumbar', 0.09, 1.07, 0.088), A('lumbar', 0.03, 1.06, 0.103)],
    [A('pelvis', 0.12, 1.03, 0.02), A('pelvis', 0.1, 1.0, 0.07), A('pelvis', 0.03, 0.98, 0.088)],
    [A('lumbar', 0.08, 1.12, -0.05), A('lumbar', 0.13, 1.1, -0.005)],
  ], 0.012, 0.007, { ...DEEP, flatten: 0.35, out: dir(1, 0, 0.5), t0: 0.05, t1: 0.2 });
  mus('erector_espinal', [
    [A('pelvis', 0.038, 0.98, -0.116), A('lumbar', 0.038, 1.08, -0.096), A('thorax', 0.042, 1.2, -0.102), A('thorax', 0.047, 1.32, -0.117), A('thorax', 0.038, 1.42, -0.095)],
    [A('pelvis', 0.06, 1.0, -0.1), A('lumbar', 0.064, 1.08, -0.087), A('thorax', 0.07, 1.2, -0.092), A('thorax', 0.078, 1.3, -0.104)],
    [A('thorax', 0.028, 1.4, -0.09), A('neck', 0.03, 1.5, -0.07), A('head', 0.05, 1.6, -0.035)],
  ], 0.018, 0.008, { flatten: 0.7, out: back, t0: 0.08, t1: 0.08 });
  mus('multifido', [[A('pelvis', 0.02, 0.97, -0.106), A('lumbar', 0.018, 1.06, -0.088), A('lumbar', 0.015, 1.15, -0.082)]], 0.012, 0.006, { ...DEEP, out: back });
  mus('cuadrado_lumbar', [
    [A('pelvis', 0.075, 1.03, -0.06), A('lumbar', 0.066, 1.1, -0.056), A('thorax', 0.06, 1.19, -0.062)],
    [A('pelvis', 0.06, 1.03, -0.07), A('lumbar', 0.036, 1.1, -0.06)],
  ], 0.012, 0.007, { ...DEEP, flatten: 0.5, out: back });

  // ───────────── Cintura escapular ─────────────
  mus('trapecio', [
    [A('head', 0.025, 1.62, -0.077), A('neck', 0.036, 1.53, -0.072), A('clavicle', 0.122, 1.466, 0.02)],
    [A('neck', 0.01, 1.5, -0.08), A('thorax', 0.09, 1.465, -0.06), A('scapula', 0.17, 1.466, -0.012)],
    [A('thorax', 0.0, 1.43, -0.102), A('thorax', 0.07, 1.422, -0.106), A('scapula', 0.13, 1.427, -0.092)],
    [A('thorax', 0.0, 1.22, -0.122), A('thorax', 0.05, 1.3, -0.122), A('scapula', 0.09, 1.4, -0.106)],
  ], 0.016, 0.009, { flatten: 0.3, out: dir(0, 0.3, -1), t0: 0.08, t1: 0.1 });
  mus('romboides', [
    [A('thorax', 0.005, 1.44, -0.102), A('scapula', 0.08, 1.38, -0.102)],
    [A('thorax', 0.005, 1.38, -0.107), A('scapula', 0.086, 1.31, -0.102)],
  ], 0.012, 0.007, { ...DEEP, flatten: 0.35, out: back });
  mus('serrato_anterior', [
    [A('thorax', 0.13, 1.33, 0.05), A('thorax', 0.155, 1.33, -0.03), A('scapula', 0.09, 1.38, -0.087)],
    [A('thorax', 0.14, 1.28, 0.04), A('thorax', 0.156, 1.28, -0.04), A('scapula', 0.095, 1.32, -0.09)],
    [A('thorax', 0.142, 1.23, 0.03), A('thorax', 0.151, 1.24, -0.05), A('scapula', 0.1, 1.295, -0.092)],
  ], 0.01, 0.006, { flatten: 0.4, out: lat });
  mus('dorsal_ancho', [
    [A('thorax', 0.0, 1.27, -0.117), A('thorax', 0.1, 1.25, -0.112), A('thorax', 0.156, 1.3, -0.072), A('humerus', 0.19, 1.35, 0.0)],
    [A('lumbar', 0.0, 1.12, -0.112), A('thorax', 0.1, 1.17, -0.102), A('thorax', 0.162, 1.27, -0.062), A('humerus', 0.19, 1.345, 0.003)],
    [A('pelvis', 0.1, 1.04, -0.087), A('thorax', 0.152, 1.2, -0.062), A('thorax', 0.166, 1.29, -0.042), A('humerus', 0.19, 1.34, 0.005)],
  ], 0.016, 0.007, { flatten: 0.3, out: dir(0.4, 0, -1), t0: 0.12, t1: 0.12 });
  mus('pectoral_mayor', [
    [A('clavicle', 0.06, 1.436, 0.076), A('thorax', 0.12, 1.41, 0.077), A('humerus', 0.2, 1.35, 0.013)],
    [A('thorax', 0.02, 1.37, 0.112), A('thorax', 0.11, 1.36, 0.092), A('humerus', 0.2, 1.345, 0.011)],
    [A('thorax', 0.03, 1.29, 0.107), A('thorax', 0.11, 1.3, 0.087), A('humerus', 0.198, 1.34, 0.009)],
  ], 0.017, 0.008, { flatten: 0.35, out: front, t0: 0.05, t1: 0.12 });
  mus('pectoral_menor', [[A('thorax', 0.09, 1.32, 0.096), A('thorax', 0.12, 1.37, 0.072), A('scapula', 0.145, 1.42, 0.04)]], 0.012, 0.006, DEEP);
  mus('deltoides', [
    [A('clavicle', 0.13, 1.456, 0.036), A('humerus', 0.215, 1.4, 0.032), A('humerus', 0.212, 1.27, -0.011)],
    [A('scapula', 0.185, 1.463, -0.01), A('humerus', 0.23, 1.4, -0.015), A('humerus', 0.214, 1.28, -0.013)],
    [A('scapula', 0.15, 1.447, -0.076), A('humerus', 0.21, 1.39, -0.062), A('humerus', 0.211, 1.285, -0.018)],
  ], 0.022, 0.008, { flatten: 0.55, out: lat, t0: 0.05, t1: 0.15, peak: 0.4 });
  mus('supraespinoso', [[A('scapula', 0.1, 1.437, -0.086), A('scapula', 0.15, 1.441, -0.04), A('humerus', 0.2, 1.43, 0.0)]], 0.012, 0.006, { ...DEEP, t1: 0.25 });
  mus('infraespinoso', [
    [A('scapula', 0.11, 1.35, -0.102), A('scapula', 0.16, 1.39, -0.072), A('humerus', 0.21, 1.415, -0.026)],
    [A('scapula', 0.1, 1.32, -0.102), A('humerus', 0.208, 1.408, -0.031)],
  ], 0.014, 0.007, { flatten: 0.5, out: back, t1: 0.2 });
  mus('redondo_menor', [[A('scapula', 0.13, 1.33, -0.087), A('humerus', 0.205, 1.398, -0.036)]], 0.009, 0.005, DEEP);
  mus('subescapular', [[A('scapula', 0.11, 1.36, -0.074), A('scapula', 0.15, 1.39, -0.034), A('humerus', 0.19, 1.405, 0.021)]], 0.014, 0.007, DEEP);
  mus('redondo_mayor', [[A('scapula', 0.1, 1.3, -0.096), A('humerus', 0.19, 1.35, -0.005)]], 0.014, 0.007, { out: back });

  // ───────────── Brazo y antebrazo ─────────────
  mus('biceps_braquial', [
    [A('scapula', 0.178, 1.432, -0.015), A('humerus', 0.196, 1.4, 0.026), A('humerus', 0.205, 1.28, 0.036), A('humerus', 0.208, 1.16, 0.027), A('radius', 0.222, 1.075, 0.005)],
    [A('scapula', 0.142, 1.42, 0.04), A('humerus', 0.18, 1.33, 0.036), A('humerus', 0.2, 1.22, 0.036), A('radius', 0.222, 1.075, 0.005)],
  ], 0.017, 0.005, { out: front, t0: 0.18, t1: 0.15, peak: 0.55 });
  mus('braquial', [[A('humerus', 0.205, 1.23, 0.013), A('humerus', 0.205, 1.14, 0.02), A('forearm', 0.205, 1.07, 0.005)]], 0.016, 0.008, DEEP);
  mus('triceps_braquial', [
    [A('scapula', 0.168, 1.395, -0.04), A('humerus', 0.19, 1.3, -0.052), A('humerus', 0.2, 1.17, -0.052), A('forearm', 0.2, 1.1, -0.06)],
    [A('humerus', 0.216, 1.35, -0.031), A('humerus', 0.216, 1.22, -0.047), A('forearm', 0.202, 1.1, -0.06)],
    [A('humerus', 0.19, 1.24, -0.036), A('forearm', 0.198, 1.1, -0.057)],
  ], 0.018, 0.008, { out: back, t1: 0.18 });
  mus('braquiorradial', [[A('humerus', 0.228, 1.18, -0.02), A('humerus', 0.236, 1.12, 0.0), A('radius', 0.241, 1.03, 0.013), A('radius', 0.245, 0.92, 0.009), A('radius', 0.248, 0.862, 0.0)]], 0.012, 0.004, { out: lat, t1: 0.35, peak: 0.35 });
  mus('pronador_redondo', [[A('humerus', 0.18, 1.105, -0.015), A('forearm', 0.2, 1.06, 0.013), A('radius', 0.235, 0.99, 0.009)]], 0.01, 0.005, { out: front });
  mus('flexor_radial_carpo', [[A('humerus', 0.178, 1.1, -0.02), A('forearm', 0.205, 1.02, 0.019), A('radius', 0.232, 0.9, 0.013), A('hand', 0.24, 0.82, 0.007)]], 0.0095, 0.003, { out: front, t1: 0.45, peak: 0.35 });
  mus('flexor_cubital_carpo', [[A('humerus', 0.176, 1.098, -0.03), A('forearm', 0.195, 1.02, 0.001), A('forearm', 0.205, 0.9, 0.003), A('hand', 0.212, 0.835, 0.013)]], 0.0095, 0.0035, { out: med, t1: 0.35, peak: 0.35 });
  mus('flexor_superficial_dedos', [2, 3, 4, 5].map((d) => [
    A('humerus', 0.18, 1.09, -0.015), A('forearm', 0.214, 0.98, 0.014), A('radius', 0.228, 0.87, 0.013), A('hand', DIGIT_BASE[d]![0] * 0.4 + 0.228 * 0.6, 0.815, 0.014),
    D(d, 0, 0.1, 0.008), D(d, 0, 0.9, 0.007), D(d, 1, 0.45, 0.005),
  ]), 0.0075, 0.0018, { ...DEEP, t0: 0.05, t1: 0.6, peak: 0.3 });
  mus('flexor_profundo_dedos', [2, 3, 4, 5].map((d) => [
    A('forearm', 0.205, 1.05, -0.005), A('forearm', 0.215, 0.95, 0.009), A('hand', 0.228, 0.825, 0.01), A('hand', DIGIT_BASE[d]![0] * 0.5 + 0.228 * 0.5, 0.79, 0.011),
    D(d, 0, 0.1, 0.006), D(d, 1, 0.5, 0.005), D(d, 2, 0.35, 0.004),
  ]), 0.0075, 0.0016, { ...DEEP, t0: 0.05, t1: 0.62, peak: 0.3 });
  mus('extensor_radial_largo_carpo', [
    [A('humerus', 0.232, 1.16, -0.025), A('humerus', 0.236, 1.1, -0.02), A('radius', 0.243, 1.0, -0.013), A('radius', 0.241, 0.88, -0.019), A('hand', 0.24, 0.81, -0.014)],
    [A('humerus', 0.229, 1.105, -0.035), A('radius', 0.238, 1.0, -0.02), A('radius', 0.236, 0.88, -0.022), A('hand', 0.229, 0.81, -0.016)],
  ], 0.01, 0.003, { out: lat, t1: 0.45, peak: 0.3 });
  mus('extensor_dedos', [2, 3, 4, 5].map((d) => [
    A('humerus', 0.231, 1.098, -0.036), A('radius', 0.234, 0.98, -0.027), A('radius', 0.232, 0.87, -0.023), A('hand', 0.228, 0.82, -0.017),
    D(d, 0, 0.0, -0.009), D(d, 0, 0.6, -0.006), D(d, 2, 0.3, -0.004),
  ]), 0.0075, 0.0015, { out: back, t1: 0.6, peak: 0.3 });
  mus('oponente_pulgar', [[A('hand', 0.24, 0.818, 0.013), D(1, 0, 0.75, 0.004)]], 0.007, 0.004, { out: front });
  mus('primer_interoseo_dorsal', [[D(1, 0, 0.5, -0.003), A('hand', 0.252, 0.78, -0.001), D(2, 0, 0.15, 0)]], 0.0065, 0.0035, { out: lat });

  // ───────────── Cabeza y cuello ─────────────
  mus('esternocleidomastoideo', [
    [A('thorax', 0.016, 1.43, 0.076), A('neck', 0.03, 1.5, 0.032), A('head', 0.055, 1.6, -0.025)],
    [A('clavicle', 0.042, 1.44, 0.07), A('neck', 0.046, 1.5, 0.022), A('head', 0.058, 1.6, -0.028)],
  ], 0.0105, 0.006, { out: lat, t0: 0.12 });
  mus('masetero', [
    [A('head', 0.06, 1.64, 0.04), A('jaw', 0.056, 1.565, 0.002)],
    [A('head', 0.063, 1.638, 0.02), A('jaw', 0.053, 1.57, -0.006)],
  ], 0.011, 0.007, { flatten: 0.5, out: lat });
  mus('temporal', [
    [A('head', 0.07, 1.705, 0.01), A('head', 0.069, 1.66, 0.03), A('jaw', 0.046, 1.6, 0.03)],
    [A('head', 0.072, 1.71, -0.03), A('head', 0.069, 1.66, 0.0), A('jaw', 0.046, 1.6, 0.026)],
  ], 0.009, 0.004, { flatten: 0.4, out: lat });

  // ───────────── Ligamentos y tendones ─────────────
  band('lca', 'ligament', 'ligamentos', [[A('shank', 0.088, 0.478, 0.012), A('thigh', 0.1, 0.505, -0.012)]], 0.0048);
  band('lcp', 'ligament', 'ligamentos', [[A('shank', 0.09, 0.475, -0.025), A('thigh', 0.08, 0.505, 0.0)]], 0.0052);
  band('lcm', 'ligament', 'ligamentos', [[A('thigh', 0.051, 0.52, -0.005), A('shank', 0.048, 0.47, 0.0), A('shank', 0.054, 0.42, 0.006)]], 0.0055, { flatten: 0.35, out: med });
  band('lcl', 'ligament', 'ligamentos', [[A('thigh', 0.131, 0.52, -0.008), A('shank', 0.134, 0.46, -0.017)]], 0.0032);
  band('ligamento_rotuliano', 'tendon', 'ligamentos', [[A('patella', 0.09, 0.501, 0.045), A('shank', 0.09, 0.445, 0.035)]], 0.009, { flatten: 0.4, out: front });
  band('ataa', 'ligament', 'ligamentos', [[A('shank', 0.127, 0.07, 0.008), A('foot', 0.11, 0.058, 0.031)]], 0.0045, { flatten: 0.5, out: lat });
  band('calcaneofibular', 'ligament', 'ligamentos', [[A('shank', 0.125, 0.05, -0.012), A('foot', 0.121, 0.025, -0.031)]], 0.0033);
  band('talofibular_posterior', 'ligament', 'ligamentos', [[A('shank', 0.123, 0.065, -0.023), A('foot', 0.1, 0.058, -0.031)]], 0.0042);
  band('deltoideo', 'ligament', 'ligamentos', [
    [A('shank', 0.066, 0.06, 0.001), A('foot', 0.074, 0.045, 0.036)],
    [A('shank', 0.066, 0.058, -0.005), A('foot', 0.071, 0.035, -0.011)],
    [A('shank', 0.066, 0.058, 0.003), A('foot', 0.067, 0.04, 0.016)],
  ], 0.004, { flatten: 0.5, out: med });
  band('tendon_calcaneo', 'tendon', 'ligamentos', [[A('shank', 0.088, 0.17, -0.06), A('shank', 0.088, 0.09, -0.062), A('foot', 0.09, 0.04, -0.077)]], 0.0062, { flatten: 0.6, out: back });
  band('coracoclavicular', 'ligament', 'ligamentos', [[A('scapula', 0.146, 1.425, 0.03), A('clavicle', 0.14, 1.451, 0.03)]], 0.004);
  band('capsula_glenohumeral', 'ligament', 'ligamentos', [
    [A('scapula', 0.172, 1.43, -0.01), A('humerus', 0.19, 1.392, 0.012)],
    [A('scapula', 0.17, 1.4, -0.03), A('humerus', 0.186, 1.386, -0.03)],
    [A('scapula', 0.174, 1.432, -0.035), A('humerus', 0.194, 1.43, -0.03)],
  ], 0.0055);
  band('retinaculo_flexor', 'ligament', 'ligamentos', [[A('hand', 0.211, 0.828, 0.017), A('hand', 0.23, 0.831, 0.021), A('hand', 0.25, 0.828, 0.017)]], 0.0045, { flatten: 0.4, out: front });

  // ───────────── Cartílago (meniscos) ─────────────
  band('menisco_medial', 'cartilage', 'cartilago', [[A('shank', 0.082, 0.485, 0.018), A('shank', 0.062, 0.485, 0.016), A('shank', 0.052, 0.485, 0.0), A('shank', 0.06, 0.485, -0.018), A('shank', 0.078, 0.485, -0.023)]], 0.0048, { flatten: 0.55, out: dir(0, 1, 0) });
  band('menisco_lateral', 'cartilage', 'cartilago', [[A('shank', 0.098, 0.485, 0.012), A('shank', 0.114, 0.485, 0.017), A('shank', 0.125, 0.485, 0.0), A('shank', 0.114, 0.485, -0.018), A('shank', 0.099, 0.485, -0.014)]], 0.0046, { flatten: 0.55, out: dir(0, 1, 0) });

  // ───────────── Nervios ─────────────
  band('nervio_ciatico', 'nerve', 'nervios', [[A('lumbar', 0.03, 1.03, -0.07), A('pelvis', 0.07, 0.95, -0.1), A('pelvis', 0.1, 0.9, -0.1), A('thigh', 0.105, 0.8, -0.07), A('thigh', 0.1, 0.65, -0.06), A('thigh', 0.1, 0.57, -0.05)]], 0.0052);
  band('nervio_tibial', 'nerve', 'nervios', [[A('thigh', 0.1, 0.57, -0.05), A('thigh', 0.093, 0.5, -0.05), A('shank', 0.09, 0.42, -0.05), A('shank', 0.08, 0.25, -0.045), A('shank', 0.07, 0.1, -0.03), A('shank', 0.066, 0.07, -0.026), A('foot', 0.072, 0.03, 0.02), A('foot', 0.085, 0.015, 0.08)]], 0.0035);
  band('nervio_fibular_comun', 'nerve', 'nervios', [[A('thigh', 0.1, 0.57, -0.05), A('thigh', 0.125, 0.5, -0.04), A('shank', 0.139, 0.44, -0.016), A('shank', 0.136, 0.42, 0.01), A('shank', 0.116, 0.3, 0.036), A('shank', 0.1, 0.12, 0.043), A('foot', 0.095, 0.05, 0.052), A('foot', 0.095, 0.03, 0.11)]], 0.003);
  band('nervio_femoral', 'nerve', 'nervios', [[A('lumbar', 0.04, 1.08, -0.03), A('pelvis', 0.075, 0.98, 0.02), A('pelvis', 0.085, 0.92, 0.061), A('thigh', 0.09, 0.86, 0.071), A('thigh', 0.085, 0.78, 0.071)]], 0.004);
  band('plexo_braquial', 'nerve', 'nervios', [[A('neck', 0.03, 1.5, -0.03), A('thorax', 0.09, 1.45, 0.0), A('thorax', 0.14, 1.41, 0.005), A('humerus', 0.17, 1.37, 0.01)]], 0.005);
  band('nervio_mediano', 'nerve', 'nervios', [[A('humerus', 0.17, 1.37, 0.01), A('humerus', 0.18, 1.25, 0.013), A('humerus', 0.19, 1.13, 0.021), A('forearm', 0.205, 1.06, 0.021), A('forearm', 0.218, 0.95, 0.019), A('radius', 0.228, 0.87, 0.017), A('hand', 0.228, 0.83, 0.016), A('hand', 0.235, 0.79, 0.012)]], 0.0028);
  band('nervio_cubital', 'nerve', 'nervios', [[A('humerus', 0.168, 1.37, 0.0), A('humerus', 0.172, 1.25, -0.02), A('humerus', 0.172, 1.12, -0.041), A('forearm', 0.185, 1.06, -0.02), A('forearm', 0.2, 0.95, 0.001), A('hand', 0.212, 0.835, 0.015), A('hand', 0.212, 0.8, 0.01)]], 0.0028);
  band('nervio_radial', 'nerve', 'nervios', [[A('humerus', 0.17, 1.365, -0.005), A('humerus', 0.19, 1.3, -0.046), A('humerus', 0.222, 1.22, -0.036), A('humerus', 0.229, 1.13, 0.0), A('radius', 0.235, 1.05, 0.011), A('radius', 0.246, 0.95, 0.006), A('radius', 0.249, 0.87, -0.005)]], 0.003);
  band('nervio_axilar', 'nerve', 'nervios', [[A('humerus', 0.17, 1.37, 0.0), A('humerus', 0.19, 1.36, -0.041), A('humerus', 0.21, 1.35, -0.031)]], 0.0025);
  band('nervio_frenico', 'nerve', 'nervios', [[A('neck', 0.03, 1.52, 0.0), A('thorax', 0.04, 1.42, 0.03), A('thorax', 0.06, 1.3, 0.04), A('thorax', 0.07, 1.22, 0.03)]], 0.0022);

  // ───────────── Vasos ─────────────
  band('arteria_femoral', 'artery', 'vasos', [[A('lumbar', 0.0, 1.07, -0.02), A('pelvis', 0.04, 1.0, -0.015), A('pelvis', 0.075, 0.94, 0.046), A('thigh', 0.085, 0.87, 0.061), A('thigh', 0.08, 0.72, 0.036), A('thigh', 0.075, 0.6, -0.02), A('thigh', 0.09, 0.52, -0.046), A('shank', 0.09, 0.44, -0.046), A('shank', 0.08, 0.25, -0.041), A('shank', 0.068, 0.08, -0.026)]], 0.0045);
  band('arteria_braquial', 'artery', 'vasos', [[A('thorax', 0.02, 1.4, 0.02), A('thorax', 0.1, 1.43, 0.01), A('thorax', 0.15, 1.4, 0.0), A('humerus', 0.175, 1.35, 0.006), A('humerus', 0.185, 1.2, 0.013), A('humerus', 0.2, 1.12, 0.021), A('forearm', 0.21, 1.06, 0.021), A('radius', 0.235, 0.95, 0.016), A('radius', 0.24, 0.86, 0.013)]], 0.0035);
  band('vena_safena_mayor', 'vein', 'vasos', [[A('foot', 0.07, 0.07, 0.036), A('shank', 0.065, 0.1, 0.021), A('shank', 0.055, 0.3, 0.001), A('shank', 0.048, 0.45, -0.011), A('thigh', 0.045, 0.55, -0.016), A('thigh', 0.06, 0.75, 0.041), A('thigh', 0.075, 0.86, 0.061)]], 0.003);

  // ───────────── Fascias ─────────────
  band('cintilla_iliotibial', 'fascia', 'fascias', [[A('thigh', 0.162, 0.86, 0.016), A('thigh', 0.168, 0.7, 0.006), A('thigh', 0.152, 0.56, 0.011), A('shank', 0.126, 0.46, 0.023)]], 0.013, { flatten: 0.22, out: lat });
  band('fascia_plantar', 'fascia', 'fascias', [[A('foot', 0.095, 0.007, -0.03), A('foot', 0.09, 0.005, 0.05), A('foot', 0.09, 0.011, 0.12)]], 0.016, { flatten: 0.15, out: dir(0, -1, 0) });

  // ───────────── Piel (envolventes deformables) ─────────────
  const skin = (strands: Anchor[][], r: (t: number) => number, flatten = 0.85, out?: V3) =>
    parts.push({ structureId: 'piel', tissue: 'skin', layer: 'piel', strands: strands.map((anchors) => ({ anchors, radius: r, flatten, flattenDir: out, rings: 26, radial: 18 })) });
  skin([[A('pelvis', 0.09, 0.96, 0.0), A('thigh', 0.1, 0.85, 0.0), A('thigh', 0.095, 0.7, 0.0), A('thigh', 0.09, 0.56, 0.005), A('shank', 0.09, 0.47, 0.005)]], profile([[0, 0.082], [0.25, 0.078], [0.6, 0.063], [0.9, 0.05], [1, 0.049]]));
  skin([[A('shank', 0.09, 0.49, 0.002), A('shank', 0.088, 0.4, -0.01), A('shank', 0.088, 0.3, -0.016), A('shank', 0.085, 0.15, -0.006), A('shank', 0.087, 0.095, -0.006), A('foot', 0.09, 0.07, -0.006)]], profile([[0, 0.05], [0.25, 0.053], [0.55, 0.043], [0.8, 0.031], [1, 0.03]]));
  skin([[A('foot', 0.094, 0.04, -0.062), A('foot', 0.095, 0.04, 0.0), A('foot', 0.096, 0.03, 0.08), A('toes', 0.1, 0.021, 0.19)]], profile([[0, 0.032], [0.3, 0.038], [0.7, 0.042], [1, 0.026]]), 0.55, dir(0, 1, 0));
  skin([[A('scapula', 0.18, 1.43, -0.02), A('humerus', 0.205, 1.38, -0.012), A('humerus', 0.205, 1.25, -0.016), A('humerus', 0.205, 1.13, -0.025), A('forearm', 0.208, 1.08, -0.025)]], profile([[0, 0.056], [0.3, 0.05], [0.7, 0.045], [1, 0.04]]));
  skin([[A('forearm', 0.207, 1.1, -0.025), A('forearm', 0.215, 1.0, -0.015), A('radius', 0.226, 0.9, -0.01), A('hand', 0.228, 0.842, -0.01)]], profile([[0, 0.04], [0.3, 0.039], [0.75, 0.029], [1, 0.026]]), 0.75, front);
  skin([[A('hand', 0.229, 0.845, -0.008), A('hand', 0.231, 0.8, -0.006), A('hand', 0.232, 0.758, -0.006)]], profile([[0, 0.028], [0.5, 0.039], [1, 0.038]]), 0.38, front);
  for (const d of [1, 2, 3, 4, 5]) skin([[D(d, 0, d === 1 ? 0.1 : 0, 0), D(d, 0, 1, 0), D(d, 1, 1, 0), D(d, 2, 1, 0)]], profile([[0, d === 1 ? 0.012 : 0.0095], [0.8, 0.0085], [1, 0.006]]), 0.85);

  return parts;
}

function central(): DynamicPart[] {
  const A = (seg: string, x: number, y: number, z: number): Anchor => ({ seg, p: [x, y, z] });
  return [
    { structureId: 'medula_espinal', tissue: 'nerve', layer: 'nervios', strands: [{ anchors: [A('head', 0, 1.585, -0.042), A('neck', 0, 1.5, -0.068), A('thorax', 0, 1.35, -0.108), A('thorax', 0, 1.2, -0.088), A('lumbar', 0, 1.17, -0.078)], radius: rounded(0.0055), rings: 30, radial: 8 }] },
    { structureId: 'aorta', tissue: 'artery', layer: 'vasos', strands: [{ anchors: [A('thorax', 0.01, 1.32, 0.03), A('thorax', 0.005, 1.4, 0.03), A('thorax', -0.015, 1.405, -0.01), A('thorax', -0.015, 1.36, -0.04), A('thorax', -0.01, 1.22, -0.04), A('lumbar', -0.005, 1.12, -0.025), A('lumbar', 0, 1.07, -0.02)], radius: rounded(0.011), rings: 30, radial: 12 }] },
    { structureId: 'vena_cava_inferior', tissue: 'vein', layer: 'vasos', strands: [{ anchors: [A('lumbar', 0.022, 1.07, -0.012), A('lumbar', 0.022, 1.15, -0.017), A('thorax', 0.022, 1.25, 0.0), A('thorax', 0.02, 1.3, 0.02)], radius: rounded(0.01), rings: 16, radial: 10 }] },
    { structureId: 'fascia_toracolumbar', tissue: 'fascia', layer: 'fascias', strands: [{ anchors: [A('pelvis', 0, 0.98, -0.118), A('lumbar', 0, 1.08, -0.108), A('thorax', 0, 1.2, -0.114)], radius: profile([[0, 0.03], [0.5, 0.07], [1, 0.035]]), flatten: 0.08, flattenDir: [0, 0, -1], rings: 16, radial: 16 }] },
    { structureId: 'piel', tissue: 'skin', layer: 'piel', strands: [{ anchors: [A('pelvis', 0, 0.86, -0.005), A('pelvis', 0, 0.95, -0.008), A('lumbar', 0, 1.06, -0.006), A('thorax', 0, 1.2, -0.002), A('thorax', 0, 1.32, -0.002), A('thorax', 0, 1.43, -0.016), A('neck', 0, 1.47, -0.03)], radius: profile([[0, 0.12], [0.12, 0.168], [0.3, 0.15], [0.42, 0.138], [0.62, 0.158], [0.84, 0.19], [0.93, 0.16], [1, 0.06]]), flatten: 0.62, flattenDir: [0, 0, 1], rings: 30, radial: 24 }] },
    { structureId: 'piel', tissue: 'skin', layer: 'piel', strands: [{ anchors: [A('neck', 0, 1.44, -0.02), A('neck', 0, 1.52, -0.028), A('head', 0, 1.6, -0.01)], radius: rounded(0.058, 0.95), rings: 10, radial: 18 }] },
  ];
}

export function buildSoftTissue(): DynamicPart[] {
  return [...build(ctxFor('l', 1)), ...build(ctxFor('r', 1)), ...central()];
}
