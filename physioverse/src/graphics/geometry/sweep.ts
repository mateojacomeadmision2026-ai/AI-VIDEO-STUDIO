import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Sphere, Vector3 } from 'three';

/**
 * Geometría de barrido: una sección elíptica que recorre una trayectoria con un perfil de radios.
 * Se usa para huesos largos, costillas, músculos, tendones, ligamentos, nervios, vasos y la piel.
 *
 * Los marcos se calculan por transporte paralelo (sin torsiones bruscas) y la sección puede
 * aplanarse en la dirección de un vector "exterior" para dar músculos laminares.
 */
export interface SweepOptions {
  /** Número de anillos a lo largo de la trayectoria. */
  rings: number;
  /** Vértices por anillo. */
  radial: number;
  /** Radio en función de t ∈ [0,1]. */
  radius: (t: number) => number;
  /** Relación de aplanamiento (1 = circular; 0,4 = lámina). */
  flatten?: number;
  /** Dirección de referencia para el eje menor de la elipse (p. ej. normal a la superficie corporal). */
  flattenDir?: Vector3;
  /** Cierra los extremos con un vértice polar. */
  caps?: boolean;
  /** Repeticiones de UV a lo largo (para texturas de fibras). */
  uvRepeat?: number;
}

export interface SweepGeometry extends BufferGeometry {
  userData: { sweep: { rings: number; radial: number; caps: boolean } };
}

const tmpT = new Vector3();
const tmpN = new Vector3();
const tmpB = new Vector3();
const tmpP = new Vector3();
const prevT = new Vector3();
const axis = new Vector3();

const _curve = new CatmullRomCurve3([], false, 'centripetal', 0.5);

function samplePath(points: Vector3[], rings: number, out: Vector3[]) {
  if (points.length === 2) {
    for (let i = 0; i < rings; i++) out[i]!.lerpVectors(points[0]!, points[1]!, i / (rings - 1));
    return;
  }
  // getPoint (sin reparametrizar por longitud de arco) es mucho más barato que getPointAt.
  _curve.points = points;
  for (let i = 0; i < rings; i++) _curve.getPoint(i / (rings - 1), out[i]!);
}

/** Escribe las posiciones del barrido en el array dado. */
function writePositions(pathPts: Vector3[], o: SweepOptions, pos: Float32Array, nor?: Float32Array) {
  const { rings, radial } = o;
  const flat = o.flatten ?? 1;
  const caps = !!o.caps;
  // tangentes
  let normal = new Vector3();
  let idx = 0;
  for (let i = 0; i < rings; i++) {
    const p = pathPts[i]!;
    const a = pathPts[Math.max(0, i - 1)]!;
    const b = pathPts[Math.min(rings - 1, i + 1)]!;
    tmpT.subVectors(b, a);
    if (tmpT.lengthSq() < 1e-12) tmpT.set(0, -1, 0);
    tmpT.normalize();
    if (i === 0) {
      // normal inicial: dirección de aplanamiento proyectada o cualquier perpendicular estable
      const ref = o.flattenDir ? tmpP.copy(o.flattenDir) : Math.abs(tmpT.y) < 0.9 ? tmpP.set(0, 1, 0) : tmpP.set(0, 0, 1);
      normal = ref.clone().addScaledVector(tmpT, -ref.dot(tmpT));
      if (normal.lengthSq() < 1e-9) normal.set(1, 0, 0).addScaledVector(tmpT, -tmpT.x);
      normal.normalize();
    } else {
      // transporte paralelo
      axis.crossVectors(prevT, tmpT);
      const s = axis.length();
      if (s > 1e-6) {
        axis.divideScalar(s);
        const ang = Math.asin(Math.min(1, s));
        normal.applyAxisAngle(axis, prevT.dot(tmpT) < 0 ? Math.PI - ang : ang);
      }
      if (o.flattenDir) {
        // reorientar suavemente hacia la dirección exterior para que el aplanamiento sea coherente
        tmpP.copy(o.flattenDir).addScaledVector(tmpT, -o.flattenDir.dot(tmpT));
        if (tmpP.lengthSq() > 1e-6) normal.lerp(tmpP.normalize(), 0.35);
      }
      normal.addScaledVector(tmpT, -normal.dot(tmpT)).normalize();
    }
    prevT.copy(tmpT);
    tmpB.crossVectors(tmpT, normal).normalize();
    tmpN.copy(normal);
    const t = i / (rings - 1);
    const r = Math.max(0, o.radius(t));
    for (let j = 0; j <= radial; j++) {
      const th = (j / radial) * Math.PI * 2;
      const cx = Math.cos(th) * r * flat;
      const cy = Math.sin(th) * r;
      if (nor) {
        // normal exterior de la elipse (se ignora la pendiente del perfil)
        const nx = Math.cos(th) / flat, ny = Math.sin(th);
        let ox = tmpN.x * nx + tmpB.x * ny, oy = tmpN.y * nx + tmpB.y * ny, oz = tmpN.z * nx + tmpB.z * ny;
        const l = Math.hypot(ox, oy, oz) || 1;
        ox /= l; oy /= l; oz /= l;
        nor[idx] = ox; nor[idx + 1] = oy; nor[idx + 2] = oz;
      }
      pos[idx++] = p.x + tmpN.x * cx + tmpB.x * cy;
      pos[idx++] = p.y + tmpN.y * cx + tmpB.y * cy;
      pos[idx++] = p.z + tmpN.z * cx + tmpB.z * cy;
    }
  }
  if (caps) {
    const p0 = pathPts[0]!;
    const p1 = pathPts[rings - 1]!;
    const d0 = tmpP.subVectors(pathPts[0]!, pathPts[1]!).normalize();
    if (nor) { nor[idx] = d0.x; nor[idx + 1] = d0.y; nor[idx + 2] = d0.z; }
    d0.multiplyScalar(o.radius(0) * 0.6);
    pos[idx++] = p0.x + d0.x; pos[idx++] = p0.y + d0.y; pos[idx++] = p0.z + d0.z;
    const d1 = tmpP.subVectors(pathPts[rings - 1]!, pathPts[rings - 2]!).normalize();
    if (nor) { nor[idx] = d1.x; nor[idx + 1] = d1.y; nor[idx + 2] = d1.z; }
    d1.multiplyScalar(o.radius(1) * 0.6);
    pos[idx] = p1.x + d1.x; pos[idx + 1] = p1.y + d1.y; pos[idx + 2] = p1.z + d1.z;
  }
}

const pathCache = new Map<number, Vector3[]>();
function pathBuffer(n: number): Vector3[] {
  let b = pathCache.get(n);
  if (!b) {
    b = Array.from({ length: n }, () => new Vector3());
    pathCache.set(n, b);
  }
  return b;
}

/** Crea la geometría de barrido. */
export function createSweep(points: Vector3[], o: SweepOptions): SweepGeometry {
  const { rings, radial } = o;
  const caps = !!o.caps;
  const vCount = rings * (radial + 1) + (caps ? 2 : 0);
  const pos = new Float32Array(vCount * 3);
  const uv = new Float32Array(vCount * 2);
  const rep = o.uvRepeat ?? 1;
  let u = 0;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j <= radial; j++) {
      uv[u++] = (i / (rings - 1)) * rep;
      uv[u++] = j / radial;
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  if (caps) {
    const c0 = rings * (radial + 1);
    const c1 = c0 + 1;
    const last = (rings - 1) * (radial + 1);
    for (let j = 0; j < radial; j++) {
      idx.push(c0, j, j + 1);
      idx.push(c1, last + j + 1, last + j);
    }
  }
  const g = new BufferGeometry() as SweepGeometry;
  const path = pathBuffer(rings);
  samplePath(points, rings, path);
  writePositions(path, o, pos);
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  g.userData = { sweep: { rings, radial, caps } };
  return g;
}

/** Actualiza en sitio un barrido existente con una nueva trayectoria (músculos que siguen el movimiento). */
export function updateSweep(g: SweepGeometry, points: Vector3[], o: SweepOptions) {
  const attr = g.getAttribute('position') as BufferAttribute;
  const nAttr = g.getAttribute('normal') as BufferAttribute;
  const path = pathBuffer(o.rings);
  samplePath(points, o.rings, path);
  writePositions(path, o, attr.array as Float32Array, nAttr.array as Float32Array);
  attr.needsUpdate = true;
  nAttr.needsUpdate = true;
  // Esfera envolvente a partir de la trayectoria (necesaria para el raycasting).
  const bs = (g.boundingSphere ??= new Sphere());
  bs.center.set(0, 0, 0);
  for (const p of path) bs.center.add(p);
  bs.center.divideScalar(path.length);
  let r = 0;
  for (const p of path) r = Math.max(r, p.distanceTo(bs.center));
  bs.radius = r + Math.max(o.radius(0.5), o.radius(0), o.radius(1)) * 1.2;
}

/** Añade un atributo de color por vértice que varía a lo largo (p. ej. vientre muscular → tendón). */
export function colorAlong(g: SweepGeometry, color: (t: number) => [number, number, number]) {
  const { rings, radial, caps } = g.userData.sweep;
  const n = rings * (radial + 1) + (caps ? 2 : 0);
  const col = new Float32Array(n * 3);
  let k = 0;
  for (let i = 0; i < rings; i++) {
    const c = color(i / (rings - 1));
    for (let j = 0; j <= radial; j++) {
      col[k++] = c[0]; col[k++] = c[1]; col[k++] = c[2];
    }
  }
  if (caps) {
    const c0 = color(0);
    const c1 = color(1);
    col.set(c0, k); col.set(c1, k + 3);
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
}

/** Perfil fusiforme para vientres musculares con tendones en los extremos. */
export function fusiform(belly: number, tendon: number, tendonFrac0 = 0.12, tendonFrac1 = 0.18, peak = 0.5) {
  return (t: number) => {
    if (t < tendonFrac0) return tendon * (0.7 + 0.3 * (t / tendonFrac0));
    if (t > 1 - tendonFrac1) return tendon * (0.7 + 0.3 * ((1 - t) / tendonFrac1));
    const span = 1 - tendonFrac0 - tendonFrac1;
    const x = (t - tendonFrac0) / span;
    const k = x < peak ? x / peak : (1 - x) / (1 - peak);
    const s = Math.sin((Math.min(1, k) * Math.PI) / 2);
    return tendon + (belly - tendon) * s;
  };
}

/** Perfil de hueso largo: epífisis anchas, metáfisis cónicas y diáfisis estrecha. */
export function longBoneProfile(prox: number, shaft: number, dist: number, proxLen = 0.14, distLen = 0.16) {
  return (t: number) => {
    const end = Math.sin(Math.min(1, t / 0.035) * Math.PI / 2) * Math.sin(Math.min(1, (1 - t) / 0.035) * Math.PI / 2);
    let r: number;
    if (t < proxLen) r = shaft + (prox - shaft) * Math.pow(1 - t / proxLen, 1.6);
    else if (t > 1 - distLen) r = shaft + (dist - shaft) * Math.pow((t - (1 - distLen)) / distLen, 1.6);
    else r = shaft * (1 + 0.04 * Math.sin(t * Math.PI));
    return r * (0.35 + 0.65 * end);
  };
}
