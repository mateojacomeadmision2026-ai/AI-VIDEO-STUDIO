import { Euler, Matrix4, Quaternion, Vector3 } from 'three';

/**
 * Rig esquelético de PHYSIOVERSE Ω.
 *
 * Convención de ejes (sistema del sujeto en posición anatómica):
 *   +Y superior · +Z anterior · +X izquierda del sujeto (la cámara frontal ve el lado izquierdo a la derecha).
 * Unidades: metros. Estatura de referencia ≈ 1,75 m.
 *
 * Todas las coordenadas de reposo se escriben en el espacio "mundo" de la posición anatómica.
 * Cada segmento tiene su origen en el centro articular proximal y, en reposo, ejes alineados
 * con el mundo; por eso un punto de reposo p se expresa localmente como p − origen(segmento).
 *
 * Las dimensiones se aproximan a proporciones antropométricas clásicas (Drillis y Contini,
 * recogidas por Winter, 2009). No representan a una persona concreta.
 */

export type V3 = readonly [number, number, number];

export interface SegmentDef {
  id: string;
  parent: string | null;
  /** Centro articular proximal en reposo (mundo). */
  origin: V3;
  label: string;
}

const L = 'l';

/** Segmentos del lado izquierdo y centrales. El lado derecho se genera por simetría. */
const LEFT_AND_CENTER: SegmentDef[] = [
  { id: 'pelvis', parent: null, origin: [0, 0.96, -0.01], label: 'Pelvis' },
  { id: 'lumbar', parent: 'pelvis', origin: [0, 1.02, -0.06], label: 'Columna lumbar' },
  { id: 'thorax', parent: 'lumbar', origin: [0, 1.17, -0.075], label: 'Tórax' },
  { id: 'neck', parent: 'thorax', origin: [0, 1.46, -0.06], label: 'Columna cervical' },
  { id: 'head', parent: 'neck', origin: [0, 1.575, -0.025], label: 'Cabeza' },
  { id: 'jaw', parent: 'head', origin: [0, 1.615, -0.005], label: 'Mandíbula' },
  { id: `clavicle_${L}`, parent: 'thorax', origin: [0.022, 1.43, 0.045], label: 'Clavícula' },
  { id: `scapula_${L}`, parent: `clavicle_${L}`, origin: [0.165, 1.455, -0.005], label: 'Escápula' },
  { id: `humerus_${L}`, parent: `scapula_${L}`, origin: [0.188, 1.415, -0.02], label: 'Brazo' },
  { id: `forearm_${L}`, parent: `humerus_${L}`, origin: [0.205, 1.1, -0.03], label: 'Antebrazo (cúbito)' },
  { id: `radius_${L}`, parent: `forearm_${L}`, origin: [0.222, 1.1, -0.025], label: 'Radio (eje de pronosupinación)' },
  { id: `hand_${L}`, parent: `radius_${L}`, origin: [0.228, 0.845, -0.012], label: 'Mano' },
  { id: `thigh_${L}`, parent: 'pelvis', origin: [0.09, 0.91, 0.0], label: 'Muslo' },
  { id: `patella_${L}`, parent: `thigh_${L}`, origin: [0.09, 0.495, 0.0], label: 'Rótula' },
  { id: `shank_${L}`, parent: `thigh_${L}`, origin: [0.09, 0.495, 0.0], label: 'Pierna' },
  { id: `foot_${L}`, parent: `shank_${L}`, origin: [0.09, 0.078, -0.005], label: 'Pie' },
  { id: `toes_${L}`, parent: `foot_${L}`, origin: [0.1, 0.022, 0.14], label: 'Dedos del pie' },
];

/** Dedos de la mano: rayos 1 (pulgar) a 5 (meñique); cada rayo tiene 3 falanges (el pulgar: metacarpiano móvil + 2). */
export const DIGITS = [1, 2, 3, 4, 5] as const;
/** Articulación metacarpofalángica (o carpometacarpiana del pulgar) de cada rayo, lado izquierdo. */
export const DIGIT_BASE: Record<number, V3> = {
  1: [0.252, 0.828, 0.012],
  2: [0.256, 0.752, -0.004],
  3: [0.238, 0.748, -0.006],
  4: [0.219, 0.752, -0.008],
  5: [0.202, 0.762, -0.01],
};
/** Longitudes de los tres segmentos distales de cada rayo (m). */
export const DIGIT_LENGTHS: Record<number, [number, number, number]> = {
  1: [0.045, 0.031, 0.024],
  2: [0.041, 0.024, 0.018],
  3: [0.046, 0.028, 0.019],
  4: [0.043, 0.027, 0.018],
  5: [0.033, 0.019, 0.017],
};
/** Dirección del pulgar en reposo (hacia abajo, lateral y anterior). */
const THUMB_DIR = new Vector3(0.55, -0.75, 0.38).normalize();

function digitSegments(): SegmentDef[] {
  const out: SegmentDef[] = [];
  for (const d of DIGITS) {
    const base = DIGIT_BASE[d]!;
    const lens = DIGIT_LENGTHS[d]!;
    const dir = d === 1 ? THUMB_DIR : new Vector3(0, -1, 0);
    let p = new Vector3(...base);
    let parent = `hand_${L}`;
    for (let k = 0; k < 3; k++) {
      const id = `digit${d}_${k}_${L}`;
      out.push({ id, parent, origin: [p.x, p.y, p.z], label: d === 1 ? 'Pulgar' : `Dedo ${d}` });
      parent = id;
      p = p.clone().addScaledVector(dir, lens[k]!);
    }
  }
  return out;
}

function mirrorId(id: string): string {
  return id.endsWith('_l') ? `${id.slice(0, -2)}_r` : id;
}

export function mirrorV(v: V3): V3 {
  return [-v[0], v[1], v[2]];
}

function buildSegments(): SegmentDef[] {
  const left = [...LEFT_AND_CENTER, ...digitSegments()];
  const right = left
    .filter((s) => s.id.endsWith('_l'))
    .map((s) => ({ ...s, id: mirrorId(s.id), parent: s.parent ? mirrorId(s.parent) : null, origin: mirrorV(s.origin) }));
  return [...left, ...right];
}

export const SEGMENTS: SegmentDef[] = buildSegments();
export const SEGMENT_BY_ID: Record<string, SegmentDef> = Object.fromEntries(SEGMENTS.map((s) => [s.id, s]));
export { mirrorId };

/* ------------------------------------------------------------------------------------------ */
/* Grados de libertad                                                                          */
/* ------------------------------------------------------------------------------------------ */

export type Plane = 'sagital' | 'frontal' | 'transversal';

export interface DofDef {
  id: string;
  label: string;
  /** Movimiento con valor positivo / negativo. */
  positive: string;
  negative?: string;
  min: number;
  max: number;
  plane: Plane;
  axis: string;
}

/**
 * Límites articulares del modelo. Para las articulaciones periféricas se usan como tope
 * los valores de referencia de la AAOS recogidos por Norkin y White (2016). Los valores normales
 * varían entre fuentes, edades y personas: son límites del modelo, no criterios clínicos.
 */
const SIDE_DOFS = (s: 'l' | 'r', lbl: string): DofDef[] => [
  { id: `shoulder_${s}.flex`, label: `Hombro ${lbl}: flexión/extensión`, positive: 'Flexión', negative: 'Extensión', min: -60, max: 180, plane: 'sagital', axis: 'Mediolateral' },
  { id: `shoulder_${s}.abd`, label: `Hombro ${lbl}: abducción/aducción`, positive: 'Abducción', negative: 'Aducción', min: -10, max: 180, plane: 'frontal', axis: 'Anteroposterior' },
  { id: `shoulder_${s}.rot`, label: `Hombro ${lbl}: rotación`, positive: 'Rotación interna', negative: 'Rotación externa', min: -90, max: 70, plane: 'transversal', axis: 'Longitudinal (vertical)' },
  { id: `elbow_${s}.flex`, label: `Codo ${lbl}: flexión`, positive: 'Flexión', negative: 'Extensión', min: 0, max: 150, plane: 'sagital', axis: 'Mediolateral' },
  { id: `forearm_${s}.pron`, label: `Antebrazo ${lbl}: prono-supinación`, positive: 'Pronación', negative: 'Supinación (desde neutro)', min: 0, max: 160, plane: 'transversal', axis: 'Longitudinal del antebrazo' },
  { id: `wrist_${s}.flex`, label: `Muñeca ${lbl}: flexión/extensión`, positive: 'Flexión', negative: 'Extensión', min: -70, max: 80, plane: 'sagital', axis: 'Mediolateral' },
  { id: `wrist_${s}.dev`, label: `Muñeca ${lbl}: desviación`, positive: 'Desviación cubital', negative: 'Desviación radial', min: -20, max: 30, plane: 'frontal', axis: 'Anteroposterior' },
  { id: `digit1_${s}.flex`, label: `Pulgar ${lbl}: flexión`, positive: 'Flexión', min: 0, max: 80, plane: 'frontal', axis: 'Anteroposterior (oblicuo)' },
  { id: `digit1_${s}.opp`, label: `Pulgar ${lbl}: oposición`, positive: 'Oposición', min: 0, max: 60, plane: 'transversal', axis: 'Oblicuo' },
  ...([2, 3, 4, 5] as const).map((d) => ({
    id: `digit${d}_${s}.flex`, label: `Dedo ${d} ${lbl}: flexión`, positive: 'Flexión', negative: 'Extensión', min: -20, max: 90, plane: 'sagital' as Plane, axis: 'Mediolateral',
  })),
  { id: `hip_${s}.flex`, label: `Cadera ${lbl}: flexión/extensión`, positive: 'Flexión', negative: 'Extensión', min: -30, max: 120, plane: 'sagital', axis: 'Mediolateral' },
  { id: `hip_${s}.abd`, label: `Cadera ${lbl}: abducción/aducción`, positive: 'Abducción', negative: 'Aducción', min: -30, max: 45, plane: 'frontal', axis: 'Anteroposterior' },
  { id: `hip_${s}.rot`, label: `Cadera ${lbl}: rotación`, positive: 'Rotación interna', negative: 'Rotación externa', min: -45, max: 45, plane: 'transversal', axis: 'Longitudinal (vertical)' },
  { id: `knee_${s}.flex`, label: `Rodilla ${lbl}: flexión`, positive: 'Flexión', negative: 'Extensión', min: 0, max: 135, plane: 'sagital', axis: 'Mediolateral' },
  { id: `ankle_${s}.df`, label: `Tobillo ${lbl}: flexión dorsal/plantar`, positive: 'Flexión dorsal', negative: 'Flexión plantar', min: -50, max: 20, plane: 'sagital', axis: 'Mediolateral (bimaleolar)' },
  { id: `ankle_${s}.inv`, label: `Pie ${lbl}: inversión/eversión`, positive: 'Inversión', negative: 'Eversión', min: -15, max: 35, plane: 'frontal', axis: 'Anteroposterior (subastragalina, simplificado)' },
  { id: `toes_${s}.ext`, label: `Dedos del pie ${lbl}: extensión`, positive: 'Extensión', negative: 'Flexión', min: -40, max: 70, plane: 'sagital', axis: 'Mediolateral' },
];

export const DOFS: DofDef[] = [
  { id: 'pelvis.tilt', label: 'Pelvis: inclinación', positive: 'Anteversión', negative: 'Retroversión', min: -20, max: 25, plane: 'sagital', axis: 'Mediolateral' },
  { id: 'pelvis.obliq', label: 'Pelvis: oblicuidad', positive: 'Descenso izquierdo', negative: 'Descenso derecho', min: -15, max: 15, plane: 'frontal', axis: 'Anteroposterior' },
  { id: 'pelvis.rot', label: 'Pelvis: rotación', positive: 'Hacia la izquierda', negative: 'Hacia la derecha', min: -30, max: 30, plane: 'transversal', axis: 'Vertical' },
  { id: 'lumbar.flex', label: 'Columna lumbar: flexión/extensión', positive: 'Flexión', negative: 'Extensión', min: -25, max: 50, plane: 'sagital', axis: 'Mediolateral' },
  { id: 'lumbar.lat', label: 'Columna lumbar: inclinación lateral', positive: 'Inclinación izquierda', negative: 'Inclinación derecha', min: -25, max: 25, plane: 'frontal', axis: 'Anteroposterior' },
  { id: 'lumbar.rot', label: 'Columna lumbar: rotación', positive: 'Rotación izquierda', negative: 'Rotación derecha', min: -10, max: 10, plane: 'transversal', axis: 'Vertical' },
  { id: 'thorax.flex', label: 'Columna torácica: flexión/extensión', positive: 'Flexión', negative: 'Extensión', min: -20, max: 35, plane: 'sagital', axis: 'Mediolateral' },
  { id: 'thorax.lat', label: 'Columna torácica: inclinación', positive: 'Inclinación izquierda', negative: 'Inclinación derecha', min: -20, max: 20, plane: 'frontal', axis: 'Anteroposterior' },
  { id: 'thorax.rot', label: 'Columna torácica: rotación', positive: 'Rotación izquierda', negative: 'Rotación derecha', min: -35, max: 35, plane: 'transversal', axis: 'Vertical' },
  { id: 'neck.flex', label: 'Columna cervical: flexión/extensión', positive: 'Flexión', negative: 'Extensión', min: -45, max: 45, plane: 'sagital', axis: 'Mediolateral' },
  { id: 'neck.lat', label: 'Columna cervical: inclinación', positive: 'Inclinación izquierda', negative: 'Inclinación derecha', min: -45, max: 45, plane: 'frontal', axis: 'Anteroposterior' },
  { id: 'neck.rot', label: 'Columna cervical: rotación', positive: 'Rotación izquierda', negative: 'Rotación derecha', min: -60, max: 60, plane: 'transversal', axis: 'Vertical' },
  { id: 'jaw.open', label: 'ATM: apertura bucal', positive: 'Depresión mandibular', min: 0, max: 30, plane: 'sagital', axis: 'Mediolateral (bicondílea)' },
  ...SIDE_DOFS('l', 'izquierdo'),
  ...SIDE_DOFS('r', 'derecho'),
];

export const DOF_BY_ID: Record<string, DofDef> = Object.fromEntries(DOFS.map((d) => [d.id, d]));

/** Pose: ángulos en grados por grado de libertad, y traslación opcional de la pelvis (m). */
export interface Pose {
  angles: Record<string, number>;
  root?: V3;
  /** Rotación global del cuerpo en grados (p. ej. tumbado). [x, y, z] */
  bodyRot?: V3;
}

export const NEUTRAL_POSE: Pose = { angles: {} };

export function clampDof(id: string, value: number): number {
  const d = DOF_BY_ID[id];
  if (!d) return value;
  return Math.min(d.max, Math.max(d.min, value));
}

const DEG = Math.PI / 180;

/**
 * Rotación local (radianes, orden ZXY) de cada segmento a partir de la pose.
 * Signos derivados de la convención de ejes: ver comentarios.
 */
export function segmentLocalEuler(segId: string, a: Record<string, number>): [number, number, number] {
  const g = (k: string) => a[k] ?? 0;
  const side = segId.endsWith('_r') ? 'r' : 'l';
  const sgn = side === 'l' ? 1 : -1;
  const base = segId.replace(/_[lr]$/, '');
  switch (segId) {
    case 'pelvis':
      return [g('pelvis.tilt') * DEG, g('pelvis.rot') * DEG, -g('pelvis.obliq') * DEG * 0.999];
    case 'lumbar':
      return [g('lumbar.flex') * DEG, g('lumbar.rot') * DEG, -g('lumbar.lat') * DEG];
    case 'thorax':
      return [g('thorax.flex') * DEG, g('thorax.rot') * DEG, -g('thorax.lat') * DEG];
    case 'neck':
      return [g('neck.flex') * DEG * 0.7, g('neck.rot') * DEG * 0.6, -g('neck.lat') * DEG * 0.7];
    case 'head':
      return [g('neck.flex') * DEG * 0.3, g('neck.rot') * DEG * 0.4, -g('neck.lat') * DEG * 0.3];
    case 'jaw':
      return [g('jaw.open') * DEG, 0, 0];
  }
  switch (base) {
    case 'clavicle': {
      // Ritmo escapulohumeral simplificado: elevación clavicular acompañante.
      const elev = humeralElevation(a, side);
      return [0, 0, sgn * scapularUpwardRotation(elev) * 0.35 * DEG];
    }
    case 'scapula': {
      const elev = humeralElevation(a, side);
      return [0, 0, sgn * scapularUpwardRotation(elev) * 0.65 * DEG];
    }
    case 'humerus': {
      const elev = humeralElevation(a, side);
      const scap = scapularUpwardRotation(elev);
      // La escápula ya aporta 'scap' grados en el plano frontal: se descuentan de la abducción glenohumeral
      // de forma proporcional al componente de abducción.
      const flex = g(`shoulder_${side}.flex`);
      const abd = g(`shoulder_${side}.abd`);
      const tot = Math.abs(flex) + Math.abs(abd) || 1;
      const abdGH = abd - (scap * Math.abs(abd)) / tot;
      const flexGH = flex - (scap * Math.max(0, flex)) / tot;
      return [-flexGH * DEG, -sgn * g(`shoulder_${side}.rot`) * DEG, sgn * abdGH * DEG];
    }
    case 'forearm':
      return [-g(`elbow_${side}.flex`) * DEG, 0, 0];
    case 'radius':
      return [0, -sgn * g(`forearm_${side}.pron`) * DEG, 0];
    case 'hand':
      return [-g(`wrist_${side}.flex`) * DEG, 0, -sgn * g(`wrist_${side}.dev`) * DEG];
    case 'thigh':
      return [-g(`hip_${side}.flex`) * DEG, -sgn * g(`hip_${side}.rot`) * DEG, sgn * g(`hip_${side}.abd`) * DEG];
    case 'patella':
      return [g(`knee_${side}.flex`) * 0.5 * DEG, 0, 0];
    case 'shank':
      return [g(`knee_${side}.flex`) * DEG, 0, 0];
    case 'foot':
      return [-g(`ankle_${side}.df`) * DEG, 0, -sgn * g(`ankle_${side}.inv`) * DEG];
    case 'toes':
      return [-g(`toes_${side}.ext`) * DEG, 0, 0];
  }
  const m = /^digit(\d)_(\d)$/.exec(base);
  if (m) {
    const d = Number(m[1]);
    const k = Number(m[2]);
    const flex = g(`digit${d}_${side}.flex`);
    if (d === 1) {
      const opp = g(`digit1_${side}.opp`);
      if (k === 0) return [-opp * 0.6 * DEG, -sgn * opp * 0.8 * DEG, -sgn * flex * 0.25 * DEG];
      return [-flex * (k === 1 ? 0.6 : 0.9) * DEG, 0, -sgn * flex * 0.15 * DEG];
    }
    const share = k === 0 ? 0.9 : k === 1 ? 1.1 : 0.75;
    return [-flex * share * DEG, 0, 0];
  }
  return [0, 0, 0];
}

/** Elevación humeral total (grados) a partir de flexión y abducción. */
export function humeralElevation(a: Record<string, number>, side: 'l' | 'r'): number {
  const f = Math.max(0, a[`shoulder_${side}.flex`] ?? 0);
  const ab = Math.max(0, a[`shoulder_${side}.abd`] ?? 0);
  return Math.min(180, Math.sqrt(f * f + ab * ab));
}

/**
 * Rotación superior de la escápula según el ritmo escapulohumeral clásico (~2:1 glenohumeral:escapular
 * por encima de la fase inicial de ~30°; Inman, Saunders y Abbott, 1944). Es una simplificación didáctica:
 * la proporción real varía entre personas, planos y rangos.
 */
export function scapularUpwardRotation(elevation: number): number {
  return Math.max(0, elevation - 30) / 3;
}

/* ------------------------------------------------------------------------------------------ */
/* Cinemática directa                                                                          */
/* ------------------------------------------------------------------------------------------ */

export type WorldMatrices = Record<string, Matrix4>;

const _e = new Euler();
const _q = new Quaternion();
const _t = new Vector3();
const _s = new Vector3(1, 1, 1);
const _m = new Matrix4();

/** Calcula la matriz mundo de cada segmento para una pose. */
export function forwardKinematics(pose: Pose, out: WorldMatrices = {}): WorldMatrices {
  const root = pose.root ?? [0, 0, 0];
  for (const seg of SEGMENTS) {
    const [x, y, z] = segmentLocalEuler(seg.id, pose.angles);
    _e.set(x, y, z, 'ZXY');
    _q.setFromEuler(_e);
    const parent = seg.parent ? SEGMENT_BY_ID[seg.parent]! : null;
    if (parent) {
      _t.set(seg.origin[0] - parent.origin[0], seg.origin[1] - parent.origin[1], seg.origin[2] - parent.origin[2]);
    } else {
      _t.set(seg.origin[0] + root[0], seg.origin[1] + root[1], seg.origin[2] + root[2]);
    }
    const local = _m.compose(_t, _q, _s);
    const target = (out[seg.id] ??= new Matrix4());
    if (parent) target.multiplyMatrices(out[parent.id]!, local);
    else if (pose.bodyRot) {
      const br = new Matrix4().makeRotationFromEuler(new Euler(pose.bodyRot[0] * DEG, pose.bodyRot[1] * DEG, pose.bodyRot[2] * DEG, 'XYZ'));
      target.multiplyMatrices(br, local);
    } else target.copy(local);
  }
  return out;
}

/** Transforma un punto de reposo (mundo) adherido a un segmento a su posición actual. */
export function attachPoint(world: WorldMatrices, segId: string, rest: V3, target = new Vector3()): Vector3 {
  const seg = SEGMENT_BY_ID[segId];
  if (!seg) throw new Error(`Segmento desconocido: ${segId}`);
  target.set(rest[0] - seg.origin[0], rest[1] - seg.origin[1], rest[2] - seg.origin[2]);
  return target.applyMatrix4(world[segId]!);
}

/** Ángulo (grados) entre tres puntos con vértice en b. */
export function angleAt(a: Vector3, b: Vector3, c: Vector3): number {
  const u = a.clone().sub(b);
  const v = c.clone().sub(b);
  const d = u.length() * v.length();
  if (d === 0) return 0;
  return (Math.acos(Math.min(1, Math.max(-1, u.dot(v) / d))) * 180) / Math.PI;
}

/** Interpolación lineal entre poses (ángulos y raíz). */
export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const keys = new Set([...Object.keys(a.angles), ...Object.keys(b.angles)]);
  const angles: Record<string, number> = {};
  for (const k of keys) angles[k] = (a.angles[k] ?? 0) * (1 - t) + (b.angles[k] ?? 0) * t;
  const ra = a.root ?? [0, 0, 0];
  const rb = b.root ?? [0, 0, 0];
  const root: V3 = [ra[0] + (rb[0] - ra[0]) * t, ra[1] + (rb[1] - ra[1]) * t, ra[2] + (rb[2] - ra[2]) * t];
  const bodyRot = a.bodyRot ?? b.bodyRot;
  return { angles, root, ...(bodyRot ? { bodyRot } : {}) };
}
