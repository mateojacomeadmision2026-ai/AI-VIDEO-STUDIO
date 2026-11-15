import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeNoise3D, mulberry32 } from "./random";

/** Tubo con radio variable y atributo aT (posición a lo largo del tubo). */
export const taperedTube = (
  curve: THREE.Curve<THREE.Vector3>,
  tubular: number,
  radial: number,
  radius: (t: number) => number,
  tRange: [number, number] = [0, 1]
) => {
  const frames = curve.computeFrenetFrames(tubular, false);
  const pos: number[] = [];
  const nor: number[] = [];
  const at: number[] = [];
  const idx: number[] = [];
  const P = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular;
    curve.getPointAt(u, P);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = radius(u);
    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2;
      const s = Math.sin(v);
      const c = -Math.cos(v);
      n.set(c * N.x + s * B.x, c * N.y + s * B.y, c * N.z + s * B.z).normalize();
      pos.push(P.x + r * n.x, P.y + r * n.y, P.z + r * n.z);
      nor.push(n.x, n.y, n.z);
      at.push(tRange[0] + (tRange[1] - tRange[0]) * u);
    }
  }
  for (let i = 1; i <= tubular; i++) {
    for (let j = 1; j <= radial; j++) {
      const a = (radial + 1) * (i - 1) + (j - 1);
      const b = (radial + 1) * i + (j - 1);
      const c = (radial + 1) * i + j;
      const d = (radial + 1) * (i - 1) + j;
      idx.push(a, b, d, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("aT", new THREE.Float32BufferAttribute(at, 1));
  g.setIndex(idx);
  return g;
};

export const sphereWithT = (r: number, center: THREE.Vector3, t: number, detail = 3, bumpy = 0, seed = 1) => {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(r, detail);
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  g = mergeVertices(g);
  const noise = makeNoise3D(seed);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const k = 1 + bumpy * noise(x * 3 / r, y * 3 / r, z * 3 / r);
    pos.setXYZ(i, center.x + x * k, center.y + y * k, center.z + z * k);
  }
  g.computeVertexNormals();
  g.setAttribute("aT", new THREE.Float32BufferAttribute(new Array(pos.count).fill(t), 1));
  return g;
};

export type NeuronGeo = {
  body: THREE.BufferGeometry; // soma + dendritas + axón + terminales
  myelin: THREE.BufferGeometry;
  axonCurve: THREE.CatmullRomCurve3;
  terminals: THREE.Vector3[];
  dendriteTips: { curve: THREE.CatmullRomCurve3 }[];
};

const wiggle = (r: () => number, amt: number) => (r() - 0.5) * 2 * amt;

/**
 * Neurona multipolar estilizada: soma, dendritas ramificadas, axón con vainas de
 * mielina (y nodos de Ranvier) y botones terminales.
 */
export const buildNeuron = (seed: number, axonLength = 7, opts: { dendrites?: number; somaR?: number } = {}): NeuronGeo => {
  const r = mulberry32(seed);
  const parts: THREE.BufferGeometry[] = [];
  const somaR = opts.somaR ?? 0.42;
  parts.push(sphereWithT(somaR, new THREE.Vector3(0, 0, 0), -1, 4, 0.12, seed));
  const dendriteTips: { curve: THREE.CatmullRomCurve3 }[] = [];

  // Dendritas
  const nd = opts.dendrites ?? 7;
  const grow = (start: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number, path: THREE.Vector3[]) => {
    const pts = [start.clone()];
    const d = dir.clone().normalize();
    let p = start.clone();
    const steps = 4;
    for (let s = 0; s < steps; s++) {
      d.add(new THREE.Vector3(wiggle(r, 0.35), wiggle(r, 0.35), wiggle(r, 0.35))).normalize();
      p = p.clone().addScaledVector(d, len / steps);
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    parts.push(taperedTube(curve, 16, 7, (t) => rad * (1 - t * 0.55), [-1, -1]));
    if (depth > 0) {
      const nb = 2;
      for (let b = 0; b < nb; b++) {
        const nd2 = d.clone().add(new THREE.Vector3(wiggle(r, 0.9), wiggle(r, 0.9), wiggle(r, 0.9))).normalize();
        grow(p, nd2, len * (0.6 + r() * 0.2), rad * 0.5, depth - 1, [...path, ...pts.slice(1)]);
      }
    } else {
      dendriteTips.push({ curve: new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), ...path, ...pts.slice(1)]) });
    }
  };
  for (let i = 0; i < nd; i++) {
    const a = (i / nd) * Math.PI * 2 + wiggle(r, 0.3);
    const dir = new THREE.Vector3(Math.cos(a) * 0.9 - 0.45, Math.sin(a), wiggle(r, 0.8));
    if (dir.x > 0.3) dir.x = -dir.x * 0.5; // dejar libre la zona del axón (+x)
    dir.normalize();
    grow(dir.clone().multiplyScalar(somaR * 0.85), dir, 1.1 + r() * 0.5, 0.11, 2, [dir.clone().multiplyScalar(somaR * 0.85)]);
  }

  // Axón
  const axPts: THREE.Vector3[] = [];
  const segs = 8;
  for (let i = 0; i <= segs; i++) {
    const x = somaR * 0.8 + (axonLength * i) / segs;
    axPts.push(new THREE.Vector3(x, Math.sin(i * 1.3 + seed) * 0.18 * (i > 0 ? 1 : 0), Math.cos(i * 0.9 + seed) * 0.15 * (i > 0 ? 1 : 0)));
  }
  const axonCurve = new THREE.CatmullRomCurve3(axPts);
  // cono axónico + axón
  parts.push(taperedTube(axonCurve, 140, 9, (t) => (t < 0.04 ? 0.16 - (t / 0.04) * 0.09 : 0.07), [0, 1]));

  // Mielina con nodos de Ranvier
  const myelinParts: THREE.BufferGeometry[] = [];
  const m0 = 0.1;
  const m1 = 0.86;
  const nSeg = 7;
  const segLen = (m1 - m0) / nSeg;
  for (let i = 0; i < nSeg; i++) {
    const a = m0 + i * segLen + 0.012;
    const b = m0 + (i + 1) * segLen - 0.012;
    const sub = new THREE.CatmullRomCurve3(
      Array.from({ length: 6 }, (_, k) => axonCurve.getPointAt(a + ((b - a) * k) / 5))
    );
    myelinParts.push(
      taperedTube(sub, 20, 12, (t) => 0.075 + 0.075 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.35, [a, b])
    );
  }

  // Terminales
  const end = axonCurve.getPointAt(1);
  const endDir = axonCurve.getTangentAt(1);
  const terminals: THREE.Vector3[] = [];
  const nt = 5;
  for (let i = 0; i < nt; i++) {
    const ang = (i / nt) * Math.PI * 2;
    const d = endDir
      .clone()
      .add(new THREE.Vector3(0, Math.cos(ang) * 0.9, Math.sin(ang) * 0.9))
      .normalize();
    const p1 = end.clone().addScaledVector(d, 0.35);
    const p2 = p1.clone().addScaledVector(d, 0.35).add(new THREE.Vector3(0.1, wiggle(r, 0.15), wiggle(r, 0.15)));
    const c = new THREE.CatmullRomCurve3([end.clone(), p1, p2]);
    parts.push(taperedTube(c, 10, 7, () => 0.045, [1, 1.12]));
    parts.push(sphereWithT(0.11, p2, 1.14, 2, 0.05, seed + i));
    terminals.push(p2);
  }

  const body = mergeGeometries(parts.map((g) => (g.index ? g : g)), false)!;
  const myelin = mergeGeometries(myelinParts, false)!;
  return { body, myelin, axonCurve, terminals, dendriteTips };
};

const neuronCache = new Map<string, NeuronGeo>();
export const getNeuron = (seed: number, axonLength = 7, opts: { dendrites?: number; somaR?: number } = {}) => {
  const k = `${seed}|${axonLength}|${opts.dendrites}|${opts.somaR}`;
  let g = neuronCache.get(k);
  if (!g) {
    g = buildNeuron(seed, axonLength, opts);
    neuronCache.set(k, g);
  }
  return g;
};
