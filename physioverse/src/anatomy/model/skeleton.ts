import { BufferGeometry, CatmullRomCurve3, Matrix4, Quaternion, TorusGeometry, Vector3 } from 'three';
import { DIGITS, DIGIT_BASE, DIGIT_LENGTHS, SEGMENT_BY_ID, type V3 } from '@/simulation-engine/rig';
import { longBoneProfile } from '@/graphics/geometry/sweep';
import { ctxFor, ellipsoid, merge, organic, patch, profile, rings, rounded, taper, tube, v, type Ctx } from './builders';
import type { StaticPart } from './types';

/**
 * Esqueleto procedural anatómicamente orientado. Cada hueso se construye con perfiles
 * (epífisis, metáfisis, diáfisis), elipsoides compuestos para cóndilos y tuberosidades,
 * parches curvos para huesos planos y un relieve de ruido suave. Las proporciones siguen
 * la anatomía de referencia de forma aproximada; no es un modelo segmentado de imágenes médicas.
 */

const DIGIT_DIR_THUMB = new Vector3(0.55, -0.75, 0.38).normalize();

function localize(parts: BufferGeometry[], segId: string, opts: { organic?: number } = {}): BufferGeometry {
  const g = merge(parts);
  if (opts.organic) organic(g, opts.organic);
  const o = SEGMENT_BY_ID[segId]!.origin;
  g.translate(-o[0], -o[1], -o[2]);
  g.computeBoundingSphere();
  return g;
}

function bone(id: string, seg: string, geos: BufferGeometry[], rough = 0.0007): StaticPart {
  return { structureId: id, segment: seg, tissue: 'bone', layer: 'huesos', geometry: localize(geos, seg, { organic: rough }) };
}

/* ─────────────────────────────── miembro inferior ─────────────────────────────── */

function lowerLimb(c: Ctx): StaticPart[] {
  const { P, S, q } = c;
  const femur = [
    ellipsoid(P(0.09, 0.91, 0), [0.024, 0.024, 0.024], q),
    tube([P(0.092, 0.908, 0), P(0.13, 0.887, -0.006)], rounded(0.015), q, { rings: 6 }),
    ellipsoid(P(0.146, 0.895, -0.01), [0.017, 0.028, 0.021], q),
    ellipsoid(P(0.115, 0.85, -0.014), [0.009, 0.012, 0.009], q),
    tube([P(0.137, 0.895, -0.006), P(0.128, 0.76, 0.006), P(0.108, 0.62, 0.002), P(0.094, 0.535, -0.006)], longBoneProfile(0.024, 0.0145, 0.032, 0.1, 0.18), q, { rings: 26 }),
    ellipsoid(P(0.07, 0.507, -0.009), [0.019, 0.023, 0.03], q),
    ellipsoid(P(0.112, 0.509, -0.009), [0.019, 0.022, 0.029], q),
    ellipsoid(P(0.091, 0.522, 0.014), [0.028, 0.02, 0.014], q),
  ];
  const tibia = [
    ellipsoid(P(0.088, 0.474, -0.004), [0.043, 0.015, 0.033], q),
    tube([P(0.087, 0.472, -0.002), P(0.084, 0.32, 0.008), P(0.081, 0.11, 0.0)], longBoneProfile(0.03, 0.013, 0.022, 0.16, 0.12), q, { rings: 24 }),
    ellipsoid(P(0.09, 0.445, 0.026), [0.011, 0.014, 0.008], q),
    ellipsoid(P(0.067, 0.071, -0.002), [0.009, 0.02, 0.012], q),
    ellipsoid(P(0.082, 0.088, 0.0), [0.022, 0.013, 0.02], q),
  ];
  const fibula = [
    ellipsoid(P(0.13, 0.452, -0.018), [0.011, 0.012, 0.011], q),
    tube([P(0.13, 0.445, -0.017), P(0.128, 0.3, -0.016), P(0.123, 0.1, -0.012)], longBoneProfile(0.01, 0.006, 0.009), q, { rings: 18, radial: 8 }),
    ellipsoid(P(0.123, 0.066, -0.012), [0.009, 0.022, 0.012], q),
  ];
  const patella = [ellipsoid(P(0.09, 0.521, 0.044), [0.021, 0.024, 0.0105], q, [-10, 0, 0])];
  const foot: BufferGeometry[] = [
    ellipsoid(P(0.092, 0.06, 0.003), [0.019, 0.016, 0.027], q),
    tube([P(0.098, 0.04, -0.058), P(0.1, 0.03, -0.01), P(0.104, 0.026, 0.03)], profile([[0, 0.016], [0.25, 0.021], [0.7, 0.017], [1, 0.013]]), q, { rings: 12 }),
    ellipsoid(P(0.077, 0.046, 0.04), [0.014, 0.012, 0.009], q),
    ellipsoid(P(0.112, 0.028, 0.046), [0.013, 0.012, 0.015], q),
    ellipsoid(P(0.069, 0.04, 0.064), [0.008, 0.012, 0.011], q),
    ellipsoid(P(0.082, 0.04, 0.064), [0.006, 0.011, 0.011], q),
    ellipsoid(P(0.095, 0.037, 0.064), [0.006, 0.01, 0.011], q),
  ];
  const mts: [V3, V3, number][] = [
    [P(0.069, 0.035, 0.078), P(0.067, 0.017, 0.14), 0.0085],
    [P(0.082, 0.035, 0.078), P(0.083, 0.017, 0.146), 0.0058],
    [P(0.095, 0.032, 0.076), P(0.098, 0.016, 0.141), 0.0055],
    [P(0.107, 0.028, 0.07), P(0.112, 0.015, 0.133), 0.0052],
    [P(0.118, 0.022, 0.063), P(0.127, 0.013, 0.123), 0.0055],
  ];
  for (const [a, b, r] of mts) foot.push(tube([a, b], longBoneProfile(r * 1.5, r, r * 1.35, 0.15, 0.18), q, { rings: 10, radial: 8 }));
  const toes: BufferGeometry[] = [];
  const toeLen = [0.055, 0.045, 0.04, 0.036, 0.032];
  mts.forEach(([, head, r], i) => {
    const h = v(head);
    const end = h.clone().add(new Vector3(0, -0.003, toeLen[i]!));
    const mid = h.clone().lerp(end, i === 0 ? 0.55 : 0.5);
    toes.push(tube([[h.x, h.y, h.z + 0.008], [mid.x, mid.y, mid.z]], longBoneProfile(r * 1.1, r * 0.75, r * 1.0), q, { rings: 6, radial: 8 }));
    toes.push(tube([[mid.x, mid.y, mid.z + 0.003], [end.x, end.y, end.z]], longBoneProfile(r, r * 0.7, r * 0.8), q, { rings: 6, radial: 8 }));
  });
  return [
    bone('femur', S('thigh'), femur),
    bone('tibia', S('shank'), tibia),
    bone('perone', S('shank'), fibula),
    bone('rotula', S('patella'), patella),
    bone('huesos_pie', S('foot'), foot),
    bone('huesos_pie', S('toes'), toes),
  ];
}

/* ─────────────────────────────── miembro superior ─────────────────────────────── */

function upperLimb(c: Ctx): StaticPart[] {
  const { P, S, q } = c;
  const clavicle = [tube([P(0.025, 1.436, 0.062), P(0.07, 1.446, 0.068), P(0.12, 1.456, 0.035), P(0.168, 1.463, -0.006)], profile([[0, 0.011], [0.2, 0.008], [0.7, 0.007], [1, 0.01]]), q, { rings: 18, radial: 9 })];
  const scap = [
    patch([P(0.082, 1.43, -0.088), P(0.08, 1.36, -0.098), P(0.092, 1.29, -0.097)], [P(0.15, 1.425, -0.055), P(0.155, 1.385, -0.052), P(0.098, 1.292, -0.095)], q, 0.008, c.side === 'l' ? [0, 0, -1] : [0, 0, -1]),
    tube([P(0.092, 1.29, -0.097), P(0.13, 1.34, -0.078), P(0.162, 1.395, -0.046)], taper(0.007, 0.01), q, { rings: 10, radial: 8 }),
    tube([P(0.082, 1.43, -0.088), P(0.08, 1.36, -0.098), P(0.092, 1.29, -0.097)], rounded(0.004), q, { rings: 10, radial: 6 }),
    tube([P(0.082, 1.398, -0.1), P(0.13, 1.42, -0.09), P(0.165, 1.448, -0.055), P(0.184, 1.46, -0.012)], profile([[0, 0.003], [0.5, 0.007], [0.85, 0.009], [1, 0.008]]), q, { rings: 16, radial: 8, flatten: 0.45, flattenDir: [0, 1, 0] }),
    tube([P(0.157, 1.418, -0.022), P(0.152, 1.428, 0.018), P(0.142, 1.42, 0.04)], profile([[0, 0.007], [1, 0.005]]), q, { rings: 8, radial: 8 }),
    ellipsoid(P(0.171, 1.415, -0.026), [0.006, 0.019, 0.012], q),
  ];
  const humerus = [
    ellipsoid(P(0.184, 1.41, -0.022), [0.024, 0.024, 0.024], q),
    ellipsoid(P(0.205, 1.414, -0.002), [0.012, 0.014, 0.012], q),
    ellipsoid(P(0.191, 1.404, 0.016), [0.008, 0.01, 0.007], q),
    tube([P(0.198, 1.392, -0.014), P(0.204, 1.25, -0.02), P(0.205, 1.135, -0.03)], longBoneProfile(0.019, 0.0115, 0.017, 0.14, 0.15), q, { rings: 22 }),
    ellipsoid(P(0.212, 1.28, -0.012), [0.007, 0.014, 0.006], q),
    ellipsoid(P(0.176, 1.101, -0.032), [0.012, 0.01, 0.01], q),
    ellipsoid(P(0.229, 1.106, -0.031), [0.009, 0.009, 0.009], q),
    ellipsoid(P(0.204, 1.095, -0.026), [0.026, 0.012, 0.014], q),
  ];
  const ulna = [
    ellipsoid(P(0.199, 1.103, -0.05), [0.011, 0.019, 0.012], q),
    tube([P(0.198, 1.09, -0.036), P(0.209, 0.97, -0.025), P(0.214, 0.858, -0.02)], longBoneProfile(0.013, 0.0075, 0.009, 0.15, 0.1), q, { rings: 20, radial: 9 }),
    ellipsoid(P(0.214, 0.85, -0.018), [0.008, 0.008, 0.008], q),
  ];
  const radius = [
    ellipsoid(P(0.224, 1.088, -0.025), [0.011, 0.007, 0.011], q),
    tube([P(0.224, 1.084, -0.025), P(0.234, 0.97, -0.016), P(0.241, 0.865, -0.011)], longBoneProfile(0.009, 0.0078, 0.016, 0.1, 0.2), q, { rings: 20, radial: 9 }),
    ellipsoid(P(0.238, 0.852, -0.011), [0.019, 0.011, 0.013], q),
    ellipsoid(P(0.252, 0.846, -0.009), [0.005, 0.009, 0.005], q),
  ];
  const carpals: BufferGeometry[] = [];
  const carp: V3[] = [
    P(0.247, 0.834, -0.008), P(0.234, 0.835, -0.01), P(0.221, 0.834, -0.012), P(0.212, 0.832, 0.002),
    P(0.252, 0.816, -0.002), P(0.24, 0.815, -0.006), P(0.228, 0.814, -0.008), P(0.215, 0.815, -0.009),
  ];
  for (const p of carp) carpals.push(ellipsoid(p, [0.0075, 0.0085, 0.0085], q));
  const mcs: [V3, V3][] = [
    [P(0.24, 0.808, -0.004), P(0.256, 0.755, -0.004)],
    [P(0.229, 0.808, -0.006), P(0.238, 0.751, -0.006)],
    [P(0.218, 0.81, -0.008), P(0.219, 0.755, -0.008)],
    [P(0.209, 0.812, -0.01), P(0.202, 0.765, -0.01)],
  ];
  for (const [a, b] of mcs) carpals.push(tube([a, b], longBoneProfile(0.0065, 0.0042, 0.0062), q, { rings: 10, radial: 8 }));
  const parts: StaticPart[] = [
    bone('clavicula', S('clavicle'), clavicle),
    bone('escapula', S('scapula'), scap, 0.0005),
    bone('humero', S('humerus'), humerus),
    bone('cubito', S('forearm'), ulna),
    bone('radio', S('radius'), radius),
    bone('huesos_mano', S('hand'), carpals, 0.0003),
  ];
  // Falanges (y metacarpiano del pulgar)
  for (const d of DIGITS) {
    const base = v(c.P(...DIGIT_BASE[d]!));
    const dir = d === 1 ? DIGIT_DIR_THUMB.clone().setX(c.side === 'l' ? DIGIT_DIR_THUMB.x : -DIGIT_DIR_THUMB.x) : new Vector3(0, -1, 0);
    let p = base.clone();
    DIGIT_LENGTHS[d]!.forEach((len, k) => {
      const end = p.clone().addScaledVector(dir, len);
      const r = (d === 1 ? 0.0058 : d === 5 ? 0.0042 : 0.0048) * (1 - k * 0.12);
      const g = tube([[p.x, p.y, p.z], [end.x, end.y, end.z]], longBoneProfile(r * 1.3, r * 0.8, k === 2 ? r * 0.9 : r * 1.15), q, { rings: 8, radial: 8 });
      parts.push(bone('huesos_mano', S(`digit${d}_${k}`), [g], 0.0002));
      p = end;
    });
  }
  return parts;
}

/* ─────────────────────────────── esqueleto axial ─────────────────────────────── */

/** Curva de los centros de los cuerpos vertebrales (S1 → C1). */
const SPINE_CURVE: V3[] = [
  [0, 1.03, -0.07], [0, 1.06, -0.052], [0, 1.115, -0.043], [0, 1.175, -0.053], [0, 1.25, -0.075],
  [0, 1.33, -0.085], [0, 1.41, -0.072], [0, 1.465, -0.055], [0, 1.51, -0.04], [0, 1.56, -0.03],
];

export function vertebraCenters(): { level: string; segment: string; p: Vector3; size: number }[] {
  const curve = new CatmullRomCurve3(SPINE_CURVE.map(v));
  const out: { level: string; segment: string; p: Vector3; size: number }[] = [];
  const n = 24;
  for (let i = 0; i < n; i++) {
    const t = 0.02 + (i / (n - 1)) * 0.96;
    const p = curve.getPointAt(t);
    let level: string, segment: string, size: number;
    if (i < 5) { level = `L${5 - i}`; segment = 'lumbar'; size = 1; }
    else if (i < 17) { level = `T${17 - i}`; segment = 'thorax'; size = 0.75 + ((16 - i) / 11) * 0.15; }
    else { level = `C${24 - i}`; segment = 'neck'; size = 0.5; }
    out.push({ level, segment, p, size });
  }
  return out;
}

function axial(q: number): StaticPart[] {
  const parts: StaticPart[] = [];
  const centers = vertebraCenters();
  const bySeg: Record<string, BufferGeometry[]> = {};
  const discs: Record<string, BufferGeometry[]> = {};
  centers.forEach(({ p, segment, size, level }, i) => {
    const r = 0.022 * size;
    const h = 0.012 * (0.6 + size * 0.4);
    const geos = (bySeg[segment] ??= []);
    geos.push(ellipsoid([p.x, p.y, p.z], [r, h, r * 0.82], q));
    const back = p.clone().add(new Vector3(0, 0, -r * 1.25));
    const tip = back.clone().add(new Vector3(0, level.startsWith('T') ? -0.03 : -0.012, level.startsWith('C') ? -0.02 : -0.03));
    geos.push(tube([[p.x + r * 0.6, p.y, p.z - r * 0.6], [back.x + r * 0.45, back.y, back.z], [back.x, back.y, back.z - 0.004]], rounded(0.0045 * (0.6 + size * 0.4)), q, { rings: 6, radial: 6 }));
    geos.push(tube([[p.x - r * 0.6, p.y, p.z - r * 0.6], [back.x - r * 0.45, back.y, back.z], [back.x, back.y, back.z - 0.004]], rounded(0.0045 * (0.6 + size * 0.4)), q, { rings: 6, radial: 6 }));
    geos.push(tube([[back.x, back.y, back.z], [tip.x, tip.y, tip.z]], taper(0.006 * size + 0.002, 0.004), q, { rings: 6, radial: 6, flatten: 0.5, flattenDir: [1, 0, 0] }));
    const tw = level.startsWith('L') ? 0.032 : level.startsWith('T') ? 0.026 : 0.022;
    for (const sx of [1, -1]) geos.push(tube([[p.x, p.y, back.z + 0.006], [p.x + sx * tw, p.y + 0.002, back.z + (level.startsWith('T') ? -0.006 : 0.004)]], taper(0.005 * size + 0.0015, 0.0035), q, { rings: 6, radial: 6 }));
    // disco intervertebral hacia la vértebra superior
    const next = centers[i + 1];
    if (next) {
      const mid = p.clone().lerp(next.p, 0.5);
      (discs[segment] ??= []).push(ellipsoid([mid.x, mid.y, mid.z], [r * 0.95, h * 0.45, r * 0.78], q));
    }
  });
  for (const [seg, geos] of Object.entries(bySeg)) {
    const id = seg === 'lumbar' ? 'vertebras_lumbares' : seg === 'thorax' ? 'vertebras_toracicas' : 'vertebras_cervicales';
    parts.push(bone(id, seg, geos, 0.0004));
  }
  for (const [seg, geos] of Object.entries(discs)) parts.push({ structureId: 'discos_intervertebrales', segment: seg, tissue: 'cartilage', layer: 'cartilago', geometry: localize(geos, seg) });

  // Sacro y cóccix
  parts.push(bone('sacro', 'pelvis', [
    tube([[0, 1.035, -0.072], [0, 0.99, -0.092], [0, 0.94, -0.1], [0, 0.91, -0.092]], profile([[0, 0.045], [0.5, 0.034], [0.85, 0.016], [1, 0.008]]), q, { rings: 14, radial: 12, flatten: 0.4, flattenDir: [0, 0, 1] }),
  ], 0.0006));

  // Costillas, cartílagos costales y esternón
  const ribs: BufferGeometry[] = [];
  const costal: BufferGeometry[] = [];
  const thor = centers.filter((cc) => cc.level.startsWith('T')).sort((a, b) => b.p.y - a.p.y); // T1 → T12
  const widths = [0.06, 0.09, 0.11, 0.125, 0.135, 0.14, 0.145, 0.145, 0.14, 0.132, 0.118, 0.098];
  const sternY = [1.425, 1.4, 1.37, 1.34, 1.31, 1.285, 1.26];
  thor.forEach((cc, i) => {
    const w = widths[i]!;
    const y = cc.p.y;
    const z = cc.p.z;
    const drop = 0.04 + i * 0.006;
    for (const sx of [1, -1]) {
      const pts: V3[] = [
        [sx * 0.018, y, z - 0.006], [sx * 0.05, y + 0.004, z - 0.034], [sx * w * 0.93, y - drop * 0.35, z + 0.01],
        [sx * w, y - drop * 0.65, 0.02], [sx * w * 0.8, y - drop * 0.95, 0.072],
      ];
      const floating = i >= 10;
      if (!floating) pts.push([sx * (0.065 + (i > 6 ? 0.02 : 0)), y - drop * 1.15, 0.094]);
      const path = floating ? pts.slice(0, i === 11 ? 4 : 5) : pts;
      ribs.push(tube(path, profile([[0, 0.0055], [0.15, 0.0045], [0.5, 0.0058], [1, 0.0062]]), q, { rings: 22, radial: 7, flatten: 0.5, flattenDir: [0, 1, 0] }));
      if (!floating) {
        const end = path[path.length - 1]!;
        const target: V3 = i < 7 ? [sx * 0.016, sternY[i]!, 0.104] : [sx * 0.07, end[1] + 0.035, 0.1];
        costal.push(tube([end, [(end[0] + target[0]) / 2, (end[1] + target[1]) / 2 + 0.005, 0.104], target], rounded(0.005), q, { rings: 8, radial: 6, flatten: 0.6, flattenDir: [0, 1, 0] }));
      }
    }
  });
  parts.push(bone('costillas', 'thorax', ribs, 0.0003));
  parts.push({ structureId: 'costillas', segment: 'thorax', tissue: 'cartilage', layer: 'huesos', geometry: localize(costal, 'thorax') });
  parts.push(bone('esternon', 'thorax', [
    tube([[0, 1.438, 0.078], [0, 1.4, 0.095], [0, 1.33, 0.104], [0, 1.255, 0.104], [0, 1.225, 0.098]], profile([[0, 0.022], [0.2, 0.026], [0.3, 0.016], [0.75, 0.017], [0.85, 0.01], [1, 0.005]]), q, { rings: 18, radial: 10, flatten: 0.3, flattenDir: [0, 0, 1] }),
  ], 0.0004));

  // Cráneo y mandíbula (simplificados)
  const skull = [
    ellipsoid([0, 1.685, -0.008], [0.073, 0.084, 0.094], q),
    ellipsoid([0, 1.628, 0.055], [0.046, 0.042, 0.036], q),
    ellipsoid([0, 1.665, 0.072], [0.05, 0.022, 0.018], q),
    ellipsoid([0, 1.64, -0.072], [0.04, 0.03, 0.03], q),
  ];
  for (const sx of [1, -1]) {
    skull.push(tube([[sx * 0.042, 1.64, 0.075], [sx * 0.066, 1.637, 0.025], [sx * 0.062, 1.628, -0.01]], rounded(0.0055), q, { rings: 10, radial: 6, flatten: 0.6, flattenDir: [0, 1, 0] }));
    skull.push(ellipsoid([sx * 0.055, 1.6, -0.03], [0.008, 0.013, 0.009], q));
    // reborde orbitario (arco superciliar) y cigomático
    skull.push(tube([[sx * 0.012, 1.682, 0.088], [sx * 0.03, 1.688, 0.084], [sx * 0.047, 1.678, 0.072]], rounded(0.0045), q, { rings: 8, radial: 6 }));
    skull.push(ellipsoid([sx * 0.05, 1.638, 0.06], [0.013, 0.011, 0.012], q));
  }
  parts.push(bone('craneo', 'head', skull, 0.0006));
  parts.push(bone('mandibula', 'jaw', [
    tube([[0.052, 1.615, -0.012], [0.05, 1.565, -0.008], [0.04, 1.548, 0.045], [0, 1.538, 0.077], [-0.04, 1.548, 0.045], [-0.05, 1.565, -0.008], [-0.052, 1.615, -0.012]], profile([[0, 0.008], [0.15, 0.007], [0.3, 0.008], [0.5, 0.009], [0.7, 0.008], [0.85, 0.007], [1, 0.008]]), q, { rings: 30, radial: 8, flatten: 0.55, flattenDir: [1, 0, 0] }),
    tube([[0.045, 1.575, 0.01], [0.044, 1.602, 0.028]], taper(0.006, 0.003), q, { rings: 5, radial: 6 }),
    tube([[-0.045, 1.575, 0.01], [-0.044, 1.602, 0.028]], taper(0.006, 0.003), q, { rings: 5, radial: 6 }),
  ], 0.0004));
  return parts;
}

/* ─────────────────────────────── pelvis ─────────────────────────────── */

function pelvis(c: Ctx): StaticPart[] {
  const { P, q } = c;
  const crest: V3[] = [P(0.04, 1.0, -0.092), P(0.1, 1.05, -0.07), P(0.137, 1.062, -0.02), P(0.132, 1.04, 0.03), P(0.12, 0.99, 0.06)];
  const lower: V3[] = [P(0.05, 0.95, -0.088), P(0.085, 0.93, -0.055), P(0.108, 0.925, -0.02), P(0.112, 0.935, 0.012), P(0.112, 0.95, 0.042)];
  const geos = [
    patch(crest, lower, q, 0.012, [c.side === 'l' ? -0.6 : 0.6, 0, 0.3]),
    tube(crest, rounded(0.0075), q, { rings: 18, radial: 7 }),
    tube([P(0.12, 0.99, 0.06), P(0.112, 0.96, 0.05), P(0.105, 0.945, 0.04)], rounded(0.007), q, { rings: 6, radial: 6 }),
    tube([P(0.088, 0.888, 0.032), P(0.05, 0.893, 0.058), P(0.012, 0.878, 0.065), P(0.016, 0.845, 0.052), P(0.048, 0.832, 0.004), P(0.068, 0.834, -0.05), P(0.088, 0.872, -0.048), P(0.094, 0.89, -0.02)], profile([[0, 0.012], [0.3, 0.009], [0.45, 0.01], [0.6, 0.009], [0.78, 0.016], [1, 0.014]]), q, { rings: 28, radial: 9 }),
    ellipsoid(P(0.076, 0.915, -0.006), [0.026, 0.03, 0.03], q),
  ];
  const rim = new TorusGeometry(0.029, 0.0065, rings(6, q), rings(22, q));
  const n = v(P(0.9, -0.35, 0.3)).normalize();
  rim.applyMatrix4(new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), n)));
  const hc = P(0.09, 0.91, 0);
  rim.translate(hc[0] - n.x * 0.006, hc[1] - n.y * 0.006, hc[2] - n.z * 0.006);
  geos.push(rim);
  return [bone('pelvis_osea', 'pelvis', geos, 0.0008)];
}

export function buildSkeleton(q: number): StaticPart[] {
  const out: StaticPart[] = [...axial(q)];
  for (const side of ['l', 'r'] as const) {
    const c = ctxFor(side, q);
    out.push(...lowerLimb(c), ...upperLimb(c), ...pelvis(c));
  }
  return out;
}
