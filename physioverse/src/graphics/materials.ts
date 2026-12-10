import {
  CanvasTexture,
  Color,
  DoubleSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  type Material,
  type Texture,
} from 'three';
import type { QualityLevel } from '@/stores/settingsStore';

/**
 * Materiales anatómicos PBR. Las texturas se generan proceduralmente en un <canvas>
 * (sin descargas): mapa normal de fibras para músculo y tendón, relieve de superficie ósea.
 * En el perfil "Eficiente" se usa MeshStandardMaterial (más barato que el físico).
 */
export type TissueKind = 'bone' | 'muscle' | 'tendon' | 'ligament' | 'cartilage' | 'nerve' | 'artery' | 'vein' | 'skin' | 'fascia' | 'organ';

export const TISSUE_COLORS: Record<TissueKind, string> = {
  bone: '#e6d9bd',
  muscle: '#b23a33',
  tendon: '#e9e3d4',
  ligament: '#dfe3e2',
  cartilage: '#bfd9e8',
  nerve: '#f0c64a',
  artery: '#c9302b',
  vein: '#3b62c9',
  skin: '#d8a588',
  fascia: '#e8e1ef',
  organ: '#c97a83',
};

/* --------------------------------- ruido y texturas ------------------------------------- */

function hash(x: number, y: number, seed: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function valueNoise(x: number, y: number, seed: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number, seed: number, oct = 4) {
  let s = 0, amp = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += amp * valueNoise(x * f, y * f, seed + i); f *= 2; amp *= 0.5; }
  return s;
}

function canvas(size: number): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  try {
    return c.getContext('2d');
  } catch {
    return null;
  }
}

/** Convierte un campo de alturas en un mapa normal (tangente). */
function heightToNormal(h: Float32Array, size: number, strength: number): CanvasTexture | null {
  const ctx = canvas(size);
  if (!ctx) return null;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const l = h[y * size + ((x - 1 + size) % size)]!;
      const r = h[y * size + ((x + 1) % size)]!;
      const u = h[((y - 1 + size) % size) * size + x]!;
      const d = h[((y + 1) % size) * size + x]!;
      let nx = (l - r) * strength, ny = (u - d) * strength;
      const nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len; ny /= len;
      const i = (y * size + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz / len * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new CanvasTexture(ctx.canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

const texCache = new Map<string, Texture | null>();

/** Fibras orientadas a lo largo (eje U del barrido → bandas que varían en V). */
function fiberNormal(size: number, density: number, seed: number, strength: number) {
  const key = `fiber-${size}-${density}-${seed}`;
  if (texCache.has(key)) return texCache.get(key)!;
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = y / size;
      const wobble = fbm(x / size * 3, v * 6, seed, 3) * 0.08;
      const band = Math.sin((v + wobble) * Math.PI * 2 * density);
      const fine = fbm(x / size * 2, v * density * 2.5, seed + 5, 2);
      h[y * size + x] = band * 0.6 + fine * 0.5;
    }
  }
  const t = heightToNormal(h, size, strength);
  texCache.set(key, t);
  return t;
}

function boneNormal(size: number) {
  const key = `bone-${size}`;
  if (texCache.has(key)) return texCache.get(key)!;
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const n = fbm(x / size * 8, y / size * 8, 3, 5);
    const pores = Math.pow(fbm(x / size * 40, y / size * 40, 9, 2), 6) * 1.5;
    h[y * size + x] = n - pores;
  }
  const t = heightToNormal(h, size, 2.2);
  texCache.set(key, t);
  return t;
}

function skinNormal(size: number) {
  const key = `skin-${size}`;
  if (texCache.has(key)) return texCache.get(key)!;
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = fbm(x / size * 24, y / size * 24, 21, 3);
  const t = heightToNormal(h, size, 1.2);
  texCache.set(key, t);
  return t;
}

/* -------------------------------------- materiales -------------------------------------- */

export interface MaterialOptions {
  quality: QualityLevel;
  vertexColors?: boolean;
  color?: string;
}

export function createTissueMaterial(kind: TissueKind, opts: MaterialOptions): Material {
  const efficient = opts.quality === 'eficiente';
  const texSize = opts.quality === 'ultra' ? 512 : 256;
  const color = new Color(opts.color ?? TISSUE_COLORS[kind]);
  const common = { color, vertexColors: !!opts.vertexColors, transparent: false, side: DoubleSide };
  if (efficient) {
    const m = new MeshStandardMaterial({ ...common, roughness: kind === 'bone' ? 0.6 : 0.5, metalness: 0 });
    if (kind === 'muscle') m.normalMap = fiberNormal(128, 18, 1, 3);
    return m;
  }
  const m = new MeshPhysicalMaterial({ ...common, metalness: 0 });
  switch (kind) {
    case 'bone':
      m.roughness = 0.58; m.clearcoat = 0.12; m.clearcoatRoughness = 0.6;
      m.normalMap = boneNormal(texSize); m.normalScale.set(0.45, 0.45);
      m.sheen = 0.25; m.sheenColor = new Color('#fff4dc'); m.sheenRoughness = 0.8;
      break;
    case 'muscle':
      m.roughness = 0.46; m.clearcoat = 0.38; m.clearcoatRoughness = 0.32;
      m.sheen = 0.45; m.sheenColor = new Color('#ff9c8c'); m.sheenRoughness = 0.5;
      m.normalMap = fiberNormal(texSize, 26, 1, 3); m.normalScale.set(0.5, 0.5);
      break;
    case 'tendon':
    case 'ligament':
      m.roughness = 0.32; m.clearcoat = 0.6; m.clearcoatRoughness = 0.25;
      m.sheen = 0.8; m.sheenColor = new Color('#ffffff'); m.sheenRoughness = 0.35;
      m.normalMap = fiberNormal(texSize, 40, 7, 3); m.normalScale.set(0.6, 0.6);
      break;
    case 'cartilage':
      m.roughness = 0.16; m.clearcoat = 1; m.clearcoatRoughness = 0.08; m.transparent = true; m.opacity = 0.9;
      m.sheen = 0.5; m.sheenColor = new Color('#e6f6ff');
      break;
    case 'nerve':
      m.roughness = 0.42; m.sheen = 0.6; m.sheenColor = new Color('#fff1b0'); m.clearcoat = 0.3;
      m.normalMap = fiberNormal(128, 10, 13, 2); m.normalScale.set(0.4, 0.4);
      break;
    case 'artery':
    case 'vein':
      m.roughness = 0.3; m.clearcoat = 0.7; m.clearcoatRoughness = 0.2;
      break;
    case 'skin':
      m.roughness = 0.62; m.sheen = 0.55; m.sheenColor = new Color('#ffd2bd'); m.sheenRoughness = 0.6;
      m.normalMap = skinNormal(texSize); m.normalScale.set(0.25, 0.25);
      m.transparent = true;
      break;
    case 'fascia':
      m.roughness = 0.35; m.transparent = true; m.opacity = 0.55; m.sheen = 0.7; m.sheenColor = new Color('#ffffff');
      m.normalMap = fiberNormal(128, 30, 17, 2);
      break;
    case 'organ':
      m.roughness = 0.35; m.clearcoat = 0.5;
      break;
  }
  if (m.normalMap) m.normalMap.colorSpace = '';
  return m;
}

export function setMaterialColorSpace(t: Texture | null) {
  if (t) t.colorSpace = SRGBColorSpace;
}
