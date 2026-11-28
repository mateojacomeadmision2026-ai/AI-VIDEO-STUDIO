// Genera tests/fixtures/test-cajas.glb: GLB SINTÉTICO de prueba (cajas), NO anatómico.
// Sirve solo para probar el visor 3D (carga, selección, capas, nombres y lado).
import { writeFileSync } from 'node:fs';

function box(sx, sy, sz, cx, cy, cz) {
  const p = [], n = [], idx = [];
  const faces = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [0, 0, -1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
  for (const [nn, u, v] of faces) {
    const base = p.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = nn[0] + u[0] * a + v[0] * b, y = nn[1] + u[1] * a + v[1] * b, z = nn[2] + u[2] * a + v[2] * b;
      p.push(cx + (x * sx) / 2, cy + (y * sy) / 2, cz + (z * sz) / 2); n.push(...nn);
    }
    // orientar para que la normal apunte hacia fuera
    const cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const dot = cross[0] * nn[0] + cross[1] * nn[1] + cross[2] * nn[2];
    idx.push(...(dot > 0 ? [base, base + 1, base + 2, base, base + 2, base + 3] : [base, base + 2, base + 1, base, base + 3, base + 2]));
  }
  return { p: new Float32Array(p), n: new Float32Array(n), i: new Uint16Array(idx) };
}
const parts = [
  { name: 'Musculus biceps brachii.l', group: 'Plano superficial', geo: box(1.2, 1.6, 1.2, 0, 0, 0), color: [0.8, 0.25, 0.25, 1] },
  { name: 'Musculus triceps brachii.r', group: 'Plano superficial', geo: box(0.5, 0.5, 0.5, 1.6, 0.6, 0), color: [0.25, 0.4, 0.8, 1] },
  { name: 'Estructura de prueba', group: 'Plano profundo', geo: box(0.4, 0.4, 0.4, -1.6, -0.6, 0), color: [0.3, 0.7, 0.3, 1] },
];
const chunks = []; const bufferViews = []; const accessors = []; let offset = 0;
const pushView = (arr, target) => { const b = Buffer.from(arr.buffer); const pad = (4 - (b.length % 4)) % 4; chunks.push(b, Buffer.alloc(pad)); bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: b.length, target }); offset += b.length + pad; return bufferViews.length - 1; };
const meshes = []; const materials = []; const nodes = []; const groupNodes = {};
parts.forEach((pt, k) => {
  const pv = pushView(pt.geo.p, 34962), nv = pushView(pt.geo.n, 34962), iv = pushView(pt.geo.i, 34963);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pt.geo.p.length; i += 3) for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], pt.geo.p[i + a]); max[a] = Math.max(max[a], pt.geo.p[i + a]); }
  accessors.push({ bufferView: pv, componentType: 5126, count: pt.geo.p.length / 3, type: 'VEC3', min, max });
  accessors.push({ bufferView: nv, componentType: 5126, count: pt.geo.n.length / 3, type: 'VEC3' });
  accessors.push({ bufferView: iv, componentType: 5123, count: pt.geo.i.length, type: 'SCALAR' });
  materials.push({ pbrMetallicRoughness: { baseColorFactor: pt.color, metallicFactor: 0, roughnessFactor: 0.7 } });
  meshes.push({ name: pt.name, primitives: [{ attributes: { POSITION: k * 3, NORMAL: k * 3 + 1 }, indices: k * 3 + 2, material: k }] });
  nodes.push({ name: pt.name, mesh: k });
  (groupNodes[pt.group] ??= []).push(nodes.length - 1);
});
const roots = [];
for (const [g, children] of Object.entries(groupNodes)) { nodes.push({ name: g, children }); roots.push(nodes.length - 1); }
const bin = Buffer.concat(chunks);
const json = { asset: { version: '2.0', generator: 'MyoLab test fixture (sintético, no anatómico)' }, scene: 0, scenes: [{ nodes: roots }], nodes, meshes, materials, accessors, bufferViews, buffers: [{ byteLength: bin.length }] };
let jb = Buffer.from(JSON.stringify(json)); jb = Buffer.concat([jb, Buffer.alloc((4 - (jb.length % 4)) % 4, 0x20)]);
const total = 12 + 8 + jb.length + 8 + bin.length;
const header = Buffer.alloc(12); header.writeUInt32LE(0x46546c67, 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(total, 8);
const jh = Buffer.alloc(8); jh.writeUInt32LE(jb.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
const bh = Buffer.alloc(8); bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004e4942, 4);
writeFileSync(new URL('../tests/fixtures/test-cajas.glb', import.meta.url), Buffer.concat([header, jh, jb, bh, bin]));
console.log('GLB de prueba escrito', total, 'bytes');
