// "¿Qué le pasa a tu cerebro cuando te enamoras?" — deterministic frame renderer.
// window.renderFrame(t) draws the frame at time t (seconds) into #c (1080x1920).
import { Anatomy, mulberry32 } from './three-scenes.js';

const W = 1080, H = 1920, FPS = 30, DURATION = 90;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const A = new Anatomy(W, H);

// ---------------- palette & fonts ----------------
const C = {
  bg0: '#04050c', bg1: '#0b0b22', cyan: '#4fd1ff', violet: '#8a5cff', gold: '#ffc34d', yellow: '#ffd60a',
  magenta: '#ff4f9a', red: '#ff3b4f', blue: '#3d7bff', white: '#ffffff',
};
const F_TITLE = '"Inter Display", Inter, sans-serif';
const F_BODY = 'Inter, "Inter Display", sans-serif';

// ---------------- helpers ----------------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x * x;
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const backOut = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const smooth = (x) => x * x * (3 - 2 * x);

function makeCanvas(w = W, h = H) { const c = new OffscreenCanvas(w, h); return [c, c.getContext('2d')]; }

// ---------------- assets ----------------
const IMG = {};
async function loadImg(name, src) {
  const im = new Image(); im.src = src; await im.decode(); IMG[name] = im;
}
let WORDS = [];

// film grain tiles
const GRAIN = [];
function buildGrain() {
  const rng = mulberry32(99);
  for (let k = 0; k < 6; k++) {
    const [c, g] = makeCanvas(540, 960);
    const id = g.createImageData(540, 960);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (rng() - 0.5) * 255 * 0.9; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    g.putImageData(id, 0, 0); GRAIN.push(c);
  }
}
const [bloomC, bloomG] = makeCanvas(270, 480);
const [tmpC, tmpG] = makeCanvas();

// ---------------- drawing primitives ----------------
function bgSpace(g, t, tint = [10, 12, 40], tint2 = [40, 12, 60]) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, C.bg0); gr.addColorStop(0.55, `rgb(${tint[0]},${tint[1]},${tint[2]})`); gr.addColorStop(1, C.bg0);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // nebula blobs
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const x = W * (0.3 + 0.4 * Math.sin(t * 0.07 + i * 2.1)), y = H * (0.35 + 0.3 * Math.cos(t * 0.05 + i * 1.7));
    const r = 520 + 120 * i;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    const c = i === 1 ? tint2 : tint;
    rg.addColorStop(0, `rgba(${c[0] * 2},${c[1] * 2},${c[2] * 2},0.22)`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  }
  g.restore();
  dust(g, t, 70, 'rgba(160,190,255,');
}
function dust(g, t, n, col, seed = 3) {
  const rng = mulberry32(seed);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x0 = rng() * W, y0 = rng() * H, sp = 8 + rng() * 25, r = 1 + rng() * 3.5, ph = rng() * 10;
    const x = (x0 + Math.sin(t * 0.3 + ph) * 30 + W) % W, y = (y0 - t * sp + H * 10) % H;
    const a = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph * 3));
    g.fillStyle = col + a.toFixed(3) + ')';
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
function drawGL(g, glCanvas, { bloom = 0.85, alpha = 1, x = 0, y = 0, s = 1 } = {}) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha;
  bloomG.clearRect(0, 0, 270, 480); bloomG.drawImage(glCanvas, 0, 0, 270, 480);
  const dw = W * s, dh = H * s, dx = x + (W - dw) / 2, dy = y + (H - dh) / 2;
  g.imageSmoothingQuality = 'high';
  g.globalAlpha = alpha * bloom; g.drawImage(bloomC, dx - 12, dy - 12, dw + 24, dh + 24);
  g.globalAlpha = alpha; g.drawImage(glCanvas, dx, dy, dw, dh);
  g.restore();
}
// photo covering the frame; fx/fy = image point (0..1) placed at frame center
function drawPhoto(g, img, { fx = 0.5, fy = 0.5, zoom = 1, rot = 0, filter = 'none', alpha = 1, ox = 0, oy = 0 } = {}) {
  const s = (H / img.height) * zoom;
  const w = img.width * s, h = img.height * s;
  let x = W / 2 - fx * w + ox, y = H / 2 - fy * h + oy;
  x = Math.min(0, Math.max(W - w, x)); y = Math.min(0, Math.max(H - h, y));
  g.save(); g.globalAlpha = alpha; g.filter = filter; g.imageSmoothingQuality = 'high';
  if (rot) { g.translate(W / 2, H / 2); g.rotate(rot); g.translate(-W / 2, -H / 2); }
  g.drawImage(img, x, y, w, h);
  g.restore();
  return { x, y, s };
}
function tintOverlay(g, color, alpha, mode = 'soft-light') {
  g.save(); g.globalCompositeOperation = mode; g.globalAlpha = alpha; g.fillStyle = color; g.fillRect(0, 0, W, H); g.restore();
}
function vignette(g, strength = 0.75) {
  const rg = g.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.78);
  rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, `rgba(0,0,0,${strength})`);
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
}
function glowCircle(g, x, y, r, col, a = 1) {
  g.save(); g.globalCompositeOperation = 'lighter';
  const rg = g.createRadialGradient(x, y, 0, x, y, r);
  rg.addColorStop(0, col.replace('A', (0.9 * a).toFixed(3))); rg.addColorStop(0.35, col.replace('A', (0.35 * a).toFixed(3))); rg.addColorStop(1, col.replace('A', '0'));
  g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.restore();
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
// anatomical label with leader line. side: -1 text on left, 1 on right
function label(g, x, y, text, p, { side = 1, dy = -90, len = 150, color = C.gold, size = 38, sub = null } = {}) {
  if (p <= 0) return;
  const e = easeOut(clamp(p));
  const ex = x + side * len * 0.55;
  let ey = y + dy;
  // keep clear of the subtitle band and of the platform UI areas
  if (ey > 1170 && ey < 1440) ey = ey < 1305 ? 1170 : 1440;
  ey = Math.min(Math.max(ey, 470), 1560);
  let tx = ex + side * len * 0.45;
  g.save();
  g.font = `600 ${size}px ${F_BODY}`;
  const tw = g.measureText(text).width;
  // keep inside safe zone
  if (side > 0) tx = Math.min(tx, 950 - tw); else tx = Math.max(tx, 70 + tw);
  g.globalAlpha = e;
  g.strokeStyle = color; g.lineWidth = 3; g.shadowColor = color; g.shadowBlur = 12;
  g.beginPath(); g.moveTo(x, y); const mx = lerp(x, ex, e), my = lerp(y, ey, e); g.lineTo(mx, my);
  if (e > 0.5) g.lineTo(lerp(ex, tx, (e - 0.5) * 2), ey);
  g.stroke();
  g.fillStyle = color; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill();
  g.shadowBlur = 0;
  const a2 = clamp((p - 0.45) / 0.4);
  g.globalAlpha = a2;
  g.textBaseline = 'middle'; g.textAlign = side > 0 ? 'left' : 'right';
  const px = side > 0 ? tx + 10 : tx - 10;
  g.fillStyle = 'rgba(4,6,16,0.72)';
  roundRect(g, side > 0 ? px - 14 : px - tw - 14, ey - size * 0.85, tw + 28, size * 1.7, 12); g.fill();
  g.fillStyle = '#fff'; g.fillText(text, px, ey + 1);
  if (sub) { g.font = `500 ${size * 0.72}px ${F_BODY}`; g.fillStyle = color; g.fillText(sub, px, ey + size * 1.35); }
  g.restore();
}
function textC(g, text, x, y, { size = 60, weight = 800, color = '#fff', font = F_BODY, align = 'center', alpha = 1, shadow = true, stroke = 0 } = {}) {
  g.save(); g.globalAlpha = alpha; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
  if (shadow) { g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 18; g.shadowOffsetY = 4; }
  if (stroke) { g.lineJoin = 'round'; g.lineWidth = stroke; g.strokeStyle = 'rgba(0,0,0,0.85)'; g.strokeText(text, x, y); }
  g.fillStyle = color; g.fillText(text, x, y); g.restore();
}

// ---------------- 2D motion-graphics objects ----------------
function dopamineMolecule(g, cx, cy, s, p, t) {
  // dopamine: benzene-1,2-diol with 2-aminoethyl at C4
  const e = easeOut(clamp(p));
  g.save(); g.translate(cx, cy); g.scale(s, s); g.rotate(Math.sin(t * 0.6) * 0.06);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = C.gold; g.shadowColor = C.gold; g.shadowBlur = 25; g.lineWidth = 9;
  const R = 110; const V = [];
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; V.push([Math.cos(a) * R, Math.sin(a) * R]); }
  const seg = (a, b, k) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); g.stroke(); };
  const n = 6 * e;
  for (let i = 0; i < 6; i++) { const k = clamp(n - i); if (k > 0) seg(V[i], V[(i + 1) % 6], k); }
  // inner double bonds (alternating)
  g.lineWidth = 6; g.globalAlpha = clamp((e - 0.5) * 2);
  for (const i of [0, 2, 4]) { const a = V[i], b = V[(i + 1) % 6]; const sh = (q) => [q[0] * 0.78, q[1] * 0.78]; seg(sh(a), sh(b), 1); }
  g.globalAlpha = 1; g.lineWidth = 9;
  const q = clamp((e - 0.55) / 0.45);
  // OH groups on V[4] (upper-left) and V[5]... choose V[5] (upper-left) & V[4] (lower-left)
  const out = (v, L) => [v[0] * (1 + L / R), v[1] * (1 + L / R)];
  const o1 = out(V[5], 95), o2 = out(V[4], 95);
  seg(V[5], o1, q); seg(V[4], o2, q);
  // ethylamine chain from V[2] (lower-right... use V[1] right-upper) para to between OH -> V[2]
  const c1 = out(V[2], 95);
  const c2 = [c1[0] + 95, c1[1] - 55];
  const c3 = [c2[0] + 95, c2[1] + 55];
  seg(V[2], c1, q); seg(c1, c2, clamp(q * 2 - 0.5)); seg(c2, c3, clamp(q * 2 - 1));
  g.shadowBlur = 10; g.fillStyle = '#fff'; g.font = `700 46px ${F_BODY}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.globalAlpha = q;
  g.fillText('HO', o1[0] - 40, o1[1] - 8); g.fillText('HO', o2[0] - 40, o2[1] + 8);
  g.globalAlpha = clamp(q * 2 - 1);
  g.fillText('NH₂', c3[0] + 55, c3[1] + 6);
  g.restore();
}
function oxytocinMolecule(g, cx, cy, s, p, t) {
  // nonapeptide: Cys1-Tyr2-Ile3-Gln4-Asn5-Cys6 ring (S–S bridge 1–6) + Pro7-Leu8-Gly9-NH2 tail
  const names = ['Cys', 'Tyr', 'Ile', 'Gln', 'Asn', 'Cys', 'Pro', 'Leu', 'Gly'];
  const e = clamp(p);
  g.save(); g.translate(cx, cy); g.scale(s, s);
  const R = 150, P = [];
  for (let i = 0; i < 6; i++) { const a = Math.PI * 0.5 + Math.PI / 6 + i * Math.PI / 3; P.push([Math.cos(a) * R, -40 + Math.sin(a) * R]); }
  // reorder so Cys1 bottom-left, Cys6 bottom-right of ring
  const ring = [P[0], P[1], P[2], P[3], P[4], P[5]];
  const tail = [[ring[5][0] + 120, ring[5][1] + 140], [ring[5][0] + 40, ring[5][1] + 270], [ring[5][0] + 150, ring[5][1] + 380]];
  const all = ring.concat(tail);
  g.lineWidth = 7; g.strokeStyle = 'rgba(255,120,190,0.9)'; g.shadowColor = C.magenta; g.shadowBlur = 20;
  for (let i = 0; i < 8; i++) {
    const k = clamp(e * 10 - i - 0.5); if (k <= 0) continue;
    const a = all[i], b = all[i + 1];
    if (i === 5) continue; // ring closes via S–S, not peptide bond Cys6->? (Cys6 continues to Pro7)
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); g.stroke();
  }
  // Cys6 -> Pro7 peptide bond
  { const k = clamp(e * 10 - 6); if (k > 0) { const a = all[5], b = all[6]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); g.stroke(); } }
  // disulfide bridge Cys1–Cys6
  const kb = clamp(e * 10 - 8.2);
  if (kb > 0) {
    g.strokeStyle = C.yellow; g.shadowColor = C.yellow; g.setLineDash([14, 10]);
    g.beginPath(); g.moveTo(all[0][0], all[0][1]); g.lineTo(lerp(all[0][0], all[5][0], kb), lerp(all[0][1], all[5][1], kb)); g.stroke(); g.setLineDash([]);
    g.globalAlpha = kb; g.fillStyle = C.yellow; g.font = `700 34px ${F_BODY}`; g.textAlign = 'center'; g.shadowBlur = 0;
    g.fillText('S–S', (all[0][0] + all[5][0]) / 2, (all[0][1] + all[5][1]) / 2 + 40); g.globalAlpha = 1;
  }
  for (let i = 0; i < 9; i++) {
    const k = clamp(e * 10 - i); if (k <= 0) continue;
    const [x, y] = all[i]; const r = 46 * backOut(k);
    g.shadowColor = C.magenta; g.shadowBlur = 25;
    g.fillStyle = i === 0 || i === 5 ? 'rgba(255,214,10,0.95)' : 'rgba(255,79,154,0.92)';
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0; g.fillStyle = '#10051a'; g.font = `800 25px ${F_BODY}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.globalAlpha = k; g.fillText(names[i], x, y + 1); g.globalAlpha = 1;
  }
  const kn = clamp(e * 10 - 9);
  if (kn > 0) { g.globalAlpha = kn; g.fillStyle = '#fff'; g.font = `700 32px ${F_BODY}`; g.fillText('NH₂', all[8][0] + 80, all[8][1] + 5); }
  g.restore();
}
function synapse(g, lt, p) {
  // presynaptic bouton (top) releasing dopamine into the cleft; receptors below
  g.save();
  const cx = 520, top = 560, cleft = 1050;
  // bouton
  const gr = g.createLinearGradient(0, top - 200, 0, cleft);
  gr.addColorStop(0, 'rgba(80,120,255,0.05)'); gr.addColorStop(1, 'rgba(90,140,255,0.35)');
  g.fillStyle = gr; g.strokeStyle = 'rgba(120,180,255,0.9)'; g.lineWidth = 5; g.shadowColor = C.cyan; g.shadowBlur = 25;
  g.beginPath(); g.moveTo(cx - 140, top - 300); g.bezierCurveTo(cx - 150, top, cx - 360, cleft - 140, cx - 300, cleft - 30);
  g.quadraticCurveTo(cx, cleft + 30, cx + 300, cleft - 30); g.bezierCurveTo(cx + 360, cleft - 140, cx + 150, top, cx + 140, top - 300);
  g.fill(); g.stroke();
  // postsynaptic membrane
  g.beginPath(); g.moveTo(80, cleft + 170); g.quadraticCurveTo(cx, cleft + 110, 960, cleft + 170); g.lineTo(960, cleft + 600); g.lineTo(80, cleft + 600); g.closePath();
  const gr2 = g.createLinearGradient(0, cleft + 120, 0, cleft + 600); gr2.addColorStop(0, 'rgba(255,79,154,0.35)'); gr2.addColorStop(1, 'rgba(255,79,154,0.02)');
  g.fillStyle = gr2; g.strokeStyle = 'rgba(255,120,190,0.95)'; g.shadowColor = C.magenta; g.fill(); g.stroke();
  g.shadowBlur = 0;
  // receptors
  const recX = [220, 340, 460, 580, 700, 820];
  const rng = mulberry32(21);
  const bound = new Array(recX.length).fill(0);
  // vesicles + molecules
  const nMol = 90;
  for (let i = 0; i < nMol; i++) {
    const v = Math.floor(rng() * 5); const t0 = 0.2 + rng() * 1.1; const life = lt - t0;
    const vx = cx - 180 + v * 90, vy = cleft - 120 - (v % 2) * 70;
    const target = Math.floor(rng() * recX.length);
    if (life < 0) continue;
    const k = clamp(life / 0.9);
    const ex = recX[target] + (rng() - 0.5) * 40, ey = cleft + 135 + (rng() - 0.5) * 10;
    const x = lerp(vx + (rng() - 0.5) * 30, ex, easeOut(k)) + Math.sin(life * 9 + i) * 10 * (1 - k);
    const y = lerp(vy, ey, easeInOut(k));
    if (k >= 1) bound[target] += 1;
    glowCircle(g, x, y, 16, 'rgba(255,195,77,A)', 1);
    g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
  }
  // vesicles
  for (let v = 0; v < 5; v++) {
    const vx = cx - 180 + v * 90, vy = cleft - 120 - (v % 2) * 70;
    const open = clamp((lt - 0.2 - v * 0.1) / 0.6);
    g.strokeStyle = `rgba(255,195,77,${0.9 - open * 0.6})`; g.lineWidth = 4;
    g.beginPath(); g.arc(vx, vy + open * 40, 38 * (1 - open * 0.4), 0, Math.PI * 2); g.stroke();
  }
  recX.forEach((x, i) => {
    const glow = clamp(bound[i] / 6);
    g.strokeStyle = glow > 0.1 ? `rgba(255,214,10,${0.5 + glow * 0.5})` : 'rgba(255,140,200,0.9)'; g.lineWidth = 7;
    g.shadowColor = C.yellow; g.shadowBlur = glow * 30;
    g.beginPath(); g.moveTo(x - 22, cleft + 115); g.lineTo(x - 22, cleft + 150); g.lineTo(x + 22, cleft + 150); g.lineTo(x + 22, cleft + 115); g.stroke();
  });
  g.restore();
  label(g, cx + 20, cleft - 60, 'Dopamina', clamp((lt - 0.5) / 0.6), { side: 1, dy: -230, len: 200, color: C.gold });
  label(g, 700, cleft + 150, 'Receptores', clamp((lt - 1.0) / 0.6), { side: 1, dy: 170, len: 120, color: '#ff9ccc' });
}

// human upper-body silhouette (front view) + autonomic nervous system
function bodyPath(g) {
  g.beginPath();
  g.ellipse(540, 400, 100, 122, 0, 0, Math.PI * 2);
  g.moveTo(490, 505); g.lineTo(486, 590);
  g.bezierCurveTo(380, 610, 270, 630, 240, 720);
  g.bezierCurveTo(205, 820, 215, 1100, 225, 1400);
  g.lineTo(300, 1400); g.bezierCurveTo(300, 1150, 300, 950, 320, 870);
  g.bezierCurveTo(330, 1050, 345, 1250, 360, 1480);
  g.lineTo(720, 1480); g.bezierCurveTo(735, 1250, 750, 1050, 760, 870);
  g.bezierCurveTo(780, 950, 780, 1150, 780, 1400); g.lineTo(855, 1400);
  g.bezierCurveTo(865, 1100, 875, 820, 840, 720);
  g.bezierCurveTo(810, 630, 700, 610, 594, 590); g.lineTo(590, 505);
}
const NERVES = {
  spine: [[540, 470], [540, 700], [540, 1000], [540, 1300]],
  vagus: [[528, 480], [500, 620], [520, 800], [568, 870], [585, 980], [600, 1080]],
  sym1: [[555, 760], [600, 820], [580, 870]],
  sym2: [[555, 820], [470, 860]],
  sym3: [[555, 1000], [600, 1060]],
  sym4: [[550, 1120], [520, 1180], [540, 1230]],
};
function polyPoint(pts, u) {
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let d = u * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = d / L[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= L[i]; }
  return pts[pts.length - 1];
}
function smoothPath(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); }
function body(g, t, o = {}) {
  const { reveal = 1, hr = 70, breath = 15, organs = 1, nerves = 1, nervePulse = 1, butterflies = 0 } = o;
  g.save();
  // silhouette
  g.save(); bodyPath(g);
  const gr = g.createLinearGradient(0, 300, 0, 1500); gr.addColorStop(0, 'rgba(70,110,255,0.16)'); gr.addColorStop(1, 'rgba(140,70,255,0.06)');
  g.fillStyle = gr; g.globalAlpha = reveal; g.fill();
  g.strokeStyle = 'rgba(120,190,255,0.85)'; g.lineWidth = 4; g.shadowColor = C.cyan; g.shadowBlur = 22; g.stroke(); g.restore();
  // brain in head
  glowCircle(g, 540, 385, 120, 'rgba(110,170,255,A)', 0.55 * reveal);
  g.save(); g.globalAlpha = 0.85 * reveal; g.strokeStyle = 'rgba(160,200,255,0.8)'; g.lineWidth = 3;
  g.beginPath(); g.ellipse(540, 375, 72, 58, 0, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(540 + (i - 2) * 26, 360 + (i % 2) * 18, 18, 0.2, 2.8); g.stroke(); }
  g.restore();
  const beat = (tt) => { const ph = (tt * hr / 60) % 1; return Math.exp(-ph * 18) + 0.6 * Math.exp(-Math.max(0, ph - 0.16) * 22) * (ph > 0.16 ? 1 : 0); };
  if (organs > 0) {
    g.save(); g.globalAlpha = organs;
    // lungs
    const br = 1 + 0.06 * Math.sin(t * Math.PI * 2 * breath / 60);
    for (const s of [-1, 1]) {
      g.save(); g.translate(540 + s * 95, 860); g.scale(br, br);
      g.beginPath(); g.ellipse(0, 0, 80, 150, s * 0.12, 0, Math.PI * 2);
      g.fillStyle = 'rgba(120,200,255,0.12)'; g.fill(); g.strokeStyle = 'rgba(130,210,255,0.7)'; g.lineWidth = 3; g.stroke();
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-s * 30, -60 + k * 30); g.lineTo(s * 30, -20 + k * 35); g.strokeStyle = 'rgba(130,210,255,0.3)'; g.stroke(); }
      g.restore();
    }
    // heart
    const b = beat(t);
    g.save(); g.translate(575, 880); g.scale(1 + 0.12 * b, 1 + 0.12 * b); g.rotate(0.35);
    g.beginPath(); g.moveTo(0, 55); g.bezierCurveTo(-70, 10, -60, -50, -20, -50); g.bezierCurveTo(0, -50, 0, -30, 0, -25); g.bezierCurveTo(0, -30, 0, -50, 25, -50); g.bezierCurveTo(65, -50, 70, 10, 0, 55);
    g.fillStyle = `rgba(255,59,79,${0.55 + 0.4 * b})`; g.shadowColor = C.red; g.shadowBlur = 30 + 30 * b; g.fill(); g.restore();
    // stomach / gut
    g.save(); g.strokeStyle = 'rgba(255,150,200,0.55)'; g.lineWidth = 4; g.fillStyle = 'rgba(255,120,190,0.08)';
    g.beginPath(); g.moveTo(560, 1010); g.bezierCurveTo(680, 990, 690, 1110, 600, 1120); g.bezierCurveTo(540, 1125, 500, 1100, 470, 1080); g.fill(); g.stroke();
    g.beginPath();
    for (let k = 0; k < 5; k++) { g.moveTo(420, 1160 + k * 40); g.bezierCurveTo(480, 1140 + k * 40, 600, 1190 + k * 40, 660, 1160 + k * 40); }
    g.stroke(); g.restore();
    g.restore();
  }
  if (nerves > 0) {
    g.save(); g.globalAlpha = nerves; g.lineCap = 'round';
    const draw = (pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.shadowColor = col; g.shadowBlur = 16; smoothPath(g, pts); g.stroke(); };
    draw(NERVES.spine, 'rgba(170,220,255,0.95)', 9);
    draw(NERVES.vagus, 'rgba(120,255,200,0.9)', 5);
    for (const k of ['sym1', 'sym2', 'sym3', 'sym4']) draw(NERVES[k], 'rgba(255,200,90,0.9)', 4);
    // sympathetic chain ganglia
    for (let y = 720; y <= 1200; y += 60) { g.fillStyle = 'rgba(255,200,90,0.95)'; g.beginPath(); g.arc(560, y, 6, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(520, y, 6, 0, Math.PI * 2); g.fill(); }
    // pulses
    if (nervePulse > 0) {
      for (const [k, col, sp] of [['spine', '#cfe8ff', 0.55], ['vagus', '#8affd0', 0.45], ['sym1', '#ffd27a', 0.9], ['sym2', '#ffd27a', 0.8], ['sym3', '#ffd27a', 0.85], ['sym4', '#ffd27a', 0.7]]) {
        for (let j = 0; j < 3; j++) {
          const u = (t * sp + j / 3 + k.length * 0.1) % 1;
          const [x, y] = polyPoint(NERVES[k], u);
          glowCircle(g, x, y, 26, col === '#cfe8ff' ? 'rgba(200,230,255,A)' : col === '#8affd0' ? 'rgba(138,255,208,A)' : 'rgba(255,210,122,A)', nervePulse);
        }
      }
    }
    g.restore();
  }
  if (butterflies > 0) drawButterflies(g, t, { cx: 545, cy: 1120, spread: 150, n: 9, alpha: butterflies });
  g.restore();
}
function butterfly(g, x, y, s, flap, col, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.shadowColor = col; g.shadowBlur = 25; g.fillStyle = col.replace('1)', '0.55)'); g.strokeStyle = col; g.lineWidth = 2;
  for (const sd of [-1, 1]) {
    g.save(); g.scale(sd * (0.25 + 0.75 * Math.abs(flap)), 1);
    g.beginPath(); g.ellipse(26, -18, 30, 24, -0.5, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(20, 16, 20, 16, 0.5, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
  }
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 4, 22, 0, 0, Math.PI * 2); g.fill();
  g.restore();
}
function drawButterflies(g, t, { cx, cy, spread, n, alpha = 1, scale = 1, seed = 5 }) {
  const rng = mulberry32(seed);
  g.save(); g.globalAlpha = alpha; g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ph = rng() * 10, sp = 0.6 + rng() * 0.8, r = spread * (0.4 + rng() * 0.6);
    const x = cx + Math.sin(t * sp + ph) * r + Math.sin(t * 2.3 * sp + ph) * r * 0.25;
    const y = cy + Math.cos(t * sp * 0.8 + ph * 1.3) * r * 0.6;
    const col = i % 3 === 0 ? 'rgba(255,214,10,1)' : i % 3 === 1 ? 'rgba(255,79,154,1)' : 'rgba(79,209,255,1)';
    butterfly(g, x, y, (0.7 + rng() * 0.6) * scale, Math.sin(t * 22 * (0.8 + rng() * 0.4) + ph), col, Math.sin(t * sp + ph) * 0.5);
  }
  g.restore();
}
function ecg(g, t, { y = 1500, hr = 70, color = C.red, alpha = 1, x0 = 70, x1 = 950, amp = 110 } = {}) {
  // scrolling ECG trace (PQRST)
  const pxPerSec = 380;
  g.save(); g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = 6; g.shadowColor = color; g.shadowBlur = 20; g.lineJoin = 'round';
  g.beginPath();
  const per = 60 / hr;
  for (let x = x0; x <= x1; x += 3) {
    const tt = t - (x1 - x) / pxPerSec;
    const ph = ((tt % per) + per) % per / per;
    let v = 0;
    v += 0.12 * Math.exp(-Math.pow((ph - 0.12) / 0.035, 2));
    v -= 0.15 * Math.exp(-Math.pow((ph - 0.22) / 0.012, 2));
    v += 1.0 * Math.exp(-Math.pow((ph - 0.25) / 0.012, 2));
    v -= 0.25 * Math.exp(-Math.pow((ph - 0.28) / 0.015, 2));
    v += 0.25 * Math.exp(-Math.pow((ph - 0.48) / 0.06, 2));
    const fade = clamp((x - x0) / 120);
    if (x === x0) g.moveTo(x, y - v * amp); else g.lineTo(x, y - v * amp);
  }
  g.stroke();
  glowCircle(g, x1, y, 40, 'rgba(255,59,79,A)', 0.9);
  g.restore();
}

// ---------------- titles (on-screen key texts) ----------------
// *word* segments render yellow
const TITLES = [
  { t0: 0.25, t1: 4.25, text: 'TU CEREBRO\nCUANDO TE *ENAMORAS*', y: 330, size: 92 },
  { t0: 12.35, t1: 16.0, text: '*DOPAMINA* =\nMOTIVACIÓN Y RECOMPENSA', y: 300, size: 70 },
  { t0: 20.9, t1: 25.6, text: 'NO ES MAGIA.\n*ES FISIOLOGÍA*', y: 300, size: 84 },
  { t0: 33.7, t1: 38.4, text: 'EL AMOR PUEDE CAMBIAR\n*TU PERCEPCIÓN*', y: 300, size: 70 },
  { t0: 47.7, t1: 51.5, text: '*APEGO* =\nVÍNCULO EMOCIONAL', y: 300, size: 80 },
  { t0: 65.9, t1: 69.55, text: 'EL DOLOR EMOCIONAL\n*ES REAL*', y: 300, size: 82 },
  { t0: 83.2, t1: 86.6, text: 'EL AMOR TAMBIÉN\nES *NEUROCIENCIA*', y: 330, size: 86 },
];
function drawTitle(g, T, t) {
  if (t < T.t0 || t > T.t1 + 0.4) return;
  const pin = clamp((t - T.t0) / 0.5), pout = clamp((t - T.t1) / 0.35);
  const lines = T.text.split('\n');
  g.save();
  g.font = `900 ${T.size}px ${F_TITLE}`; g.textBaseline = 'alphabetic';
  const lh = T.size * 1.08;
  const cx = 510;
  // accent bar
  const barW = 120 * easeOut(pin) * (1 - pout);
  g.fillStyle = C.yellow; g.shadowColor = C.yellow; g.shadowBlur = 20;
  g.fillRect(cx - barW / 2, T.y - T.size - 36, barW, 8);
  g.shadowBlur = 0;
  lines.forEach((ln, i) => {
    const k = easeOut(clamp((t - T.t0 - i * 0.12) / 0.45));
    const parts = ln.split('*');
    let total = 0; parts.forEach((pp) => { total += g.measureText(pp).width; });
    const scale = Math.min(1, 920 / total);
    let x = cx - (total * scale) / 2;
    const y = T.y + i * lh * scale;
    g.save();
    g.beginPath(); g.rect(0, y - T.size * 1.05, W, T.size * 1.35); g.clip();
    const oy = (1 - k) * T.size * 1.1 - pout * 40;
    g.globalAlpha = (1 - pout);
    g.translate(0, oy); g.scale(1, 1);
    parts.forEach((pp, j) => {
      g.save(); g.translate(x, y); g.scale(scale, scale);
      g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.strokeText(pp, 0, 0);
      g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 24;
      g.fillStyle = j % 2 === 1 ? C.yellow : '#fff'; g.fillText(pp, 0, 0);
      g.restore();
      x += g.measureText(pp).width * scale;
    });
    g.restore();
  });
  g.restore();
}

// ---------------- subtitles ----------------
const KEY_PHRASES = ['recompensas', 'motivación y la recompensa', 'dopamina', 'mensaje', 'mariposas', 'magia', 'sistema nervioso autónomo', 'corazón',
  'respiración', 'cualidades positivas', 'defectos', 'neuroimagen', 'evaluación social', 'razonar', 'confianza', 'contacto afectivo', 'vínculo emocional', 'oxitocina',
  'muchos sistemas cerebrales', 'malestar', 'pérdida', 'rechazo social', 'doler de verdad', 'dolor físico', 'ciertos mecanismos', 'emociones', 'recuerdos',
  'motivación', 'vínculos sociales', 'significado enorme', 'enamorarte'];
const norm = (s) => s.toLowerCase().replace(/[¿?¡!.,:;]/g, '');
let CHUNKS = [];
function buildChunks() {
  const ws = WORDS.map((w) => ({ ...w, n: norm(w.w), key: false }));
  for (const ph of KEY_PHRASES) {
    const toks = ph.split(' ');
    for (let i = 0; i + toks.length <= ws.length; i++) {
      if (toks.every((tk, j) => ws[i + j].n === tk)) for (let j = 0; j < toks.length; j++) ws[i + j].key = true;
    }
  }
  const chunks = []; let cur = [];
  ws.forEach((w, i) => {
    cur.push(w);
    const len = cur.map((x) => x.w).join(' ').length;
    const next = ws[i + 1];
    const punct = /[.?:,]$/.test(w.w);
    const gap = next ? next.s - w.e : 1;
    if (punct || cur.length >= 4 || len >= 19 || gap > 0.28 || !next) { chunks.push(cur); cur = []; }
  });
  // avoid single-word orphan chunks when possible
  CHUNKS = chunks.map((c, i) => ({ words: c, s: c[0].s - 0.04, e: chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.04, c[c.length - 1].e + 0.6) : c[c.length - 1].e + 0.5 }));
}
const SUB_OFF = [[86.55, 90.1]]; // CTA card shows these words itself
function drawSubtitles(g, t) {
  if (SUB_OFF.some(([a, b]) => t >= a && t < b)) return;
  const ch = CHUNKS.find((c) => t >= c.s && t < c.e);
  if (!ch) return;
  const size = 66;
  g.save();
  g.font = `800 ${size}px ${F_BODY}`; g.textBaseline = 'middle';
  const space = g.measureText(' ').width * 1.35;
  const maxW = 860;
  // layout into lines
  const items = ch.words.map((w) => ({ ...w, wd: g.measureText(w.w).width }));
  const lines = [[]]; let lw = 0;
  items.forEach((it) => { if (lw + it.wd > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(it); lw += it.wd + space; });
  const cy = 1300, lh = size * 1.18, cx = 505;
  const pin = clamp((t - ch.s) / 0.12);
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, it) => a + it.wd, 0) + space * (ln.length - 1);
    let x = cx - tw / 2; const y = cy + (li - (lines.length - 1) / 2) * lh;
    ln.forEach((it) => {
      const spoken = t >= it.s - 0.03;
      const active = t >= it.s - 0.03 && t < it.e + 0.05;
      const pop = active ? 1 + 0.05 * Math.sin(clamp((t - it.s) / 0.18) * Math.PI) : 1;
      g.save(); g.translate(x + it.wd / 2, y + (1 - pin) * 14); g.scale(pop, pop);
      g.globalAlpha = (spoken ? 1 : 0.5) * pin;
      g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = 'rgba(0,0,0,0.88)'; g.textAlign = 'center';
      g.strokeText(it.w, 0, 0);
      g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
      g.fillStyle = it.key ? C.yellow : '#ffffff';
      g.fillText(it.w, 0, 0);
      g.restore();
      x += it.wd + space;
    });
  });
  g.restore();
}

// ---------------- SHOTS ----------------
// Each shot: [start, end, drawFn(g, lt, dur, t)]
const S = [];
const shot = (a, b, fn, tr = 'cut') => S.push({ a, b, fn, tr });
const brainCam = (o) => A.renderBrain(o);

// --- 1. HOOK ---
shot(0.0, 2.55, (g, lt, d, t) => {
  const z = 1.0 + 0.10 * easeInOut(lt / d);
  drawPhoto(g, IMG.eye, { fx: 0.5, fy: 0.5, zoom: 0.62 * z, filter: 'contrast(1.08) saturate(1.1)' });
  // fill vertical frame: eye panel is landscape — extend with blurred copy
  g.save(); g.globalCompositeOperation = 'destination-over';
  drawPhoto(g, IMG.eye, { fx: 0.52, fy: 0.5, zoom: 1.0, filter: 'blur(28px) brightness(0.45) saturate(1.2)' });
  g.restore();
  // panel frame
  const ph = H * 0.62 * z, py = H / 2 - ph / 2;
  g.save(); const fg = g.createLinearGradient(0, py - 140, 0, py + 40); fg.addColorStop(0, 'rgba(4,5,12,0.92)'); fg.addColorStop(1, 'rgba(4,5,12,0)');
  g.fillStyle = fg; g.fillRect(0, py - 140, W, 180);
  const fb = g.createLinearGradient(0, py + ph - 40, 0, py + ph + 140); fb.addColorStop(0, 'rgba(4,5,12,0)'); fb.addColorStop(1, 'rgba(4,5,12,0.92)');
  g.fillStyle = fb; g.fillRect(0, py + ph - 40, W, 180); g.restore();
  tintOverlay(g, '#1a3cff', 0.18, 'soft-light');
  // heartbeat glow in pupil
  const b = Math.exp(-((t * 72 / 60) % 1) * 9);
  glowCircle(g, 540 + (0.53 - 0.5) * 3414 * 0.62 * z * 0.0, 960 - 0.0, 140, 'rgba(255,170,90,A)', 0.25 * b);
});
shot(2.55, 4.42, (g, lt, d) => {
  // push into the reflection in the pupil
  const k = easeIn(clamp(lt / d));
  const z = lerp(1.25, 3.4, k);
  drawPhoto(g, IMG.eye, { fx: 0.527, fy: 0.51, zoom: z, filter: `contrast(1.1) saturate(1.15) blur(${(k * k * 6).toFixed(1)}px)` });
  tintOverlay(g, '#ff7a3d', 0.15 * k, 'soft-light');
  // radial zoom streaks
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * k;
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; g.strokeStyle = 'rgba(255,220,180,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(540 + Math.cos(a) * 300, 960 + Math.sin(a) * 300); g.lineTo(540 + Math.cos(a) * 1200, 960 + Math.sin(a) * 1200); g.stroke(); }
  g.restore();
  // white-out into the brain
  const f = clamp((lt - (d - 0.25)) / 0.25);
  if (f > 0) { g.fillStyle = `rgba(255,255,255,${f})`; g.fillRect(0, 0, W, H); }
});
shot(4.42, 6.35, (g, lt, d, t) => {
  bgSpace(g, t);
  const k = easeOut(clamp(lt / 1.3));
  const gl = brainCam({ t, rotY: 0.9 + lt * 0.35, rotX: 0.18, dist: lerp(5.6, 4.5, easeOut(lt / d)), scatter: 1 - k, lineAlpha: 0.1, offY: 0 });
  drawGL(g, gl, { bloom: 0.9 });
  const f = 1 - clamp(lt / 0.3);
  if (f > 0) { g.fillStyle = `rgba(255,255,255,${f})`; g.fillRect(0, 0, W, H); }
});
shot(6.35, 8.2, (g, lt, d, t) => {
  // "you don't even need to touch that person": reacting to a screen, at a distance
  const z = 1.05 + 0.08 * lt / d;
  drawPhoto(g, IMG.phone, { fx: 0.47, fy: 0.42, zoom: z, filter: 'contrast(1.05) saturate(1.1)' });
  tintOverlay(g, '#7a2cff', 0.18);
  // signal dots travelling from phone to her eyes (no touch)
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 18; i++) {
    const u = (lt * 0.7 + i / 18) % 1;
    const x = lerp(860, 520, u), y = lerp(1060, 700, u) - Math.sin(u * Math.PI) * 80;
    glowCircle(g, x, y, 22, 'rgba(255,210,120,A)', 0.8 * Math.sin(u * Math.PI));
  }
  g.restore();
});

// --- 2. REWARD ---
shot(8.2, 10.3, (g, lt, d, t) => {
  bgSpace(g, t);
  const k = clamp(lt / d);
  const gl = brainCam({ t, rotY: Math.PI / 2 + 0.25 - k * 0.2, rotX: 0.06, dist: 4.6, highlights: [{ name: 'vta', color: C.gold, strength: 1.6 * easeOut(clamp(lt / 0.8)) }], lineAlpha: 0.07 });
  drawGL(g, gl);
  const p = A.regionPos('vta');
  label(g, p.x, p.y, 'Área tegmental ventral', clamp((lt - 0.5) / 0.7), { side: -1, dy: 170, len: 160, color: C.gold });
});
shot(10.3, 12.25, (g, lt, d, t) => {
  bgSpace(g, t, [16, 12, 30], [60, 30, 10]);
  const k = clamp(lt / d);
  const gl = brainCam({ t, rotY: Math.PI / 2 - 0.35 + k * 0.25, rotX: 0.22, dist: 4.4, highlights: [{ name: 'vta', color: C.gold, strength: 1.4 }, { name: 'nacc', color: C.gold, strength: 1.2 * clamp(lt / 0.8) }, { name: 'pfc', color: '#ff9a3d', strength: 0.55 * clamp((lt - 0.6) / 0.8) }], flows: ['meso', 'meso2', 'cortex', 'cortex2'], flowAlpha: clamp(lt / 0.5), lineAlpha: 0.06 });
  drawGL(g, gl);
  const a = A.regionPos('nacc'), b = A.regionPos('pfc');
  label(g, a.x, a.y, 'Núcleo accumbens', clamp((lt - 0.3) / 0.6), { side: -1, dy: 200, len: 150, color: C.gold });
  label(g, b.x, b.y, 'Corteza prefrontal', clamp((lt - 0.8) / 0.6), { side: -1, dy: -220, len: 150, color: '#ffae5c' });
  textC(g, 'Circuito de motivación y recompensa', 510, 470, { size: 40, weight: 700, color: C.gold, alpha: clamp((lt - 0.2) / 0.5) });
});
shot(12.25, 14.25, (g, lt, d, t) => {
  bgSpace(g, t, [30, 20, 8], [50, 20, 40]);
  dopamineMolecule(g, 470, 920, 1.25, lt / 1.4, t);
  textC(g, 'C₈H₁₁NO₂', 510, 1130, { size: 36, weight: 600, color: 'rgba(255,220,150,0.85)', alpha: clamp((lt - 1.0) / 0.5) });
});
shot(14.25, 16.1, (g, lt, d, t) => {
  bgSpace(g, t, [10, 14, 40], [50, 10, 40]);
  synapse(g, lt, 1);
  textC(g, 'Más motivación, no solo placer', 510, 470, { size: 40, weight: 800, color: C.gold, alpha: clamp((lt - 0.4) / 0.4), stroke: 8 });
});
shot(16.1, 17.95, (g, lt, d, t) => {
  // incoming message on the phone
  const z = 1.18 + 0.06 * lt / d;
  const r = drawPhoto(g, IMG.phone, { fx: 0.6, fy: 0.5, zoom: z, filter: 'contrast(1.05) saturate(1.12)' });
  tintOverlay(g, '#ff2c8a', 0.12);
  // phone screen quad (source px 1280x720 → scaled)
  const sc = r.s * (3414 / 1280);
  const P = (x, y) => [r.x + x * sc, r.y + y * sc];
  const tl = P(752, 272), tr = P(878, 270), bl = P(716, 512);
  const ap = clamp((lt - 0.45) / 0.35);
  if (ap > 0) {
    g.save();
    g.setTransform((tr[0] - tl[0]) / 100, (tr[1] - tl[1]) / 100, (bl[0] - tl[0]) / 200, (bl[1] - tl[1]) / 200, tl[0], tl[1]);
    g.globalAlpha = ap;
    g.fillStyle = 'rgba(20,24,40,0.9)'; roundRect(g, 6, 18 + (1 - backOut(ap)) * -20, 88, 34, 6); g.fill();
    g.fillStyle = C.magenta; g.beginPath(); g.arc(18, 35, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.fillRect(30, 28, 50, 5); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(30, 38, 36, 4);
    g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  // readable notification card (motion graphic)
  const cp = clamp((lt - 0.45) / 0.4);
  if (cp > 0) {
    const y = 560 - (1 - backOut(cp)) * 120;
    g.save(); g.globalAlpha = clamp(cp * 1.5);
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 40;
    g.fillStyle = 'rgba(245,246,250,0.94)'; roundRect(g, 110, y, 800, 150, 36); g.fill(); g.shadowBlur = 0;
    g.fillStyle = C.magenta; roundRect(g, 140, y + 33, 84, 84, 22); g.fill();
    // heart icon
    g.fillStyle = '#fff'; g.save(); g.translate(182, y + 78); g.scale(1.3, 1.3);
    g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-24, -2, -16, -22, 0, -10); g.bezierCurveTo(16, -22, 24, -2, 0, 14); g.fill(); g.restore();
    g.fillStyle = '#111'; g.font = `800 38px ${F_BODY}`; g.textBaseline = 'alphabetic'; g.fillText('Nuevo mensaje', 250, y + 68);
    g.fillStyle = '#444'; g.font = `500 34px ${F_BODY}`; g.fillText('¿Nos vemos hoy? :)', 250, y + 114);
    g.fillStyle = '#888'; g.font = `500 28px ${F_BODY}`; g.fillText('ahora', 800, y + 60);
    g.restore();
  }
});
shot(17.95, 19.72, (g, lt, d, t) => {
  const z = 1.25 + 0.1 * lt / d;
  drawPhoto(g, IMG.phone, { fx: 0.44, fy: 0.42, zoom: z, filter: 'contrast(1.06) saturate(1.15)' });
  tintOverlay(g, '#ffb347', 0.16);
  // reward burst: golden particles rising
  const rng = mulberry32(8);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) {
    const x0 = 140 + rng() * 800, sp = 120 + rng() * 260, ph = rng();
    const y = 1700 - ((lt * sp + ph * 1600) % 1600);
    glowCircle(g, x0 + Math.sin(lt * 2 + i) * 20, y, 10 + rng() * 16, 'rgba(255,200,90,A)', 0.7);
  }
  g.restore();
  vignette(g, 0.5);
});

// --- 3. BUTTERFLIES & AUTONOMIC NERVOUS SYSTEM ---
shot(19.72, 22.66, (g, lt, d, t) => {
  bgSpace(g, t, [20, 8, 40], [60, 10, 50]);
  const k = easeInOut(clamp((lt - 1.0) / (d - 1.0)));
  const s = lerp(2.6, 1.0, k);
  g.save(); g.translate(545, 1120); g.scale(s, s); g.translate(-545, -1120);
  body(g, t, { reveal: k, organs: k * 0.6, nerves: 0, butterflies: 1 });
  g.restore();
});
shot(22.66, 24.5, (g, lt, d, t) => {
  bgSpace(g, t, [10, 14, 40], [10, 40, 50]);
  const k = clamp(lt / 1.0);
  body(g, t, { reveal: 1, organs: 0.8, nerves: easeOut(k), nervePulse: k, hr: 78, breath: 16 });
  label(g, 540, 700, 'Sistema nervioso autónomo', clamp((lt - 0.4) / 0.6), { side: -1, dy: -150, len: 120, color: '#9fd8ff' });
});
shot(24.5, 26.32, (g, lt, d, t) => {
  bgSpace(g, t, [10, 14, 40], [40, 30, 10]);
  const s = lerp(1.65, 1.8, lt / d);
  g.save(); g.translate(540, 900); g.scale(s, s); g.translate(-555, -900);
  body(g, t, { reveal: 1, organs: 1, nerves: 1, nervePulse: 1, hr: 90, breath: 18 });
  g.restore();
  label(g, 640, 760, 'Simpático', clamp((lt - 0.2) / 0.6), { side: 1, dy: -200, len: 140, color: '#ffd27a', sub: 'activa' });
  label(g, 430, 1000, 'Parasimpático (vago)', clamp((lt - 0.7) / 0.6), { side: -1, dy: 260, len: 90, color: '#8affd0', sub: 'regula' });
});
const HEART_T0 = 26.32, HEART_T1 = 28.25;
const heartHR = (lt) => lerp(78, 118, clamp(lt / 1.7));
shot(HEART_T0, HEART_T1, (g, lt, d, t) => {
  bgSpace(g, t, [40, 6, 16], [60, 10, 30]);
  // integrate heart phase with accelerating rate
  const ph = 78 / 60 * lt + (40 / 60) * Math.pow(clamp(lt / 1.7), 2) * 1.7 / 2;
  const fr = ph % 1;
  const beat = Math.exp(-fr * 14) + 0.55 * (fr > 0.18 ? Math.exp(-(fr - 0.18) * 16) : 0);
  const gl = A.renderHeart({ t, dist: lerp(4.4, 3.9, lt / d), rotY: -0.3 + lt * 0.25, scale: 1 + 0.07 * beat, pulse: 0.5 * beat });
  drawGL(g, gl, { bloom: 1.0 });
  ecg(g, t, { y: 1520, hr: heartHR(lt), alpha: 0.9 });
  g.save(); g.font = `800 52px ${F_BODY}`; g.fillStyle = '#fff'; g.textAlign = 'left';
  g.shadowColor = C.red; g.shadowBlur = 20; g.fillText(`♥ ${Math.round(heartHR(lt))} lpm`, 90, 1420); g.restore();
});
shot(28.25, 29.62, (g, lt, d, t) => {
  bgSpace(g, t, [8, 20, 40], [10, 40, 60]);
  const s = 1.9;
  g.save(); g.translate(540, 940); g.scale(s, s); g.translate(-540, -860);
  body(g, t, { reveal: 1, organs: 1, nerves: 0.5, nervePulse: 0.6, hr: 115, breath: 28 });
  g.restore();
  label(g, 330, 760, 'Respiración más rápida', clamp((lt - 0.2) / 0.5), { side: 1, dy: -230, len: 120, color: '#8fe3ff' });
});
shot(29.62, 31.12, (g, lt, d, t) => {
  bgSpace(g, t, [30, 10, 40], [60, 10, 50]);
  const s = 1.9;
  g.save(); g.translate(540, 1000); g.scale(s, s); g.translate(-545, -1110);
  body(g, t, { reveal: 1, organs: 1, nerves: 1, nervePulse: 1, hr: 110, breath: 24, butterflies: 1 - clamp(lt / d) * 0.6 });
  g.restore();
  label(g, 560, 1000, 'Señales hacia el abdomen', clamp((lt - 0.2) / 0.5), { side: -1, dy: -330, len: 90, color: '#ff9ccc' });
});

// --- 4. PERCEPTION ---
shot(31.12, 33.7, (g, lt, d, t) => {
  // idealised view: warm bloom
  const z = 1.25 + 0.08 * lt / d;
  drawPhoto(g, IMG.hug, { fx: 0.52, fy: 0.38, zoom: z, filter: 'saturate(1.25) contrast(1.04) brightness(1.06)' });
  tintOverlay(g, '#ffb070', 0.3);
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.35; g.filter = 'blur(26px)';
  drawPhoto(g, IMG.hug, { fx: 0.52, fy: 0.38, zoom: z }); g.restore();
  // sparkles
  const rng = mulberry32(31);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) { const x = rng() * W, y = rng() * H * 0.8 + 100, ph = rng() * 6; glowCircle(g, x, y + Math.sin(t + ph) * 20, 8 + rng() * 14, 'rgba(255,220,160,A)', 0.4 + 0.4 * Math.sin(t * 3 + ph)); }
  g.restore();
  vignette(g, 0.45);
});
shot(33.7, 36.65, (g, lt, d, t) => {
  bgSpace(g, t, [30, 14, 30], [50, 20, 20]);
  // trait "focus": positives grow & glow, flaws shrink & blur
  const pos = ['amable', 'inteligente', 'alegre', 'paciente'];
  const neg = ['impuntual', 'impaciente', 'inconstante'];
  const k = easeInOut(clamp((lt - 0.4) / 1.6));
  pos.forEach((w, i) => {
    const y = 640 + i * 140, s = lerp(52, 78, k);
    textC(g, '+ ' + w, 330, y, { size: s, weight: 800, color: i % 2 ? '#ffd27a' : '#fff', alpha: clamp((lt - i * 0.12) / 0.3), stroke: 0 });
    if (k > 0.1) glowCircle(g, 330, y, 180 * k, 'rgba(255,190,100,A)', 0.12);
  });
  neg.forEach((w, i) => {
    const y = 700 + i * 160, s = lerp(52, 34, k);
    g.save(); g.filter = `blur(${(k * 3).toFixed(1)}px)`;
    textC(g, '– ' + w, 760, y, { size: s, weight: 700, color: '#9aa3c7', alpha: clamp((lt - 0.2 - i * 0.12) / 0.3) * lerp(1, 0.4, k), shadow: false });
    g.restore();
  });
  // focus lens
  g.save(); g.strokeStyle = `rgba(255,214,10,${0.8 * k})`; g.lineWidth = 5; g.setLineDash([18, 14]);
  roundRect(g, 120, 540, 430, 620, 40); g.stroke(); g.restore();
  textC(g, 'Atención selectiva', 335, 1220, { size: 36, weight: 700, color: C.yellow, alpha: k });
});
shot(36.65, 39.1, (g, lt, d, t) => {
  bgSpace(g, t, [6, 10, 26], [10, 20, 50]);
  // neuroimaging look: scan sweep + activity changes
  const gl = brainCam({ t, rotY: Math.PI / 2 - 0.1 + lt * 0.08, rotX: 0.1, dist: 4.6, highlights: [
    { name: 'vta', color: '#ff8a1f', strength: 1.2 * clamp(lt / 1.0) }, { name: 'striatum', color: '#ff8a1f', strength: 1.0 * clamp(lt / 1.0) },
    { name: 'mpfc', color: '#2f6bff', strength: 0.8 * clamp((lt - 0.5) / 1.0) }, { name: 'tpj', color: '#2f6bff', strength: 0.7 * clamp((lt - 0.5) / 1.0) }], lineAlpha: 0.04, tint: '#9fb4ff', tintMix: 0.6 });
  drawGL(g, gl);
  const sy = (lt / d) * 1400 + 300;
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, sy - 60, 0, sy + 6); gr.addColorStop(0, 'rgba(80,200,255,0)'); gr.addColorStop(1, 'rgba(80,200,255,0.45)');
  g.fillStyle = gr; g.fillRect(0, sy - 60, W, 66); g.restore();
  // MRI-style overlay frame
  g.save(); g.strokeStyle = 'rgba(160,200,255,0.5)'; g.lineWidth = 3;
  for (const [x, y, sx, sy2] of [[90, 560, 1, 1], [930, 560, -1, 1], [90, 1380, 1, -1], [930, 1380, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy2 * 60); g.lineTo(x, y); g.lineTo(x + sx * 60, y); g.stroke(); }
  g.restore();
  textC(g, 'NEUROIMAGEN · fMRI', 510, 520, { size: 34, weight: 700, color: '#9fd8ff', alpha: clamp(lt / 0.4) });
  // legend
  g.save(); g.globalAlpha = clamp((lt - 0.6) / 0.5); g.font = `600 32px ${F_BODY}`; g.textBaseline = 'middle';
  g.fillStyle = '#ff8a1f'; g.fillRect(150, 1440, 30, 30); g.fillStyle = '#fff'; g.fillText('más actividad', 195, 1456);
  g.fillStyle = '#2f6bff'; g.fillRect(560, 1440, 30, 30); g.fillStyle = '#fff'; g.fillText('menos actividad', 605, 1456);
  g.restore();
});
shot(39.1, 41.78, (g, lt, d, t) => {
  bgSpace(g, t, [6, 10, 30], [20, 20, 60]);
  const gl = brainCam({ t, rotY: 0.55 + lt * 0.12, rotX: 0.25, dist: 4.7, highlights: [{ name: 'mpfc', color: '#3d7bff', strength: 1.1 }, { name: 'tpj', color: '#3d7bff', strength: 1.0 }], lineAlpha: 0.05 });
  drawGL(g, gl);
  const a = A.regionPos('mpfc'), b = A.regionPos('tpj', 1);
  label(g, a.x, a.y, 'Corteza prefrontal medial', clamp((lt - 0.2) / 0.6), { side: -1, dy: -250, len: 120, color: '#8fb0ff' });
  label(g, b.x, b.y, 'Unión temporoparietal', clamp((lt - 0.6) / 0.6), { side: 1, dy: 260, len: 100, color: '#8fb0ff' });
  textC(g, 'Regiones de evaluación social', 510, 1500, { size: 40, weight: 700, color: '#fff', alpha: clamp((lt - 0.9) / 0.5), stroke: 8 });
});
shot(41.78, 43.75, (g, lt, d, t) => {
  // idealisation vs realistic perception (animated wipe)
  const split = lerp(1080, 540, easeInOut(clamp(lt / 0.8)));
  drawPhoto(g, IMG.hug, { fx: 0.5, fy: 0.4, zoom: 1.15, filter: 'saturate(1.3) brightness(1.08)' });
  tintOverlay(g, '#ff9a5c', 0.35);
  g.save(); g.beginPath(); g.rect(split, 0, W - split, H); g.clip();
  drawPhoto(g, IMG.hug, { fx: 0.5, fy: 0.4, zoom: 1.15, filter: 'saturate(0.25) contrast(1.1) brightness(0.92)' });
  g.restore();
  g.save(); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 20; g.fillRect(split - 3, 0, 6, H); g.restore();
  const a = clamp((lt - 0.6) / 0.4);
  textC(g, 'IDEALIZACIÓN', 280, 560, { size: 44, weight: 900, font: F_TITLE, color: '#ffd27a', alpha: a, stroke: 8 });
  textC(g, 'PERCEPCIÓN', 760, 540, { size: 40, weight: 900, font: F_TITLE, color: '#e8ecff', alpha: a, stroke: 8 });
  textC(g, 'REALISTA', 760, 590, { size: 40, weight: 900, font: F_TITLE, color: '#e8ecff', alpha: a, stroke: 8 });
  vignette(g, 0.5);
});
shot(43.75, 45.72, (g, lt, d, t) => {
  bgSpace(g, t, [8, 16, 30], [10, 40, 40]);
  const gl = brainCam({ t, rotY: 0.3 + lt * 0.2, rotX: 0.15, dist: 4.9, highlights: [{ name: 'pfc', color: '#38f2c0', strength: 0.9 }], lineAlpha: 0.1 });
  drawGL(g, gl);
  // checkmark
  const k = clamp((lt - 0.4) / 0.6);
  g.save(); g.strokeStyle = '#38f2c0'; g.lineWidth = 16; g.lineCap = 'round'; g.shadowColor = '#38f2c0'; g.shadowBlur = 30;
  g.beginPath(); const p1 = [420, 1470], p2 = [490, 1540], p3 = [620, 1400];
  g.moveTo(...p1); const k1 = clamp(k * 2), k2 = clamp(k * 2 - 1);
  g.lineTo(lerp(p1[0], p2[0], k1), lerp(p1[1], p2[1], k1)); if (k2 > 0) g.lineTo(lerp(p2[0], p3[0], k2), lerp(p2[1], p3[1], k2)); g.stroke(); g.restore();
  textC(g, 'La capacidad de razonar sigue ahí', 510, 520, { size: 42, weight: 800, color: '#bffff0', alpha: clamp((lt - 0.2) / 0.5), stroke: 8 });
});

// --- 5. ATTACHMENT ---
shot(45.72, 48.2, (g, lt, d, t) => {
  const z = 1.08 + 0.1 * easeInOut(lt / d);
  drawPhoto(g, IMG.hug, { fx: 0.47, fy: 0.42, zoom: z, filter: 'contrast(1.06) saturate(1.12)' });
  tintOverlay(g, '#ff8a5c', 0.15);
  vignette(g, 0.45);
});
shot(48.2, 51.52, (g, lt, d, t) => {
  const z = 1.55 + 0.12 * lt / d;
  drawPhoto(g, IMG.hug, { fx: 0.43, fy: 0.36, zoom: z, filter: 'contrast(1.05) saturate(1.1) brightness(0.8)' });
  tintOverlay(g, '#5a2cff', 0.25);
  // neural connections growing between them
  const rng = mulberry32(41); const nodes = [];
  for (let i = 0; i < 46; i++) nodes.push([120 + rng() * 840, 520 + rng() * 1000]);
  const k = clamp(lt / (d - 0.4));
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 2.5;
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const dd = Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1]);
    if (dd > 260) continue;
    const th = (i * 7 + j * 3) % 46 / 46;
    if (th > k) continue;
    const a = clamp((k - th) * 4) * 0.55;
    g.strokeStyle = `rgba(255,150,210,${a})`; g.beginPath(); g.moveTo(...nodes[i]); g.lineTo(...nodes[j]); g.stroke();
  }
  nodes.forEach((n, i) => glowCircle(g, n[0], n[1], 22, 'rgba(255,160,220,A)', clamp(k * 3 - i / 20)));
  g.restore();
});
shot(51.52, 54.0, (g, lt, d, t) => {
  bgSpace(g, t, [30, 8, 36], [50, 10, 40]);
  oxytocinMolecule(g, 470, 690, 1.0, lt / 1.6, t);
  textC(g, 'OXITOCINA', 510, 1430, { size: 64, weight: 900, font: F_TITLE, color: '#ff8cc0', alpha: clamp((lt - 0.4) / 0.5), stroke: 10 });
  textC(g, 'Péptido de 9 aminoácidos', 510, 1500, { size: 34, weight: 600, color: '#fff', alpha: clamp((lt - 0.7) / 0.5) });
});
shot(54.0, 56.3, (g, lt, d, t) => {
  bgSpace(g, t, [16, 10, 36], [30, 20, 60]);
  // oxytocin = one node among many systems
  const items = [['Oxitocina', C.magenta], ['Vasopresina', '#c88bff'], ['Dopamina', C.gold], ['Opioides endógenos', '#ff9a5c'], ['Memoria', '#7fd1ff'], ['Corteza prefrontal', '#38f2c0'], ['Regulación emocional', '#9fb4ff']];
  const cx = 510, cy = 860, R = 300;
  const pos = items.map((it, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / items.length + Math.sin(t * 0.3) * 0.03; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R * 1.05]; });
  const k = clamp(lt / 1.4);
  g.save(); g.lineWidth = 3;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const th = ((i + j) % items.length) / items.length;
    const a = clamp((k - th * 0.8) * 3) * 0.35;
    g.strokeStyle = `rgba(200,180,255,${a})`; g.beginPath(); g.moveTo(...pos[i]); g.lineTo(...pos[j]); g.stroke();
  }
  g.restore();
  glowCircle(g, cx, cy, 200, 'rgba(160,120,255,A)', 0.35 * k);
  textC(g, 'APEGO', cx, cy, { size: 54, weight: 900, font: F_TITLE, color: '#fff', alpha: k });
  items.forEach((it, i) => {
    const a = clamp((lt - 0.15 - i * 0.12) / 0.35);
    const [x, y] = pos[i];
    g.save(); g.globalAlpha = a; g.font = `700 ${i === 0 ? 38 : 32}px ${F_BODY}`;
    const tw = g.measureText(it[0]).width;
    g.fillStyle = 'rgba(6,8,20,0.85)'; g.strokeStyle = it[1]; g.lineWidth = i === 0 ? 5 : 3; g.shadowColor = it[1]; g.shadowBlur = i === 0 ? 30 : 12;
    roundRect(g, x - tw / 2 - 22, y - 34, tw + 44, 68, 34); g.fill(); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it[0], x, y + 1); g.restore();
  });
  textC(g, 'Muchos sistemas, no una sola hormona', 510, 1480, { size: 38, weight: 800, color: C.yellow, alpha: clamp((lt - 1.0) / 0.5), stroke: 8 });
});
shot(56.3, 58.42, (g, lt, d, t) => {
  bgSpace(g, t, [30, 10, 40], [60, 20, 50]);
  const gl = brainCam({ t, rotY: 0.75 + lt * 0.25, rotX: 0.2, dist: 4.6, highlights: [{ name: 'hypo', color: C.magenta, strength: 1.4 }, { name: 'striatum', color: C.gold, strength: 0.9 }, { name: 'pfc', color: '#38f2c0', strength: 0.6 }, { name: 'hippo', color: '#7fd1ff', strength: 0.8 }], lineAlpha: 0.22 });
  drawGL(g, gl);
  const a = A.regionPos('hypo');
  label(g, a.x, a.y, 'Hipotálamo', clamp((lt - 0.3) / 0.6), { side: 1, dy: 240, len: 120, color: '#ff8cc0', sub: 'produce oxitocina' });
});

// --- 6. LOSS ---
const SPLIT_T = 58.42;
function crackPath(g, x0, k) {
  const rng = mulberry32(77); g.beginPath(); g.moveTo(x0, 0);
  for (let y = 0; y <= H; y += 80) g.lineTo(x0 + (rng() - 0.5) * 70, y);
}
shot(SPLIT_T, 61.0, (g, lt, d, t) => {
  const k = easeInOut(clamp((lt - 0.35) / 1.8));
  const gap = k * 180;
  const desat = clamp(lt / 1.2);
  const filt = `saturate(${lerp(1.1, 0.25, desat).toFixed(2)}) brightness(${lerp(1, 0.75, desat).toFixed(2)}) contrast(1.1)`;
  g.fillStyle = '#03040a'; g.fillRect(0, 0, W, H);
  const xs = 560;
  for (const side of [-1, 1]) {
    g.save();
    g.beginPath();
    if (side < 0) { g.moveTo(0, 0); const rng = mulberry32(77); for (let y = 0; y <= H; y += 80) g.lineTo(xs + (rng() - 0.5) * 70, y); g.lineTo(0, H); }
    else { g.moveTo(W, 0); const rng = mulberry32(77); for (let y = 0; y <= H; y += 80) g.lineTo(xs + (rng() - 0.5) * 70, y); g.lineTo(W, H); }
    g.closePath(); g.translate(side * gap, side * k * 20); g.rotate(side * k * 0.02);
    g.clip();
    drawPhoto(g, IMG.hug, { fx: 0.47, fy: 0.42, zoom: 1.12, filter: filt });
    tintOverlay(g, '#1b3cff', 0.35 * desat);
    g.restore();
  }
  // crack flash
  const f = clamp(1 - Math.abs(lt - 0.35) / 0.2);
  if (f > 0) { g.save(); g.strokeStyle = `rgba(255,255,255,${f})`; g.lineWidth = 6; g.shadowColor = '#fff'; g.shadowBlur = 30; crackPath(g, xs, 1); g.stroke(); g.restore(); }
  rain(g, t, 0.6 * desat);
  vignette(g, 0.7);
});
function rain(g, t, a) {
  if (a <= 0) return;
  const rng = mulberry32(13);
  g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(180,200,255,0.5)'; g.lineWidth = 2;
  for (let i = 0; i < 160; i++) { const x = rng() * W, sp = 1400 + rng() * 900, y = (rng() * H + t * sp) % (H + 200) - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 50); g.stroke(); }
  g.restore();
}
shot(61.0, 63.0, (g, lt, d, t) => {
  // one half alone, cold
  const z = 1.6 + 0.08 * lt / d;
  drawPhoto(g, IMG.hug, { fx: 0.58, fy: 0.42, zoom: z, filter: 'saturate(0.15) brightness(0.65) contrast(1.15) blur(1px)' });
  tintOverlay(g, '#1b3cff', 0.45);
  // the other person fades out
  rain(g, t, 0.7);
  vignette(g, 0.8);
});
shot(63.0, 65.95, (g, lt, d, t) => {
  bgSpace(g, t, [6, 10, 30], [10, 10, 40]);
  const gl = brainCam({ t, rotY: Math.PI / 2 - 0.5 + lt * 0.12, rotX: 0.3, dist: 4.5, highlights: [{ name: 'acc', color: '#ff4060', strength: 1.3 * clamp(lt / 0.8) }, { name: 'insula', color: '#ff4060', strength: 1.1 * clamp((lt - 0.4) / 0.8) }], lineAlpha: 0.05, tint: '#7f9cff', tintMix: 0.7 });
  drawGL(g, gl);
  const a = A.regionPos('acc'), b = A.regionPos('insula', 1);
  label(g, a.x, a.y, 'Corteza cingulada anterior', clamp((lt - 0.3) / 0.6), { side: -1, dy: -260, len: 100, color: '#ff8090' });
  label(g, b.x, b.y, 'Ínsula', clamp((lt - 0.8) / 0.6), { side: 1, dy: 240, len: 120, color: '#ff8090' });
});
shot(65.95, 69.58, (g, lt, d, t) => {
  bgSpace(g, t, [30, 6, 16], [10, 10, 40]);
  const gl = brainCam({ t, rotY: lt * 0.25 + 0.4, rotX: 0.15, dist: 4.9, highlights: [{ name: 'acc', color: '#ff3b4f', strength: 1.2 }, { name: 'insula', color: '#ff3b4f', strength: 1.0 }], lineAlpha: 0.05, tint: '#ff5070', tintMix: 0.35, pulse: 0.3 * Math.exp(-((lt * 1.2) % 1) * 5) });
  drawGL(g, gl, { bloom: 1.0 });
  // distress waveform
  ecg(g, t, { y: 1500, hr: 64, color: '#ff4060', alpha: 0.6, amp: 70 });
});
shot(69.58, 73.9, (g, lt, d, t) => {
  bgSpace(g, t, [16, 8, 30], [30, 10, 40]);
  // Venn diagram: related, not identical
  const k = easeOut(clamp(lt / 0.9));
  const off = lerp(300, 150, k);
  const cy = 800, r = 235;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, col] of [[510 - off, 'rgba(255,59,79,'], [510 + off, 'rgba(61,123,255,']]) {
    g.fillStyle = col + '0.28)'; g.strokeStyle = col + '0.95)'; g.lineWidth = 5; g.shadowColor = col + '1)'; g.shadowBlur = 30;
    g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.restore();
  textC(g, 'Dolor', 510 - off - 90, cy - 30, { size: 46, weight: 800, alpha: k });
  textC(g, 'físico', 510 - off - 90, cy + 25, { size: 46, weight: 800, alpha: k });
  textC(g, 'Dolor', 510 + off + 90, cy - 30, { size: 46, weight: 800, alpha: k });
  textC(g, 'social', 510 + off + 90, cy + 25, { size: 46, weight: 800, alpha: k });
  const a2 = clamp((lt - 1.2) / 0.5);
  textC(g, 'Mecanismos', 510, cy - 22, { size: 34, weight: 800, color: C.yellow, alpha: a2 });
  textC(g, 'compartidos', 510, cy + 18, { size: 34, weight: 800, color: C.yellow, alpha: a2 });
  const a3 = clamp((lt - 2.0) / 0.5);
  g.save(); g.globalAlpha = a3; g.fillStyle = 'rgba(6,8,20,0.85)'; roundRect(g, 150, 1075, 720, 92, 46); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 2; g.stroke(); g.restore();
  textC(g, 'Relacionados, pero NO idénticos', 510, 1121, { size: 40, weight: 800, alpha: a3 });
});

// --- 7. CLOSING ---
shot(73.9, 77.08, (g, lt, d, t) => {
  bgSpace(g, t, [20, 10, 40], [50, 20, 40]);
  // butterflies fly into the brain and become signals
  const k = clamp((lt - 0.6) / 2.2);
  const gl = brainCam({ t, rotY: 0.7 + lt * 0.3, rotX: 0.18, dist: 4.8, lineAlpha: 0.1 + 0.15 * k, alpha: 0.4 + 0.6 * k, highlights: [{ name: 'striatum', color: C.gold, strength: k }] });
  drawGL(g, gl);
  g.save(); g.globalAlpha = 1 - k;
  drawButterflies(g, t, { cx: 540, cy: lerp(1300, 960, easeIn(k)), spread: lerp(380, 40, k), n: 12, scale: lerp(1.3, 0.3, k), alpha: 1 - k * 0.8, seed: 9 });
  g.restore();
});
shot(77.08, 81.27, (g, lt, d, t) => {
  bgSpace(g, t, [16, 12, 40], [40, 20, 50]);
  const gl = brainCam({ t, rotY: 0.55 + lt * 0.18, rotX: 0.2, dist: 4.6, lineAlpha: 0.2, highlights: [
    { name: 'amyg', color: C.magenta, strength: clamp((lt - 0.0) / 0.5) * 1.3 },
    { name: 'hippo', color: '#7fd1ff', strength: clamp((lt - 0.7) / 0.5) * 1.1 },
    { name: 'vta', color: C.gold, strength: clamp((lt - 1.4) / 0.5) * 1.4 },
    { name: 'mpfc', color: '#38f2c0', strength: clamp((lt - 2.1) / 0.5) * 0.9 }] });
  drawGL(g, gl);
  const L = [['amyg', 'Emociones', 'Amígdala', C.magenta, -1, -300, 0.0], ['hippo', 'Recuerdos', 'Hipocampo', '#7fd1ff', 1, 300, 0.7], ['vta', 'Motivación', 'Sistema de recompensa', C.gold, -1, 330, 1.4], ['mpfc', 'Vínculos sociales', 'Corteza prefrontal', '#38f2c0', 1, -330, 2.1]];
  for (const [r, txt, sub, col, side, dy, t0] of L) {
    const p = A.regionPos(r, side > 0 ? 1 : -1);
    label(g, p.x, p.y, txt, clamp((lt - t0) / 0.5), { side, dy, len: 110, color: col, sub, size: 38 });
  }
});
shot(81.27, 83.16, (g, lt, d, t) => {
  bgSpace(g, t, [30, 12, 40], [60, 20, 50]);
  const k = clamp(lt / d);
  const gl = brainCam({ t, rotY: lerp(1.2, 0.15, easeInOut(k)), rotX: lerp(0.2, 0, k), dist: lerp(4.6, 4.2, k), lineAlpha: 0.15, tint: '#ff7ab8', tintMix: 0.5 * k, pulse: 0.2 * k, highlights: [{ name: 'striatum', color: C.magenta, strength: 0.6 }] });
  drawGL(g, gl);
});
shot(83.16, 86.55, (g, lt, d, t) => {
  bgSpace(g, t, [40, 12, 30], [60, 25, 20]);
  const k = easeInOut(clamp(lt / 1.6));
  const gl = brainCam({ t, rotY: lerp(0.15, 0, k), rotX: 0, dist: lerp(4.2, 3.35, k), morph: k, lineAlpha: 0.1, tint: '#ffb0d0', tintMix: 0.5 + 0.5 * k, size: 17 });
  const ph = clamp((lt - 1.7) / 1.2);
  if (ph > 0) {
    drawPhoto(g, IMG.hug, { fx: 0.455, fy: 0.42, zoom: 1.0 + 0.04 * lt, filter: 'saturate(1.15) contrast(1.05)', alpha: easeInOut(ph) * 0.95 });
    tintOverlay(g, '#ff8a5c', 0.2 * ph);
  }
  drawGL(g, gl, { alpha: 1 - ph * 0.88, bloom: 1.0 });
  vignette(g, 0.5);
});
shot(86.55, 90.01, (g, lt, d, t) => {
  // CTA card
  drawPhoto(g, IMG.hug, { fx: 0.455, fy: 0.42, zoom: 1.14 + 0.03 * lt, filter: `blur(${(6 * clamp(lt / 0.6)).toFixed(1)}px) brightness(0.45) saturate(1.1)` });
  tintOverlay(g, '#3b1060', 0.4);
  const lines = ['¿Quieres saber', 'por qué es tan', 'difícil *olvidar*', 'a alguien?'];
  const words = WORDS.filter((w) => w.s >= 86.5);
  g.save(); g.font = `900 92px ${F_TITLE}`; g.textBaseline = 'middle'; g.textAlign = 'left';
  let wi = 0;
  lines.forEach((ln, i) => {
    const parts = ln.split(' ');
    const widths = parts.map((p) => g.measureText(p.replace(/\*/g, '')).width);
    const space = g.measureText(' ').width;
    const tw = widths.reduce((a, b) => a + b, 0) + space * (parts.length - 1);
    let x = 510 - tw / 2; const y = 760 + i * 112;
    parts.forEach((p, j) => {
      const w = words[wi++];
      const ws = w ? w.s : 86.6 + wi * 0.25;
      const a = clamp((t - ws + 0.05) / 0.15);
      const key = p.includes('*');
      g.save(); g.globalAlpha = 0.25 + 0.75 * a; g.translate(0, (1 - a) * 18);
      g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.strokeText(p.replace(/\*/g, ''), x, y);
      g.fillStyle = key ? C.yellow : '#fff'; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 20; g.fillText(p.replace(/\*/g, ''), x, y);
      g.restore();
      x += widths[j] + space;
    });
  });
  g.restore();
  // heartbeat line under the question
  ecg(g, t, { y: 1300, hr: 66, color: C.magenta, alpha: clamp((lt - 1.2) / 0.5), x0: 160, x1: 860, amp: 60 });
});

// ---------------- frame compositor ----------------
const GLITCH = [4.42, 8.2, 19.72, 31.12, 58.42, 73.9];
const PUNCH = new Set(S.map((s) => s.a));
export function renderFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sh = S.find((s) => t >= s.a && t < s.b) || S[S.length - 1];
  const lt = t - sh.a, d = sh.b - sh.a;
  // punch-in on every cut
  const pk = 1 - easeOut(clamp(lt / 0.35));
  ctx.save();
  if (pk > 0 && sh.a > 0.01) { const s = 1 + 0.045 * pk; ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2); }
  sh.fn(ctx, lt, d, t);
  ctx.restore();
  // glitch / chromatic split on selected cuts
  const gt = GLITCH.find((x) => t >= x && t < x + 0.12);
  if (gt !== undefined) {
    tmpG.clearRect(0, 0, W, H); tmpG.drawImage(cv, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35;
    ctx.drawImage(tmpC, 14, 0); ctx.drawImage(tmpC, -14, 0); ctx.restore();
  }
  // titles + subtitles
  for (const T of TITLES) drawTitle(ctx, T, t);
  drawSubtitles(ctx, t);
  // finishing: grain + vignette + fade in/out
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.16;
  ctx.drawImage(GRAIN[Math.floor(t * FPS) % GRAIN.length], 0, 0, W, H); ctx.restore();
  vignette(ctx, 0.35);
  const fo = clamp((t - 89.55) / 0.45);
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}

// SFX cue sheet for the audio mixer (single source of truth with the visuals)
function cueSheet() {
  const cues = [];
  // shot-cut whooshes (skip cuts that get special SFX)
  const special = new Set([4.42, 16.1, SPLIT_T, 83.16, 86.55]);
  S.forEach((s, i) => { if (i > 0 && !special.has(s.a)) cues.push({ t: s.a - 0.18, type: 'whoosh', gain: 0.3 }); });
  // hook heartbeat (72 bpm) under title
  for (let k = 0; k < 5; k++) cues.push({ t: 0.05 + k * 60 / 72, type: 'heartbeat', gain: 0.95 });
  cues.push({ t: 2.6, type: 'riser', dur: 1.82, gain: 0.35 });
  cues.push({ t: 4.42, type: 'impact', gain: 0.9 });
  cues.push({ t: 16.1 + 0.45, type: 'ping', gain: 0.75 });
  // label blips
  [[8.7], [10.6], [11.1], [36.9], [39.3], [39.7], [56.6], [63.3], [63.8], [77.1], [77.8], [78.5], [79.2]].forEach(([x]) => cues.push({ t: x, type: 'blip', gain: 0.35 }));
  // accelerating heart (synced with the 3D heart's beat phase)
  { let ph = 0, lt = 0; const dt = 1 / 1000; let last = -1;
    while (lt < HEART_T1 - HEART_T0) { const hr = heartHR(lt); ph += hr / 60 * dt; lt += dt; const b = Math.floor(ph); if (b !== last) { if (last >= 0 || true) cues.push({ t: HEART_T0 + lt, type: 'heartbeat', gain: 1.0 }); last = b; } } }
  cues.push({ t: SPLIT_T + 0.3, type: 'crack', gain: 0.85 });
  cues.push({ t: SPLIT_T + 0.3, type: 'boom', gain: 0.9 });
  cues.push({ t: SPLIT_T, type: 'rain', dur: 5.0, gain: 0.09 });
  cues.push({ t: 83.16, type: 'shimmer', gain: 0.6 });
  cues.push({ t: 86.55, type: 'impact_soft', gain: 0.6 });
  for (let k = 0; k < 4; k++) cues.push({ t: 87.0 + k * 60 / 66, type: 'heartbeat', gain: 0.75 });
  return cues.sort((a, b) => a.t - b.t);
}

export async function init() {
  await Promise.all([loadImg('eye', '../assets/hd/eye.jpg'), loadImg('phone', '../assets/hd/phone.jpg'), loadImg('hug', '../assets/hd/hug.jpg')]);
  WORDS = await (await fetch('../build/words.json')).json();
  await document.fonts.load(`900 80px "Inter Display"`); await document.fonts.load(`800 60px Inter`); await document.fonts.load(`600 30px Inter`); await document.fonts.load(`700 30px Inter`);
  buildGrain(); buildChunks();
  window.CUES = cueSheet();
  window.SHOTS = S.map((s) => [s.a, s.b]);
  window.renderFrame = renderFrame;
  window.ready = true;
}
init();
