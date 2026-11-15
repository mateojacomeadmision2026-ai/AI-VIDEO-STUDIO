import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeNoise3D, smoothstep } from "./random";

/**
 * Cerebro procedural: dos hemisferios con giros y surcos generados con ruido,
 * cisura longitudinal, cisura lateral (de Silvio), lóbulo temporal, cerebelo
 * con folias y tronco encefálico. Cada vértice guarda:
 *   aAO      → oclusión aproximada (0 = fondo del surco, 1 = cresta del giro)
 *   aRegion  → pesos de región (prefrontal, temporal, occipital, parietal)
 * Coordenadas: x = izquierda/derecha, y = arriba, z = frente (+) / atrás (−).
 */

export type BrainGeometries = {
  left: THREE.BufferGeometry;
  right: THREE.BufferGeometry;
  cerebellum: THREE.BufferGeometry;
  stem: THREE.BufferGeometry;
  hippoLeft: THREE.BufferGeometry;
  hippoRight: THREE.BufferGeometry;
  hippoCurveRight: THREE.CatmullRomCurve3;
  hippoCurveLeft: THREE.CatmullRomCurve3;
};

const noise = makeNoise3D(1337);
const noiseB = makeNoise3D(4242);

const baseSphere = (detail: number) => {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g, 1e-5);
  return g;
};

const hemisphere = (side: 1 | -1, detail: number) => {
  const g = baseSphere(detail);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const n = pos.count;
  const ao = new Float32Array(n);
  const region = new Float32Array(n * 4);
  const CX = 0.175;
  for (let i = 0; i < n; i++) {
    const ux = pos.getX(i) * side; // + lateral, − medial
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    // Radios por zonas (continuos porque se multiplican por la componente)
    let ax = ux > 0 ? 0.56 : 0.15;
    if (ux > 0) {
      ax *= 1 - 0.2 * smoothstep(-0.25, -1, uz); // occipital más estrecho
      ax *= 1 - 0.1 * smoothstep(0.45, 1, uz); // frontal algo más estrecho
      ax *= 1 + 0.05 * smoothstep(0.1, -0.5, uy) * smoothstep(-0.7, -0.1, uz); // temporal abombado
    }
    const byTop = 0.55 + 0.03 * Math.cos(uz * 2.2 + 0.4);
    const byBot =
      0.43 - 0.15 * smoothstep(0.25, 0.85, uz) - 0.12 * smoothstep(-0.45, -0.95, uz);
    const by = uy > 0 ? byTop : byBot;
    const cz = uz > 0 ? 0.8 : 0.86;

    let px = ux * ax;
    let py = uy * by;
    let pz = uz * cz;

    // Normal de la elipsoide base (aprox.)
    let nx = px / (ax * ax);
    let ny = py / (by * by);
    let nz = pz / (cz * cz);
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl;
    ny /= nl;
    nz /= nl;

    // Giros: ruido con dominio deformado → surcos estrechos y giros redondeados
    const wf = 1.7;
    const wx = noiseB(px * wf + 11.3, py * wf, pz * wf) * 0.42;
    const wy = noiseB(px * wf, py * wf + 7.1, pz * wf) * 0.42;
    const wz = noiseB(px * wf, py * wf, pz * wf + 3.7) * 0.42;
    const f = 4.7;
    const n1 = noise((px + wx) * f, (py + wy) * f, (pz + wz) * f + side * 9.1);
    const n2 = noise(px * 11 + 5.2, py * 11, pz * 11 + side * 3.3);
    const ridge = smoothstep(0.0, 0.3, Math.abs(n1));
    const fine = smoothstep(0.0, 0.55, Math.abs(n2));
    const lateral = smoothstep(-0.05, 0.25, ux);
    let disp = (0.052 * ridge + 0.006 * fine - 0.034) * (0.45 + 0.55 * lateral);
    let occ = ridge * 0.9 + fine * 0.1;

    // Cisura lateral (de Silvio)
    const yf = -0.11 + 0.2 * smoothstep(0.45, -0.4, pz);
    const fiss =
      Math.exp(-(((py - yf) / 0.032) ** 2)) *
      smoothstep(0.18, 0.45, ux) *
      smoothstep(0.55, 0.3, pz) *
      smoothstep(-0.48, -0.25, pz);
    disp -= 0.075 * fiss;
    occ *= 1 - 0.85 * fiss;

    // Surco central (sugerido)
    const zc = -0.05 + 0.18 * (py - 0.2);
    const central = Math.exp(-(((pz - zc) / 0.022) ** 2)) * smoothstep(0.0, 0.3, py) * lateral;
    disp -= 0.03 * central;
    occ *= 1 - 0.5 * central;

    px += nx * disp;
    py += ny * disp;
    pz += nz * disp;

    pos.setXYZ(i, side * (px + CX), py + 0.06, pz);
    ao[i] = occ;

    // Regiones
    region[i * 4 + 0] = smoothstep(0.32, 0.62, pz) * smoothstep(-0.28, -0.02, py); // prefrontal
    region[i * 4 + 1] =
      smoothstep(-0.02, -0.2, py) * smoothstep(-0.6, -0.3, pz) * smoothstep(0.52, 0.28, pz) * smoothstep(0.15, 0.4, ux); // temporal
    region[i * 4 + 2] = smoothstep(-0.5, -0.78, pz); // occipital
    region[i * 4 + 3] = smoothstep(0.22, 0.45, py) * smoothstep(0.25, 0.05, pz) * smoothstep(-0.6, -0.35, pz); // parietal/motora
  }
  g.setAttribute("aAO", new THREE.BufferAttribute(ao, 1));
  g.setAttribute("aRegion", new THREE.BufferAttribute(region, 4));
  g.computeVertexNormals();
  return g;
};

const cerebellum = (detail: number) => {
  const g = baseSphere(detail);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const n = pos.count;
  const ao = new Float32Array(n);
  const region = new Float32Array(n * 4);
  const rot = new THREE.Matrix4().makeRotationX(-0.32);
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);
    const ax = 0.42;
    const by = uy > 0 ? 0.16 : 0.19;
    const cz = 0.27;
    let px = ux * ax;
    let py = uy * by;
    let pz = uz * cz;
    const nl = Math.hypot(px / (ax * ax), py / (by * by), pz / (cz * cz));
    const nx = px / (ax * ax) / nl;
    const ny = py / (by * by) / nl;
    const nz = pz / (cz * cz) / nl;
    // Folias: estrías casi horizontales
    const w = noise(px * 3, py * 3, pz * 3) * 1.6;
    const s = Math.abs(Math.sin((uy * 2.2 + uz * 0.9) * 13 + w));
    const folia = smoothstep(0.0, 0.6, s);
    const vermis = Math.exp(-((px / 0.05) ** 2)) * smoothstep(-0.2, 0.3, uy);
    const disp = 0.016 * folia - 0.012 - 0.03 * vermis;
    px += nx * disp;
    py += ny * disp;
    pz += nz * disp;
    v.set(px, py, pz).applyMatrix4(rot);
    pos.setXYZ(i, v.x, v.y - 0.3, v.z - 0.47);
    ao[i] = folia * (1 - 0.6 * vermis);
  }
  g.setAttribute("aAO", new THREE.BufferAttribute(ao, 1));
  g.setAttribute("aRegion", new THREE.BufferAttribute(region, 4));
  g.computeVertexNormals();
  return g;
};

const stem = () => {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.05, -0.12),
    new THREE.Vector3(0, -0.35, -0.2),
    new THREE.Vector3(0, -0.62, -0.28),
    new THREE.Vector3(0, -0.85, -0.32),
  ]);
  const g = new THREE.TubeGeometry(curve, 40, 1, 24, false);
  // Estrechar progresivamente
  const pos = g.attributes.position as THREE.BufferAttribute;
  const pts = curve.getSpacedPoints(40);
  for (let i = 0; i < pos.count; i++) {
    const seg = Math.floor(i / 25);
    const c = pts[Math.min(seg, 40)];
    const t = seg / 40;
    const r = 0.15 - 0.06 * t;
    const dx = pos.getX(i) - c.x;
    const dy = pos.getY(i) - c.y;
    const dz = pos.getZ(i) - c.z;
    pos.setXYZ(i, c.x + dx * r * 1.15, c.y + dy * r, c.z + dz * r);
  }
  const n = pos.count;
  const ao = new Float32Array(n).fill(0.9);
  g.setAttribute("aAO", new THREE.BufferAttribute(ao, 1));
  g.setAttribute("aRegion", new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  g.computeVertexNormals();
  return g;
};

const hippoCurve = (side: 1 | -1) =>
  new THREE.CatmullRomCurve3(
    [
      [0.3, -0.33, 0.17],
      [0.31, -0.31, 0.06],
      [0.29, -0.27, -0.06],
      [0.25, -0.2, -0.16],
      [0.19, -0.12, -0.2],
      [0.13, -0.06, -0.15],
    ].map(([x, y, z]) => new THREE.Vector3(x * side, y + 0.06, z))
  );

const hippocampus = (curve: THREE.CatmullRomCurve3) => {
  const tub = 60;
  const rad = 14;
  const g = new THREE.TubeGeometry(curve, tub, 1, rad, false);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const pts = curve.getSpacedPoints(tub);
  const aT = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const seg = Math.floor(i / (rad + 1));
    const t = seg / tub;
    const c = pts[Math.min(seg, tub)];
    const r = 0.042 * (1 - t) ** 0.8 + 0.012;
    pos.setXYZ(
      i,
      c.x + (pos.getX(i) - c.x) * r,
      c.y + (pos.getY(i) - c.y) * r,
      c.z + (pos.getZ(i) - c.z) * r
    );
    aT[i] = t;
  }
  g.setAttribute("aT", new THREE.BufferAttribute(aT, 1));
  g.computeVertexNormals();
  return g;
};

let cache: BrainGeometries | null = null;

export const getBrainGeometries = (): BrainGeometries => {
  if (cache) return cache;
  const detail = 96;
  const hippoCurveRight = hippoCurve(1);
  const hippoCurveLeft = hippoCurve(-1);
  cache = {
    left: hemisphere(-1, detail),
    right: hemisphere(1, detail),
    cerebellum: cerebellum(64),
    stem: stem(),
    hippoLeft: hippocampus(hippoCurveLeft),
    hippoRight: hippocampus(hippoCurveRight),
    hippoCurveRight,
    hippoCurveLeft,
  };
  return cache;
};

/** Puntos aleatorios sobre la superficie del hemisferio (para chispas, flujo, etc.). */
export const sampleSurface = (count: number, seed: number, filter?: (p: THREE.Vector3) => boolean) => {
  const g = getBrainGeometries();
  const out: THREE.Vector3[] = [];
  let s = seed >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  let guard = 0;
  while (out.length < count && guard < count * 50) {
    guard++;
    const geo = rnd() < 0.5 ? g.left : g.right;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const i = Math.floor(rnd() * pos.count);
    const p = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
    if (Math.abs(p.x) < 0.12) continue; // evitar cara medial
    if (filter && !filter(p)) continue;
    out.push(p);
  }
  return out;
};
