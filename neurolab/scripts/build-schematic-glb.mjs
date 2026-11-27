// Genera el modelo 3D ESQUEMÁTICO de NeuroLab en GLB (glTF 2.0 binario), con dos niveles de detalle.
// Las formas son primitivas geométricas simplificadas (elipsoides, tubos) diseñadas por el proyecto:
// NO son mallas anatómicas reales. Ejes: +X izquierda del paciente, +Y superior, +Z anterior.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models');
mkdirSync(OUT, { recursive: true });

const COLORS = {
  frontal: [0.62, 0.56, 0.93], parietal: [0.48, 0.74, 0.93], temporal: [0.95, 0.74, 0.5], occipital: [0.55, 0.82, 0.55],
  white: [0.95, 0.92, 0.86], nucleus: [0.42, 0.62, 0.9], nucleus2: [0.9, 0.55, 0.42], nucleus3: [0.5, 0.78, 0.58],
  ventricle: [0.3, 0.72, 0.9], brainstem: [0.85, 0.68, 0.46], cerebellum: [0.72, 0.55, 0.85], cord: [0.92, 0.88, 0.78],
};

function ellipsoid(c, r, seg) {
  const g = new THREE.SphereGeometry(1, seg, Math.max(8, Math.round(seg * 0.66)));
  g.scale(r[0], r[1], r[2]);
  g.translate(c[0], c[1], c[2]);
  return g;
}
function tube(points, radius, seg) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, seg, radius, Math.max(6, Math.round(seg / 4)), false);
}
function cylinder(top, bottom, rTop, rBot, seg) {
  const h = top[1] - bottom[1];
  const g = new THREE.CylinderGeometry(rTop, rBot, h, Math.max(8, seg / 2), 1);
  g.translate((top[0] + bottom[0]) / 2, (top[1] + bottom[1]) / 2, (top[2] + bottom[2]) / 2);
  return g;
}

/** Hemisferio: elipsoide con cara medial aplanada, dividido en lóbulos por planos aproximados. */
function hemisphereLobes(sideSign, seg) {
  const cx = 2.0 * sideSign;
  const g = new THREE.SphereGeometry(1, seg * 2, seg);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    x *= 3.4; y *= 4.4; z *= 7.8;
    if (x * sideSign < 0) x *= 0.45; // cara medial aplanada
    if (y < 0) y *= 0.8; // base aplanada
    pos.setXYZ(i, x + cx, y + 0.8, z);
  }
  g.computeVertexNormals();
  const ng = g.toNonIndexed();
  const p = ng.attributes.position;
  const n = ng.attributes.normal;
  const buckets = { frontal: [], parietal: [], temporal: [], occipital: [] };
  for (let t = 0; t < p.count; t += 3) {
    const y = (p.getY(t) + p.getY(t + 1) + p.getY(t + 2)) / 3;
    const z = (p.getZ(t) + p.getZ(t + 1) + p.getZ(t + 2)) / 3;
    let lobe;
    if (z < -5.0) lobe = 'occipital';
    else if (y < -0.4 + 0.06 * z && z < 3.4 && z > -5.0) lobe = 'temporal';
    else if (z > 0.9 - 0.28 * (y - 0.8)) lobe = 'frontal';
    else lobe = 'parietal';
    for (let k = 0; k < 3; k++) buckets[lobe].push(p.getX(t + k), p.getY(t + k), p.getZ(t + k), n.getX(t + k), n.getY(t + k), n.getZ(t + k));
  }
  const out = {};
  for (const [lobe, arr] of Object.entries(buckets)) {
    const geo = new THREE.BufferGeometry();
    const pa = new Float32Array(arr.length / 2);
    const na = new Float32Array(arr.length / 2);
    for (let i = 0, j = 0; i < arr.length; i += 6, j += 3) {
      pa[j] = arr[i]; pa[j + 1] = arr[i + 1]; pa[j + 2] = arr[i + 2];
      na[j] = arr[i + 3]; na[j + 1] = arr[i + 4]; na[j + 2] = arr[i + 5];
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pa, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(na, 3));
    out[lobe] = geo;
  }
  return out;
}

function buildParts(seg) {
  const parts = [];
  const add = (name, label, ficha, layer, color, geo) => parts.push({ name, label, ficha, layer, color, geo });
  for (const [sign, side, sideEs] of [[1, 'izq', 'izquierdo'], [-1, 'der', 'derecho']]) {
    const lobes = hemisphereLobes(sign, seg);
    add(`frontal-${side}`, `Lóbulo frontal ${sideEs}`, 'snc.lobulo-frontal', 'corteza', COLORS.frontal, lobes.frontal);
    add(`parietal-${side}`, `Lóbulo parietal ${sideEs}`, 'snc.lobulo-parietal', 'corteza', COLORS.parietal, lobes.parietal);
    add(`temporal-${side}`, `Lóbulo temporal ${sideEs}`, 'snc.lobulo-temporal', 'corteza', COLORS.temporal, lobes.temporal);
    add(`occipital-${side}`, `Lóbulo occipital ${sideEs}`, 'snc.lobulo-occipital', 'corteza', COLORS.occipital, lobes.occipital);
    const s = sign;
    add(`talamo-${side}`, `Tálamo ${sideEs}`, 'snc.talamo', 'nucleos', COLORS.nucleus, ellipsoid([0.85 * s, -0.2, -0.6], [0.75, 0.7, 1.35], seg));
    add(`caudado-${side}`, `Núcleo caudado ${sideEs}`, 'snc.caudado', 'nucleos', COLORS.nucleus2, tube([[1.45 * s, 0.4, 2.6], [1.6 * s, 1.3, 1.0], [1.7 * s, 1.4, -1.2], [1.9 * s, 0.6, -3.0], [2.3 * s, -0.9, -2.6], [2.5 * s, -1.6, -1.2]], 0.42, seg));
    add(`putamen-${side}`, `Putamen ${sideEs}`, 'snc.putamen', 'nucleos', COLORS.nucleus, ellipsoid([2.55 * s, -0.4, 0.5], [0.5, 1.0, 1.7], seg));
    add(`palido-${side}`, `Globo pálido ${sideEs}`, 'snc.globo-palido', 'nucleos', COLORS.nucleus3, ellipsoid([1.95 * s, -0.5, 0.3], [0.32, 0.75, 1.0], seg));
    add(`hipocampo-${side}`, `Hipocampo ${sideEs}`, 'snc.hipocampo', 'nucleos', COLORS.nucleus3, tube([[2.7 * s, -2.6, 1.8], [2.6 * s, -2.3, 0.2], [2.3 * s, -1.6, -1.6], [1.7 * s, -0.6, -2.6]], 0.36, seg));
    add(`amigdala-${side}`, `Amígdala ${sideEs}`, 'snc.amigdala', 'nucleos', COLORS.nucleus2, ellipsoid([2.6 * s, -2.6, 2.5], [0.5, 0.45, 0.55], seg));
    add(`ventriculo-lat-${side}`, `Ventrículo lateral ${sideEs}`, 'pro.ventriculos-laterales', 'ventriculos', COLORS.ventricle, tube([[0.9 * s, 0.6, 2.8], [1.05 * s, 1.5, 1.0], [1.15 * s, 1.6, -1.4], [1.4 * s, 0.9, -3.2], [1.9 * s, -0.4, -3.4], [2.3 * s, -1.5, -1.8], [2.4 * s, -2.0, 0.4]], 0.3, seg));
  }
  add('cuerpo-calloso', 'Cuerpo calloso', 'snc.cuerpo-calloso', 'blanca', COLORS.white, tube([[0, 0.9, 3.4], [0, 2.0, 2.0], [0, 2.3, 0], [0, 2.1, -2.2], [0, 1.2, -3.6]], 0.38, seg));
  add('hipotalamo', 'Hipotálamo', 'snc.hipotalamo', 'nucleos', COLORS.nucleus3, ellipsoid([0, -1.35, 0.6], [0.6, 0.4, 0.7], seg));
  add('ventriculo-iii', 'Tercer ventrículo', 'pro.ventriculo-iii', 'ventriculos', COLORS.ventricle, ellipsoid([0, -0.3, -0.2], [0.12, 0.8, 1.2], seg));
  add('mesencefalo', 'Mesencéfalo', 'snc.mesencefalo', 'tronco', COLORS.brainstem, cylinder([0, -1.4, -0.9], [0, -2.8, -1.0], 1.0, 0.95, seg));
  add('protuberancia', 'Protuberancia', 'snc.protuberancia', 'tronco', COLORS.brainstem, ellipsoid([0, -3.6, -0.6], [1.25, 0.95, 1.15], seg));
  add('bulbo', 'Bulbo raquídeo', 'snc.bulbo', 'tronco', COLORS.brainstem, cylinder([0, -4.5, -1.0], [0, -6.4, -1.3], 0.75, 0.5, seg));
  add('ventriculo-iv', 'Cuarto ventrículo', 'pro.ventriculo-iv', 'ventriculos', COLORS.ventricle, ellipsoid([0, -4.0, -2.0], [0.45, 0.55, 0.25], seg));
  add('cerebelo', 'Cerebelo', 'snc.cerebelo', 'cerebelo', COLORS.cerebellum, mergeGeometries([ellipsoid([1.8, -4.3, -4.0], [2.0, 1.35, 1.7], seg), ellipsoid([-1.8, -4.3, -4.0], [2.0, 1.35, 1.7], seg), ellipsoid([0, -4.1, -4.1], [0.7, 1.25, 1.5], seg)].map((g) => g.toNonIndexed())));
  add('medula', 'Médula espinal (cervical)', 'snc.medula-espinal', 'medula', COLORS.cord, cylinder([0, -6.4, -1.3], [0, -10, -1.6], 0.5, 0.45, seg));
  return parts;
}

function writeGlb(parts, file) {
  const json = { asset: { version: '2.0', generator: 'NeuroLab schematic builder (procedural, not anatomical)', extras: { license: 'Original NeuroLab schematic', schematic: true } }, scene: 0, scenes: [{ name: 'encefalo-esquema', nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [] };
  const chunks = [];
  let offset = 0;
  const pushView = (typed, target) => {
    const buf = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
    const pad = (4 - (buf.length % 4)) % 4;
    json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: buf.length, target });
    chunks.push(buf, Buffer.alloc(pad));
    offset += buf.length + pad;
    return json.bufferViews.length - 1;
  };
  for (const part of parts) {
    let g = part.geo.index ? part.geo : part.geo; // admite indexadas y no indexadas
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = new Float32Array(g.attributes.position.array);
    const nor = new Float32Array(g.attributes.normal.array);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], pos[i + k]); max[k] = Math.max(max[k], pos[i + k]); }
    const count = pos.length / 3;
    const pv = pushView(pos, 34962);
    json.accessors.push({ bufferView: pv, componentType: 5126, count, type: 'VEC3', min, max });
    const pa = json.accessors.length - 1;
    const nv = pushView(nor, 34962);
    json.accessors.push({ bufferView: nv, componentType: 5126, count, type: 'VEC3' });
    const na = json.accessors.length - 1;
    const prim = { attributes: { POSITION: pa, NORMAL: na }, material: json.materials.length };
    if (g.index) {
      const idx = count < 65536 ? new Uint16Array(g.index.array) : new Uint32Array(g.index.array);
      const iv = pushView(idx, 34963);
      json.accessors.push({ bufferView: iv, componentType: count < 65536 ? 5123 : 5125, count: idx.length, type: 'SCALAR' });
      prim.indices = json.accessors.length - 1;
    }
    json.materials.push({ name: part.name, pbrMetallicRoughness: { baseColorFactor: [...part.color, 1], metallicFactor: 0, roughnessFactor: 0.65 } });
    json.meshes.push({ name: part.name, primitives: [prim] });
    json.nodes.push({ name: part.name, mesh: json.meshes.length - 1, extras: { ficha: part.ficha, layer: part.layer, label: part.label } });
    json.scenes[0].nodes.push(json.nodes.length - 1);
  }
  const bin = Buffer.concat(chunks);
  json.buffers = [{ byteLength: bin.length }];
  let jsonBuf = Buffer.from(JSON.stringify(json), 'utf8');
  const jpad = (4 - (jsonBuf.length % 4)) % 4;
  jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jpad, 0x20)]);
  const total = 12 + 8 + jsonBuf.length + 8 + bin.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(total, 8);
  const jh = Buffer.alloc(8); jh.writeUInt32LE(jsonBuf.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
  const bh = Buffer.alloc(8); bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004e4942, 4);
  const glb = Buffer.concat([header, jh, jsonBuf, bh, bin]);
  writeFileSync(join(OUT, file), glb);
  return { file, bytes: glb.length, sha256: createHash('sha256').update(glb).digest('hex'), meshes: parts.length, vertices: parts.reduce((a, p) => a + p.geo.attributes.position.count, 0) };
}

const lod0 = writeGlb(buildParts(16), 'encefalo-esquema-lod0.glb');
const lod1 = writeGlb(buildParts(32), 'encefalo-esquema-lod1.glb');
const manifest = {
  id: 'encefalo-esquema',
  title: 'Encéfalo — modelo esquemático 3D',
  status: 'esquema',
  anatomicallyAccurate: false,
  description: 'Modelo procedural de primitivas geométricas generado por scripts/build-schematic-glb.mjs. Sirve para orientación espacial; no deriva de mallas anatómicas ni de neuroimagen.',
  license: 'Original del proyecto NeuroLab',
  attribution: 'NeuroLab',
  axes: '+X izquierda del paciente, +Y superior, +Z anterior',
  lods: [lod0, lod1],
  pendingRealMeshes: [
    { source: 'Z-Anatomy (CC BY-SA 4.0, derivado de BodyParts3D CC BY-SA 2.1 JP)', status: 'pendiente: descarga bloqueada en el entorno de construcción y Blender no disponible' },
  ],
};
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify(manifest.lods, null, 1));
