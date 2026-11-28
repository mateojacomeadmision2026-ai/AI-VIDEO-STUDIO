#!/usr/bin/env node
/**
 * Genera el modelo 3D ESQUEMÁTICO de PulmoLab como GLB (dos niveles de detalle).
 *
 * Este script sustituye la preparación en Blender (no disponible en el entorno
 * de construcción) por geometría procedural reproducible. El resultado NO es una
 * malla anatómica real: es un esquema didáctico con proporciones aproximadas.
 * Cada malla lleva como nombre el ID de su ficha y en `extras` su capa, su tipo
 * y el aviso de esquema.
 *
 * Uso: node scripts/build-schematic-model.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// --- Polyfill mínimo de FileReader para GLTFExporter en Node ---------------
globalThis.FileReader = class {
  constructor() { this.result = null; this.onloadend = null; this.onload = null; }
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = buf;
      this.onload?.({ target: this });
      this.onloadend?.({ target: this });
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buf).toString('base64')}`;
      this.onload?.({ target: this });
      this.onloadend?.({ target: this });
    });
  }
};

const spec = JSON.parse(readFileSync(new URL('../src/data/model-spec.json', import.meta.url), 'utf8'));
const OUT = new URL('../public/models/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const LOBE_COLORS = {
  'lobulo-superior-derecho': '#f2a7a0',
  'lobulo-medio': '#f5c58a',
  'lobulo-inferior-derecho': '#c6a3e0',
  'lobulo-superior-izquierdo': '#9cc9f0',
  'lobulo-inferior-izquierdo': '#a8dcb4',
};

const SCHEMA_NOTE = 'Esquema didáctico procedural; no es una malla anatómica escaneada.';

// --- Geometría del pulmón en coordenadas normalizadas ----------------------
const { a: OBL_A, b: OBL_B } = spec.fissures.oblicua;
const HOR_H = spec.fissures.horizontal.h;

function lobeOf(lung, x, y, z) {
  const aboveOblique = y > OBL_A + OBL_B * z;
  if (lung === 'derecho') {
    if (!aboveOblique) return 'lobulo-inferior-derecho';
    return y > HOR_H ? 'lobulo-superior-derecho' : 'lobulo-medio';
  }
  return aboveOblique ? 'lobulo-superior-izquierdo' : 'lobulo-inferior-izquierdo';
}

function deform(lung, x, y, z) {
  const L = spec.lungs[lung];
  const u = (y + 1) / 2;
  const taper = 1 - 0.22 * u;
  let X = x * taper;
  const Z = z * taper;
  if (X < 0) X *= 0.6; // cara mediastínica aplanada
  let Y = y;
  if (y < 0) Y = y + 0.3 * Math.max(0, 1 - x * x - z * z) * -y; // base cóncava (diafragmática)
  if (lung === 'izquierdo') {
    // escotadura cardíaca: región medial-anterior-inferior desplazada lateralmente
    const notch = Math.max(0, -x) * Math.max(0, z) * Math.max(0, -y - 0.1);
    X += 0.9 * notch;
  }
  return [L.center[0] + L.side * X * L.axes[0], L.center[1] + Y * L.axes[1], L.center[2] + Z * L.axes[2]];
}

function nearestSegment(lung, lobe, x, y, z) {
  let best = null;
  let bestD = Infinity;
  for (const [id, s] of Object.entries(spec.segments)) {
    if (s.lobe !== lobe) continue;
    const d = (s.c[0] - x) ** 2 + (s.c[1] - y) ** 2 + (s.c[2] - z) ** 2;
    if (d < bestD) { bestD = d; best = id; }
  }
  return best;
}

function buildGeometry(positions) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const merged = mergeVertices(g, 1e-4);
  merged.computeVertexNormals();
  return merged;
}

/** Divide la superficie del pulmón en segmentos (cada uno pertenece a un lóbulo). */
function lungSegments(lung, wSeg, hSeg) {
  const sphere = new THREE.SphereGeometry(1, wSeg, hSeg).toNonIndexed();
  const p = sphere.getAttribute('position');
  const buckets = {};
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
    const cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    const cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    // en la esfera de three, +x local = lateral, +z = anterior
    const lobe = lobeOf(lung, cx, cy, cz);
    const seg = nearestSegment(lung, lobe, cx, cy, cz);
    (buckets[seg] ??= []);
    for (let k = 0; k < 3; k++) buckets[seg].push(...deform(lung, p.getX(i + k), p.getY(i + k), p.getZ(i + k)));
  }
  return buckets;
}

/** Superficie de una cisura (plano recortado al interior del pulmón). */
function fissureSurface(lung, kind, n) {
  const pos = [];
  const pt = (x, z) => {
    const y = kind === 'oblicua' ? OBL_A + OBL_B * z : HOR_H;
    return [x, y, z];
  };
  const inside = ([x, y, z]) => {
    if (x * x + y * y + z * z > 0.96) return false;
    if (kind === 'horizontal' && !(y > OBL_A + OBL_B * z + 0.01)) return false;
    return true;
  };
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x0 = -1 + (2 * i) / n, x1 = -1 + (2 * (i + 1)) / n;
      const z0 = -1 + (2 * j) / n, z1 = -1 + (2 * (j + 1)) / n;
      const q = [pt(x0, z0), pt(x1, z0), pt(x1, z1), pt(x0, z1)];
      for (const tri of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
        if (tri.every(inside)) for (const v of tri) pos.push(...deform(lung, ...v));
      }
    }
  }
  return pos;
}

function material(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.0, side: THREE.DoubleSide, ...opts });
}

function meshFrom(geometry, id, layer, kind, color, extra = {}) {
  const mesh = new THREE.Mesh(geometry, material(color, extra.material ?? {}));
  mesh.name = id;
  geometry.computeBoundingBox();
  const c = new THREE.Vector3();
  geometry.boundingBox.getCenter(c);
  mesh.userData = { id, layer, kind, anchor: [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2)], nota: SCHEMA_NOTE };
  return mesh;
}

function tube(points, r, radial, tubular) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, tubular, r, radial, false);
}

function shade(hex, f) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return `#${c.getHexString()}`;
}

function buildScene(lod) {
  const detail = lod === 0
    ? { w: 40, h: 28, radial: 8, tubular: 12, fissure: 18, dia: 20 }
    : { w: 120, h: 84, radial: 16, tubular: 32, fissure: 40, dia: 48 };
  const scene = new THREE.Scene();
  scene.name = `PulmoLab-esquema-lod${lod}`;
  scene.userData = { nota: SCHEMA_NOTE, lod, generador: 'scripts/build-schematic-model.mjs' };

  // Segmentos pulmonares (agrupados por lóbulo)
  for (const lung of ['derecho', 'izquierdo']) {
    const lungGroup = new THREE.Group();
    lungGroup.name = `pulmon-${lung}`;
    lungGroup.userData = { id: lungGroup.name, layer: 'pulmones', kind: 'pulmon' };
    scene.add(lungGroup);
    const lobeGroups = {};
    const buckets = lungSegments(lung, detail.w, detail.h);
    const ids = Object.keys(buckets).sort();
    ids.forEach((segId, idx) => {
      const lobe = spec.segments[segId].lobe;
      if (!lobeGroups[lobe]) {
        const g = new THREE.Group();
        g.name = lobe;
        g.userData = { id: lobe, layer: 'pulmones', kind: 'lobulo', lung: lungGroup.name };
        lungGroup.add(g);
        lobeGroups[lobe] = g;
      }
      const color = shade(LOBE_COLORS[lobe], 0.9 + 0.1 * ((idx % 3) / 2));
      const m = meshFrom(buildGeometry(buckets[segId]), segId, 'pulmones', 'segmento', color);
      m.userData.lobe = lobe;
      m.userData.lung = lungGroup.name;
      lobeGroups[lobe].add(m);
    });
    // Cisuras
    const fissures = lung === 'derecho'
      ? [['cisura-oblicua-d', 'oblicua'], ['cisura-horizontal', 'horizontal']]
      : [['cisura-oblicua-i', 'oblicua']];
    for (const [id, kind] of fissures) {
      const m = meshFrom(buildGeometry(fissureSurface(lung, kind, detail.fissure)), id, 'cisuras', 'cisura', '#5b5f6b',
        { material: { transparent: true, opacity: 0.55 } });
      scene.add(m);
    }
  }

  // Vía aérea y bronquios lobares
  for (const a of spec.airway) {
    const g = new THREE.CylinderGeometry(a.r, a.r, 1, detail.radial * 2, 1, false);
    const from = new THREE.Vector3(...a.from), to = new THREE.Vector3(...a.to);
    const len = from.distanceTo(to);
    g.scale(1, len, 1);
    const dir = to.clone().sub(from).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.applyQuaternion(q);
    const mid = from.clone().add(to).multiplyScalar(0.5);
    g.translate(mid.x, mid.y, mid.z);
    const color = a.id === 'laringe' ? '#cfd8dc' : '#e8e2d0';
    scene.add(meshFrom(g, a.id, 'via-aerea', a.id === 'laringe' ? 'organo' : 'bronquio', color));
  }
  // Carina (pequeño marcador en la bifurcación)
  scene.add(meshFrom(new THREE.SphereGeometry(0.55, detail.radial * 2, detail.radial).translate(0, 0.3, 0), 'carina', 'via-aerea', 'referencia', '#bfae86'));

  // Bronquios segmentarios: desde el extremo del bronquio lobar hacia el centroide del segmento
  const airwayById = Object.fromEntries(spec.airway.map((a) => [a.id, a]));
  for (const [segId, parentId] of Object.entries(spec.segmentalParents)) {
    const s = spec.segments[segId];
    const lung = segId.startsWith('seg-d') ? 'derecho' : 'izquierdo';
    const start = airwayById[parentId].to;
    const target = deform(lung, ...s.c.map((v) => v * 0.8));
    const end = start.map((v, i) => v + (target[i] - v) * 0.6);
    const bid = `bronq-${segId}`;
    scene.add(meshFrom(tube([start, end], 0.22, detail.radial, Math.max(4, detail.tubular / 4)), bid, 'via-aerea', 'bronquio', '#d9cfa9'));
  }

  // Vasos (circulación pulmonar y bronquial). Varias piezas pueden compartir ID.
  const pieces = {};
  for (const v of spec.vessels) {
    const g = tube(v.points, v.r, detail.radial, detail.tubular);
    (pieces[v.id] ??= { color: v.color, layer: v.layer, geoms: [] }).geoms.push(g.toNonIndexed());
  }
  for (const [id, p] of Object.entries(pieces)) {
    const positions = [];
    for (const g of p.geoms) positions.push(...g.getAttribute('position').array);
    scene.add(meshFrom(buildGeometry(positions), id, p.layer, 'vaso', p.color));
  }

  // Diafragma: dos cúpulas (la derecha más alta)
  const d = spec.diaphragm;
  const dg = new THREE.PlaneGeometry(d.halfWidth * 2, d.halfDepth * 2, detail.dia, detail.dia);
  dg.rotateX(-Math.PI / 2);
  const dp = dg.getAttribute('position');
  for (let i = 0; i < dp.count; i++) {
    const x = dp.getX(i), z = dp.getZ(i);
    const nx = x / d.halfWidth, nz = z / d.halfDepth;
    const cR = spec.lungs.derecho.center[0], cL = spec.lungs.izquierdo.center[0];
    const domeR = Math.exp(-(((x - cR) / 5.6) ** 2 + (z / 5.8) ** 2));
    const domeL = Math.exp(-(((x - cL) / 5.4) ** 2 + (z / 5.8) ** 2));
    const rim = Math.min(1, nx * nx + nz * nz);
    const base = d.rimY + (1 - rim) * 2.5;
    const y = Math.max(base, d.rimY + (d.rightApexY - d.rimY) * domeR, d.rimY + (d.leftApexY - d.rimY) * domeL);
    dp.setY(i, y);
  }
  dg.computeVertexNormals();
  scene.add(meshFrom(dg, d.id, 'musculos', 'musculo', '#c96b5c'));

  return scene;
}

async function exportGLB(scene, file) {
  const exporter = new GLTFExporter();
  const glb = await exporter.parseAsync(scene, { binary: true });
  const buf = Buffer.from(glb);
  writeFileSync(new URL(file, OUT), buf);
  return buf.length;
}

const report = [];
for (const lod of [0, 1]) {
  const scene = buildScene(lod);
  const all = [];
  scene.traverse((o) => { if (o !== scene && o.name) all.push(o.name); });
  const names = [...new Set(all)].sort();
  const bytes = await exportGLB(scene, `pulmones-esquema-lod${lod}.glb`);
  let meshCount = 0;
  scene.traverse((o) => { if (o.isMesh) meshCount++; });
  report.push({ lod, bytes, meshes: meshCount, ids: names });
  console.log(`LOD${lod}: ${(bytes / 1024).toFixed(0)} KiB, ${meshCount} mallas, ${names.length} IDs`);
}
writeFileSync(new URL('model-manifest.json', OUT), JSON.stringify({
  nota: SCHEMA_NOTE,
  generador: 'scripts/build-schematic-model.mjs',
  licencia: 'Generado para PulmoLab; mismo licenciamiento que el código del proyecto.',
  lods: report.map(({ lod, bytes, meshes }) => ({ lod, archivo: `pulmones-esquema-lod${lod}.glb`, bytes, mallas: meshes })),
  ids: report[1].ids,
}, null, 2));
