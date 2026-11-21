// Procedural 3D anatomy (point-cloud "holographic" style) rendered with three.js.
import * as THREE from '../node_modules/three/build/three.module.js';

// ---------- deterministic RNG + value noise ----------
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  let r = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++) {
    const wgt = (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
    r += wgt * hash3(xi + dx, yi + dy, zi + dz);
  }
  return r;
}
function ridged(x, y, z) {
  const n1 = 1 - Math.abs(2 * vnoise(x, y, z) - 1);
  const n2 = 1 - Math.abs(2 * vnoise(x * 2.1 + 7, y * 2.1 + 3, z * 2.1 + 1) - 1);
  return Math.pow(n1, 3) * 0.7 + Math.pow(n2, 3) * 0.3;
}

// ---------- shared point shader ----------
const NH = 6;
const vert = `
attribute vec3 aMorph; attribute vec3 aScatter; attribute float aBase; attribute float aSize; attribute float aRand;

uniform float uMorph, uScatter, uTime, uSize, uAlpha, uCamDist, uTintMix, uPulse;
uniform vec3 uTint;
uniform vec4 uHl[${NH}]; uniform vec4 uHlCol[${NH}];
varying vec4 vCol;
void main(){
  vec3 p = mix(position, aMorph, uMorph);
  vec3 sc = aScatter;
  p = mix(p, sc, uScatter);
  float h = 0.0; vec3 hc = vec3(0.0);
  for (int i = 0; i < ${NH}; i++) {
    float d = distance(position, uHl[i].xyz);
    float f = uHlCol[i].w * (1.0 - smoothstep(uHl[i].w * 0.35, uHl[i].w, d));
    h += f; hc += uHlCol[i].rgb * f;
  }
  h *= (1.0 - uMorph);
  vec3 base = mix(color, uTint * (0.35 + 0.65 * length(color) / 1.4), uTintMix);
  vec3 c = base * aBase * (1.0 + uPulse) + hc * 1.4;
  float a = aBase * uAlpha + min(h, 1.6) * uAlpha;
  a *= 0.78 + 0.22 * sin(uTime * 2.3 + aRand * 60.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float depth = clamp((-mv.z - (uCamDist - 0.9)) / 1.8, 0.0, 1.0);
  c *= mix(1.2, 0.18, depth);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * aSize * (1.0 + min(h, 1.0) * 0.9) / (-mv.z);
  vCol = vec4(c, a);
}`;
const frag = `
varying vec4 vCol;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float f = smoothstep(0.5, 0.0, d);
  f = f * f;
  gl_FragColor = vec4(vCol.rgb * f * vCol.a, 1.0);
}`;

function makeMaterial() {
  const hl = [], hlc = [];
  for (let i = 0; i < NH; i++) { hl.push(new THREE.Vector4(0, 0, 0, 0.001)); hlc.push(new THREE.Vector4(0, 0, 0, 0)); }
  return new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, depthTest: false,
    blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: {
      uMorph: { value: 0 }, uScatter: { value: 0 }, uTime: { value: 0 }, uSize: { value: 26 }, uAlpha: { value: 1 },
      uCamDist: { value: 5 }, uTint: { value: new THREE.Color(1, 1, 1) }, uTintMix: { value: 0 }, uPulse: { value: 0 },
      uHl: { value: hl }, uHlCol: { value: hlc },
    },
  });
}

function buildPointsGeometry(pts) {
  const n = pts.length;
  const pos = new Float32Array(n * 3), mor = new Float32Array(n * 3), sca = new Float32Array(n * 3);
  const col = new Float32Array(n * 3), base = new Float32Array(n), size = new Float32Array(n), rnd = new Float32Array(n);
  pts.forEach((p, i) => {
    pos.set(p.p, i * 3); mor.set(p.m || p.p, i * 3); sca.set(p.s || p.p, i * 3); col.set(p.c, i * 3);
    base[i] = p.b; size[i] = p.z; rnd[i] = p.r;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aMorph', new THREE.BufferAttribute(mor, 3));
  g.setAttribute('aScatter', new THREE.BufferAttribute(sca, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aBase', new THREE.BufferAttribute(base, 1));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);
  return g;
}

function randDir(rng) {
  const u = rng() * 2 - 1, th = rng() * Math.PI * 2, s = Math.sqrt(1 - u * u);
  return [s * Math.cos(th), u, s * Math.sin(th)];
}

// ---------- brain ----------
// Coordinates: x = left/right, y = up, z = front (+z = anterior).
export const REGIONS = {
  vta: { c: [0, -0.24, -0.1], r: 0.07, bil: false, label: 'Área tegmental ventral' },
  nacc: { c: [0.1, -0.12, 0.32], r: 0.065, bil: true, label: 'Núcleo accumbens' },
  pfc: { c: [0.0, 0.12, 0.86], r: 0.32, bil: false, label: 'Corteza prefrontal' },
  mpfc: { c: [0.0, 0.26, 0.72], r: 0.26, bil: false, label: 'Corteza prefrontal medial' },
  acc: { c: [0.04, 0.24, 0.34], r: 0.12, bil: true, label: 'Corteza cingulada anterior' },
  insula: { c: [0.36, -0.02, 0.16], r: 0.11, bil: true, label: 'Ínsula' },
  amyg: { c: [0.27, -0.28, 0.2], r: 0.07, bil: true, label: 'Amígdala' },
  hippo: { c: [0.3, -0.24, -0.08], r: 0.1, bil: true, label: 'Hipocampo' },
  hypo: { c: [0, -0.2, 0.16], r: 0.06, bil: false, label: 'Hipotálamo' },
  tpj: { c: [0.62, 0.12, -0.36], r: 0.24, bil: true, label: 'Unión temporoparietal' },
  striatum: { c: [0.16, -0.02, 0.22], r: 0.11, bil: true, label: 'Estriado' },
};

function brainPoints(rng) {
  const pts = [];
  const cool = (y, z) => {
    const t = Math.min(1, Math.max(0, (y + 0.6) / 1.2));
    return [0.25 + 0.35 * (1 - t), 0.55 + 0.25 * t, 1.0];
  };
  const pushSurface = (p, d, kind) => {
    // gyri: contour lines of a smooth noise field read as winding sulci
    let bright, k = 0;
    if (kind === 'cx') {
      const n = vnoise(p[0] * 3.2 + 11, p[1] * 3.2, p[2] * 3.2) * 0.65 + vnoise(p[0] * 6.4, p[1] * 6.4 + 5, p[2] * 6.4) * 0.35;
      const f = Math.abs(Math.sin(n * Math.PI * 9.0));
      if (f < 0.28 && rng() < 0.93) return;     // sulcus: mostly empty dark groove
      bright = f < 0.28 ? 0.1 : 0.22 + 1.25 * Math.pow((f - 0.28) / 0.72, 1.4);
      k = f < 0.28 ? -0.035 : 0.012 * f;
    } else if (kind === 'cb') {
      const f = 0.5 + 0.5 * Math.sin(p[1] * 95 + p[2] * 12 + vnoise(p[0] * 4, p[1] * 4, p[2] * 4) * 6);
      bright = 0.3 + 0.8 * f; k = -0.015 * (1 - f);
    } else { bright = 0.32; }
    const q = [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
    let c = kind === 'cb' ? [0.45, 0.55, 1.0] : kind === 'bs' ? [0.4, 0.7, 1.0] : cool(q[1], q[2]);
    pts.push({ p: q, c: c.map((v) => v * bright), b: 1, z: 0.8 + rng() * 0.6, r: rng(), kind });
  };
  const insideCerebrum = (p) => {
    for (const s of [-1, 1]) {
      const cx = s * 0.25;
      const dx = (p[0] - cx) / (s * (p[0] - cx) < 0 ? 0.42 * 0.55 : 0.42);
      const dy = (p[1] - 0.06) / (p[1] < 0.06 ? 0.52 * 0.62 : 0.52);
      const dz = p[2] / 0.9;
      if (dx * dx + dy * dy + dz * dz < 0.97) return true;
    }
    return false;
  };
  // cerebrum hemispheres
  for (const s of [-1, 1]) {
    for (let i = 0; i < 52000; i++) {
      const d = randDir(rng);
      const lateral = s * d[0] >= 0;
      const rx = lateral ? 0.42 : 0.42 * 0.55;
      const ry = d[1] >= 0 ? 0.58 : 0.40;
      let p = [s * 0.25 + d[0] * rx, 0.06 + d[1] * ry, d[2] * 0.82];
      // frontal taper + occipital round
      const taper = 1 - 0.12 * Math.max(0, p[2]) / 0.9;
      p[0] = s * 0.25 * taper + (p[0] - s * 0.25) * taper;
      pushSurface(p, d, 'cx');
    }
    // temporal lobe
    for (let i = 0; i < 11000; i++) {
      const d = randDir(rng);
      const p = [s * 0.43 + d[0] * 0.2, -0.2 + d[1] * 0.17, 0.12 + d[2] * 0.44];
      if (insideCerebrum(p)) continue;
      pushSurface(p, d, 'cx');
    }
  }
  // cerebellum
  for (let i = 0; i < 9000; i++) {
    const d = randDir(rng);
    const p = [d[0] * 0.46, -0.36 + d[1] * 0.19, -0.6 + d[2] * 0.28];
    if (insideCerebrum(p)) continue;
    pushSurface(p, d, 'cb');
  }
  // brainstem
  for (let i = 0; i < 3200; i++) {
    const t = rng(); const a = rng() * Math.PI * 2;
    const rad = 0.085 - 0.025 * t;
    const c = [0, -0.16 - 0.66 * t, -0.2 - 0.18 * t];
    pushSurface([c[0] + Math.cos(a) * rad, c[1], c[2] + Math.sin(a) * rad], [Math.cos(a), 0, Math.sin(a)], 'bs');
  }
  // deep structures (invisible until highlighted)
  for (const [key, R] of Object.entries(REGIONS)) {
    if (['pfc', 'mpfc', 'tpj'].includes(key)) continue;
    const sides = R.bil ? [-1, 1] : [1];
    for (const s of sides) {
      for (let i = 0; i < 380; i++) {
        const d = randDir(rng); const rr = Math.cbrt(rng()) * R.r * 0.8;
        const p = [R.c[0] * s + d[0] * rr, R.c[1] + d[1] * rr * (key === 'hippo' ? 0.6 : 1), R.c[2] + d[2] * rr * (key === 'hippo' ? 1.8 : 1)];
        pts.push({ p, c: [0.5, 0.5, 0.5], b: 0, z: 1.3, r: rng(), kind: 'deep' });
      }
    }
  }
  return pts;
}

function coupleTargets(n, rng) {
  // Couple embracing (foreheads touching), drawn as filled shapes and sampled.
  const W = 400, H = 720;
  const cv = new OffscreenCanvas(W, H);
  const g = cv.getContext('2d');
  g.fillStyle = '#fff';
  const ell = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };
  // person A (left, taller) - head tilted toward B
  ell(158, 220, 54, 68, -0.35);
  ell(130, 168, 50, 38, -0.5);           // hair
  g.beginPath(); g.moveTo(132, 270); g.lineTo(190, 280); g.lineTo(196, 350); g.lineTo(120, 350); g.fill(); // neck
  g.beginPath(); g.moveTo(10, 720); g.bezierCurveTo(10, 520, 30, 390, 125, 345); g.lineTo(215, 352);
  g.bezierCurveTo(232, 440, 222, 580, 214, 720); g.fill();
  // person B (right) - foreheads touching
  ell(252, 252, 49, 62, 0.4);
  ell(282, 238, 56, 72, 0.45);           // hair
  g.beginPath(); g.moveTo(230, 300); g.lineTo(262, 312); g.lineTo(258, 372); g.lineTo(226, 372); g.fill(); // neck
  g.beginPath(); g.moveTo(205, 372); g.bezierCurveTo(300, 350, 370, 420, 392, 720); g.lineTo(196, 720); g.fill();
  ell(318, 330, 46, 90, 0.2);            // hair falling on back
  // A's arm wrapping B's back
  g.beginPath(); g.moveTo(170, 420); g.bezierCurveTo(250, 395, 320, 410, 360, 470); g.lineTo(366, 505);
  g.bezierCurveTo(315, 465, 245, 462, 175, 476); g.fill();
  // B's hand on A's shoulder
  g.beginPath(); g.moveTo(222, 430); g.bezierCurveTo(175, 385, 120, 352, 82, 368); g.lineTo(90, 392);
  g.bezierCurveTo(130, 384, 172, 412, 214, 462); g.fill();
  const data = g.getImageData(0, 0, W, H).data;
  const edge = (x, y) => {
    const at = (xx, yy) => (xx < 0 || yy < 0 || xx >= W || yy >= H) ? 0 : data[(yy * W + xx) * 4];
    return at(x, y) > 128 && (at(x - 3, y) < 128 || at(x + 3, y) < 128 || at(x, y - 3) < 128 || at(x, y + 3) < 128);
  };
  const out = [];
  let guard = 0;
  while (out.length < n && guard < n * 60) {
    guard++;
    const x = Math.floor(rng() * W), y = Math.floor(rng() * H);
    if (data[(y * W + x) * 4] < 128) continue;
    const isEdge = edge(x, y);
    if (!isEdge && rng() < 0.86) continue; // emphasise outlines
    out.push([(x - W / 2) / H * 2.0, -(y - H / 2) / H * 2.0, (rng() - 0.5) * 0.12]);
  }
  while (out.length < n) out.push(out[Math.floor(rng() * out.length)]);
  return out;
}

// ---------- heart (stylised anatomical) ----------
function heartPoints(rng) {
  const pts = [];
  const add = (p, bright, col) => pts.push({ p, c: col.map((v) => v * bright), b: 1, z: 0.9 + rng() * 0.6, r: rng() });
  const red = [1.0, 0.28, 0.36], dark = [0.75, 0.18, 0.45], blue = [0.45, 0.45, 1.0];
  const ellipsoid = (n, c, r, rot, col, cut) => {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const d = randDir(rng);
      let p = [d[0] * r[0], d[1] * r[1], d[2] * r[2]];
      if (cut && cut(p)) continue;
      // taper toward apex (negative y)
      const tp = p[1] < 0 ? 1 + p[1] / r[1] * 0.55 : 1;
      p[0] *= tp; p[2] *= tp;
      const q = [p[0] * cr - p[1] * sr + c[0], p[0] * sr + p[1] * cr + c[1], p[2] + c[2]];
      const fib = 0.55 + 0.45 * Math.abs(Math.sin((p[0] + p[1]) * 26));
      add(q, fib, col);
    }
  };
  ellipsoid(9000, [0.08, -0.12, -0.02], [0.36, 0.55, 0.36], 0.55, red);        // left ventricle
  ellipsoid(7000, [-0.14, -0.06, 0.12], [0.3, 0.46, 0.28], 0.4, dark);         // right ventricle
  ellipsoid(3000, [0.24, 0.34, -0.12], [0.2, 0.17, 0.2], 0, dark);              // left atrium
  ellipsoid(3000, [-0.3, 0.3, 0.02], [0.2, 0.2, 0.2], 0, blue);                // right atrium
  const tube = (n, curve, rad, col) => {
    for (let i = 0; i < n; i++) {
      const t = rng(); const p = curve.getPoint(t); const tan = curve.getTangent(t);
      const nrm = new THREE.Vector3(0, 0, 1).cross(tan).normalize(); if (nrm.length() < 0.1) nrm.set(1, 0, 0);
      const bin = tan.clone().cross(nrm).normalize(); const a = rng() * Math.PI * 2;
      const r = rad * (1 - 0.15 * t);
      add([p.x + (nrm.x * Math.cos(a) + bin.x * Math.sin(a)) * r, p.y + (nrm.y * Math.cos(a) + bin.y * Math.sin(a)) * r, p.z + (nrm.z * Math.cos(a) + bin.z * Math.sin(a)) * r], 0.7 + 0.3 * rng(), col);
    }
  };
  tube(4200, new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, 0.25, 0), new THREE.Vector3(0.0, 0.62, 0.02), new THREE.Vector3(0.18, 0.86, -0.06), new THREE.Vector3(0.42, 0.78, -0.12), new THREE.Vector3(0.5, 0.45, -0.18), new THREE.Vector3(0.5, 0.0, -0.22)]), 0.1, red); // aorta
  tube(2600, new THREE.CatmullRomCurve3([new THREE.Vector3(-0.12, 0.25, 0.14), new THREE.Vector3(-0.08, 0.55, 0.12), new THREE.Vector3(0.06, 0.7, 0.18), new THREE.Vector3(0.26, 0.66, 0.24)]), 0.085, blue); // pulmonary trunk
  tube(1800, new THREE.CatmullRomCurve3([new THREE.Vector3(-0.32, 0.4, 0.0), new THREE.Vector3(-0.34, 0.95, -0.02)]), 0.075, blue); // SVC
  return pts;
}

// ---------- network (attachment) ----------
function networkPoints(rng) {
  const pts = [];
  for (let i = 0; i < 9000; i++) {
    const d = randDir(rng); const rr = Math.pow(rng(), 0.6) * 1.1;
    pts.push({ p: [d[0] * rr, d[1] * rr * 1.4, d[2] * rr * 0.6], c: [0.6, 0.5, 1.0].map((v) => v * (0.3 + 0.6 * rng())), b: 0.5, z: 0.6 + rng() * 0.6, r: rng() });
  }
  return pts;
}

export class Anatomy {
  constructor(width, height) {
    this.W = width; this.H = height;
    this.canvas = new OffscreenCanvas(width, height);
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0x000000, 0);
    this.camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
    this.scene = new THREE.Scene();
    const rng = mulberry32(7);

    // brain
    const bp = brainPoints(rng);
    const tg = coupleTargets(bp.length, mulberry32(11));
    bp.forEach((p, i) => {
      p.m = tg[i];
      const d = randDir(rng); const rr = 1.6 + rng() * 2.4;
      p.s = [d[0] * rr, d[1] * rr * 1.6, d[2] * rr];
    });
    this.brainMat = makeMaterial();
    this.brain = new THREE.Points(buildPointsGeometry(bp), this.brainMat);
    this.brainPts = bp;
    this.brainGroup = new THREE.Group(); this.brainGroup.add(this.brain);

    // connectome lines
    const surf = bp.filter((p) => p.kind === 'cx');
    const lp = [];
    const lrng = mulberry32(3);
    for (let i = 0; i < 2600; i++) {
      const a = surf[Math.floor(lrng() * surf.length)];
      let best = null;
      for (let k = 0; k < 30; k++) {
        const b = surf[Math.floor(lrng() * surf.length)];
        const dd = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]);
        if (dd > 0.08 && dd < 0.32) { best = b; break; }
      }
      if (best) lp.push(...a.p, ...best.p);
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    this.lineMat = new THREE.LineBasicMaterial({ color: 0x6fb8ff, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false });
    this.lines = new THREE.LineSegments(lg, this.lineMat);
    this.brainGroup.add(this.lines);

    // flows (pathway particles)
    this.flowCurves = {
      meso: new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.24, -0.1), new THREE.Vector3(0.05, -0.2, 0.08), new THREE.Vector3(0.1, -0.12, 0.32)]),
      meso2: new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.24, -0.1), new THREE.Vector3(-0.05, -0.2, 0.08), new THREE.Vector3(-0.1, -0.12, 0.32)]),
      cortex: new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.24, -0.1), new THREE.Vector3(0.02, -0.05, 0.2), new THREE.Vector3(0.02, 0.1, 0.55), new THREE.Vector3(0, 0.15, 0.82)]),
      cortex2: new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.24, -0.1), new THREE.Vector3(-0.03, 0.02, 0.12), new THREE.Vector3(-0.04, 0.26, 0.5), new THREE.Vector3(0, 0.3, 0.72)]),
    };
    this.flowN = 260;
    const fp = new Float32Array(Object.keys(this.flowCurves).length * this.flowN * 3);
    this.flowGeom = new THREE.BufferGeometry(); this.flowGeom.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    this.flowMat = new THREE.PointsMaterial({ color: 0xffc34d, size: 0.045, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, map: this.glowTex(), sizeAttenuation: true });
    this.flowPts = new THREE.Points(this.flowGeom, this.flowMat);
    this.brainGroup.add(this.flowPts);

    // heart
    this.heartMat = makeMaterial();
    this.heart = new THREE.Points(buildPointsGeometry(heartPoints(mulberry32(5))), this.heartMat);
    this.heartGroup = new THREE.Group(); this.heartGroup.add(this.heart);

    // network
    this.netMat = makeMaterial();
    this.net = new THREE.Points(buildPointsGeometry(networkPoints(mulberry32(9))), this.netMat);
  }

  glowTex() {
    const c = new OffscreenCanvas(64, 64); const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); return t;
  }

  setHighlights(mat, list) {
    const hl = mat.uniforms.uHl.value, hc = mat.uniforms.uHlCol.value;
    for (let i = 0; i < NH; i++) { hl[i].set(0, 0, 0, 0.001); hc[i].set(0, 0, 0, 0); }
    let k = 0;
    for (const h of list) {
      const R = REGIONS[h.name];
      const sides = R && R.bil ? [-1, 1] : [1];
      for (const s of sides) {
        if (k >= NH) break;
        const c = R ? R.c : h.c;
        hl[k].set(c[0] * s, c[1], c[2], (h.r || (R ? R.r * 1.6 : 0.2)));
        const col = new THREE.Color(h.color);
        hc[k].set(col.r, col.g, col.b, h.strength ?? 1);
        k++;
      }
    }
  }

  // Render brain. o: {t, rotY, rotX, dist, offX, offY, alpha, morph, scatter, highlights, flows, lineAlpha, tint, tintMix, size}
  renderBrain(o) {
    o = { ...o, dist: (o.dist || 5) * (o.morph ? 1.3 : 1.32), rotX: (o.rotX || 0) * 0.5 };
    const scene = this.scene; scene.clear(); scene.add(this.brainGroup);
    const m = this.brainMat.uniforms;
    m.uTime.value = o.t; m.uMorph.value = o.morph || 0; m.uScatter.value = o.scatter || 0;
    m.uAlpha.value = o.alpha ?? 1; m.uSize.value = (o.size || 17) * (this.H / 1920);
    m.uTintMix.value = o.tintMix || 0; m.uTint.value.set(o.tint || '#ffffff'); m.uPulse.value = o.pulse || 0;
    this.setHighlights(this.brainMat, o.highlights || []);
    this.brainGroup.rotation.set(o.rotX || 0, o.rotY || 0, o.rotZ || 0);
    this.brainGroup.position.set(0, 0, 0);
    this.lineMat.opacity = (o.lineAlpha ?? 0.08) * (1 - (o.morph || 0)) * (1 - (o.scatter || 0));
    // flows
    const arr = this.flowGeom.attributes.position.array; let k = 0;
    const keys = Object.keys(this.flowCurves);
    const active = o.flows || [];
    for (const key of keys) {
      const on = active.includes(key);
      for (let i = 0; i < this.flowN; i++) {
        if (!on) { arr[k++] = 0; arr[k++] = 0; arr[k++] = -99; continue; }
        const u = ((i / this.flowN) + o.t * 0.22 + (key.length * 0.13)) % 1;
        const pk = (u * 5) % 1;
        if (pk > 0.32) { arr[k++] = 0; arr[k++] = 0; arr[k++] = -99; continue; }
        const p = this.flowCurves[key].getPoint(u);
        const jx = (hash3(i, 1, key.length) - 0.5) * 0.03, jy = (hash3(i, 2, key.length) - 0.5) * 0.03, jz = (hash3(i, 3, key.length) - 0.5) * 0.03;
        arr[k++] = p.x + jx; arr[k++] = p.y + jy; arr[k++] = p.z + jz;
      }
    }
    this.flowGeom.attributes.position.needsUpdate = true;
    this.flowMat.opacity = o.flowAlpha ?? 1;
    this.flowMat.color.set(o.flowColor || '#ffc34d');
    this.setCam(o);
    m.uCamDist.value = this.camera.position.length();
    this.renderer.render(scene, this.camera);
    return this.canvas;
  }

  renderHeart(o) {
    const scene = this.scene; scene.clear(); scene.add(this.heartGroup);
    const m = this.heartMat.uniforms;
    m.uTime.value = o.t; m.uAlpha.value = o.alpha ?? 1; m.uSize.value = (o.size || 26) * (this.H / 1920);
    m.uPulse.value = o.pulse || 0; m.uTintMix.value = 0; m.uMorph.value = 0; m.uScatter.value = o.scatter || 0;
    this.setHighlights(this.heartMat, []);
    const s = o.scale || 1;
    this.heartGroup.scale.set(s, s, s);
    this.heartGroup.rotation.set(o.rotX || 0.1, o.rotY || 0, -0.35);
    this.setCam(o);
    m.uCamDist.value = this.camera.position.length();
    this.renderer.render(scene, this.camera);
    return this.canvas;
  }

  renderNet(o) {
    const scene = this.scene; scene.clear(); scene.add(this.net);
    const m = this.netMat.uniforms;
    m.uTime.value = o.t; m.uAlpha.value = o.alpha ?? 1; m.uSize.value = 20 * (this.H / 1920);
    this.setHighlights(this.netMat, []);
    this.net.rotation.set(0, o.rotY || 0, 0);
    this.setCam(o);
    m.uCamDist.value = this.camera.position.length();
    this.renderer.render(scene, this.camera);
    return this.canvas;
  }

  setCam(o) {
    const d = o.dist || 5;
    this.camera.position.set(o.camX || 0, o.camY || 0, d);
    this.camera.lookAt(o.lookX || 0, o.lookY || 0, 0);
    this.camera.updateMatrixWorld();
    this.camera.updateProjectionMatrix();
  }

  // project a brain-local point to canvas pixel coords (uses last brain transform)
  project(local) {
    const v = new THREE.Vector3(...local);
    this.brainGroup.updateMatrixWorld();
    v.applyMatrix4(this.brainGroup.matrixWorld);
    const z = v.clone().applyMatrix4(this.camera.matrixWorldInverse).z;
    v.project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.W, y: (-v.y * 0.5 + 0.5) * this.H, z };
  }
  regionPos(name, side = 1) {
    const R = REGIONS[name];
    return this.project([R.c[0] * side, R.c[1], R.c[2]]);
  }
}
