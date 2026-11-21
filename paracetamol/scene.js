// ¿Cómo se fabrica el paracetamol desde cero? — composición animada determinista.
// window.render(t) dibuja el fotograma del segundo t (0..180).
const W = 1920, H = 1080, TOTAL = 180;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = t => 1 - Math.pow(1 - t, 3);
const seg = (t, a, b) => ease(clamp((t - a) / (b - a)));
const sego = (t, a, b) => eo(clamp((t - a) / (b - a)));
const win = (t, a, b, f = 0.5) => clamp((t - a) / f) * clamp((b - t) / f);
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function hexRgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function shade(hex, f) {
  const c = hexRgb(hex).map(v => (f < 0 ? v * (1 + f) : v + (255 - v) * f));
  return `rgb(${c.map(Math.round).join(',')})`;
}
function rgba(hex, a) { const c = hexRgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

const ACC = '#38d6ff';   // cian
const AMB = '#ffb547';   // ámbar
const PINK = '#ff6fa8';
const GRN = '#4ef0a0';
const INK = '#e9f1ff';
const DIM = '#8aa0c2';

function text(str, x, y, o = {}) {
  const { size = 40, weight = 500, color = INK, align = 'left', alpha = 1, font = 'Inter', base = 'alphabetic', spacing = 0, shadow = 0 } = o;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (spacing) ctx.letterSpacing = spacing + 'px';
  if (shadow) { ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = shadow; }
  ctx.fillText(str, x, y);
  ctx.restore();
}
function measure(str, size, weight = 500, font = 'Inter') { ctx.font = `${weight} ${size}px ${font}`; return ctx.measureText(str).width; }
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function line(ax, ay, bx, by) { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
function glowDot(x, y, r, col, a) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function pill(str, x, y, o = {}) {
  const { size = 26, color = ACC, alpha = 1, fill = 'rgba(8,20,40,0.75)', icon = '' } = o;
  if (alpha <= 0.001) return 0;
  const label = icon ? icon + '  ' + str : str;
  const w = measure(label, size, 600) + size * 1.4, h = size * 1.9;
  ctx.save(); ctx.globalAlpha = alpha;
  rrect(x, y - h / 2, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = rgba(color, 0.9); ctx.stroke();
  ctx.restore();
  text(label, x + size * 0.7, y + size * 0.36, { size, weight: 600, color, alpha });
  return w;
}

// ---------- fondo ----------
function background(t, tint = '#0b2546') {
  const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 50, W * 0.5, H * 0.5, W * 0.75);
  g.addColorStop(0, tint); g.addColorStop(0.55, '#06142a'); g.addColorStop(1, '#02060f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // rejilla hexagonal tenue
  ctx.save(); ctx.strokeStyle = 'rgba(80,160,255,0.045)'; ctx.lineWidth = 1;
  const s = 46, hh = s * Math.sqrt(3) / 2, off = (t * 6) % (hh * 2);
  for (let row = -1; row < H / hh + 2; row++) {
    for (let col = -1; col < W / (s * 3) + 2; col++) {
      const cx = col * s * 3 + (row % 2 ? s * 1.5 : 0), cy = row * hh - off;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.lineTo(cx + s * Math.cos(a), cy + s * Math.sin(a)); }
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.restore();
  // partículas flotantes
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) {
    const sp = 8 + rnd(i * 3) * 22;
    const x = (rnd(i) * W + t * sp * (rnd(i * 7) - 0.5) * 2 + W) % W;
    const y = (rnd(i * 5) * H - t * sp + H * 10) % H;
    const tw = 0.5 + 0.5 * Math.sin(t * (0.8 + rnd(i * 11)) + i);
    glowDot(x, y, 2 + rnd(i * 13) * 5, i % 4 ? ACC : '#7aa8ff', 0.12 + 0.18 * tw);
  }
  ctx.restore();
}
function vignette() {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// ---------- moléculas ----------
const COL = { C: '#727b8f', H: '#eef2f7', N: '#3f7dff', O: '#ff4848' };
const RAD = { C: 0.36, H: 0.22, N: 0.37, O: 0.37 };
const AT = (el, x, y, z = 0) => ({ el, x, y, z, a: 1 });

function ringAtoms() {
  return {
    c1: AT('C', 0, 1.4), c2: AT('C', 1.212, 0.7), c3: AT('C', 1.212, -0.7), c4: AT('C', 0, -1.4),
    c5: AT('C', -1.212, -0.7), c6: AT('C', -1.212, 0.7),
    h2: AT('H', 2.16, 1.25), h3: AT('H', 2.16, -1.25), h5: AT('H', -2.16, -1.25), h6: AT('H', -2.16, 1.25),
    o1: AT('O', 0, 2.76), ho: AT('H', 0.85, 3.3), n: AT('N', 0, -2.8), hn: AT('H', -0.88, -3.3),
  };
}
const RING_B = [['c1', 'c2', 2], ['c2', 'c3', 1], ['c3', 'c4', 2], ['c4', 'c5', 1], ['c5', 'c6', 2], ['c6', 'c1', 1],
  ['c2', 'h2', 1], ['c3', 'h3', 1], ['c5', 'h5', 1], ['c6', 'h6', 1], ['c1', 'o1', 1], ['o1', 'ho', 1], ['c4', 'n', 1], ['n', 'hn', 1]];
function acetylAtoms() {
  return { cc: AT('C', 1.2, -3.5), oc: AT('O', 2.35, -2.95), cm: AT('C', 1.2, -5.0),
    hm1: AT('H', 0.35, -5.45, 0.6), hm2: AT('H', 2.05, -5.45, 0.6), hm3: AT('H', 1.2, -5.4, -1.0) };
}
const ACETYL_B = [['n', 'cc', 1], ['cc', 'oc', 2], ['cc', 'cm', 1], ['cm', 'hm1', 1], ['cm', 'hm2', 1], ['cm', 'hm3', 1]];
const GROUPS = {
  ring: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
  oh: ['o1', 'ho'],
  amide: ['n', 'hn', 'cc', 'oc'],
  acetyl: ['cc', 'oc', 'cm', 'hm1', 'hm2', 'hm3'],
};
// q = 0 → paracetamol, q = 1 → 4-aminofenol
function paraMol(q = 0, dy = 1.1, dx = -0.6) {
  const at = { ...ringAtoms(), ...acetylAtoms(), hb: AT('H', 0.88, -3.3) };
  for (const k of GROUPS.acetyl) at[k].a = 1 - q;
  at.hb.a = q;
  for (const k in at) { at[k].y += dy; at[k].x += dx; }
  return { atoms: at, bonds: [...RING_B, ...ACETYL_B, ['n', 'hb', 1]] };
}

function project(M, o) {
  const { cx, cy, s, ry = 0, rx = 0 } = o;
  const cyR = Math.cos(ry), syR = Math.sin(ry), cxR = Math.cos(rx), sxR = Math.sin(rx);
  const P = {};
  for (const id in M.atoms) {
    const a = M.atoms[id];
    const x = a.x, y = a.y, z = a.z || 0;
    const x1 = x * cyR + z * syR, z1 = -x * syR + z * cyR;
    const y1 = y * cxR - z1 * sxR, z2 = y * sxR + z1 * cxR;
    const k = 14 / (14 + z2);
    P[id] = { x: cx + x1 * s * k, y: cy - y1 * s * k, z: z2, k, a };
  }
  return P;
}
function sphere(x, y, r, col, alpha) {
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r);
  g.addColorStop(0, shade(col, 0.75)); g.addColorStop(0.35, col); g.addColorStop(1, shade(col, -0.7));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function bond(A, B, order, alpha, s) {
  const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const w = 0.12 * s * (A.k + B.k) / 2;
  const offs = order === 2 ? [-w * 0.75, w * 0.75] : [0];
  ctx.globalAlpha = alpha; ctx.lineCap = 'round';
  for (const off of offs) {
    const ax = A.x + nx * off, ay = A.y + ny * off, bx = B.x + nx * off, by = B.y + ny * off;
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    ctx.lineWidth = order === 2 ? w * 0.6 : w;
    ctx.strokeStyle = shade(COL[A.a.el], -0.25); line(ax, ay, mx, my);
    ctx.strokeStyle = shade(COL[B.a.el], -0.25); line(mx, my, bx, by);
    ctx.lineWidth *= 0.3; ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    line(ax - nx * w * 0.15, ay - ny * w * 0.15, bx - nx * w * 0.15, by - ny * w * 0.15);
  }
}
function drawMol(M, o) {
  const { s, alpha = 1, hl = [], pulse = {} } = o;
  const P = project(M, o);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const h of hl) {
    if (h.amt <= 0) continue;
    for (const id of h.ids) {
      const p = P[id]; if (!p || p.a.a <= 0.05) continue;
      glowDot(p.x, p.y, s * 1.25 * p.k, h.color, 0.5 * h.amt * alpha * p.a.a);
    }
  }
  for (const el in pulse) {
    if (pulse[el] <= 0) continue;
    for (const id in P) if (P[id].a.el === el) glowDot(P[id].x, P[id].y, s * 0.9 * P[id].k, COL[el] === '#727b8f' ? '#b8c4dd' : COL[el], 0.6 * pulse[el] * alpha * P[id].a.a);
  }
  ctx.restore();
  ctx.save();
  const D = [];
  for (const b of M.bonds) {
    const A = P[b[0]], B = P[b[1]]; if (!A || !B) continue;
    const ba = (b[3] ?? 1) * Math.min(A.a.a, B.a.a);
    if (ba <= 0.01) continue;
    D.push({ z: (A.z + B.z) / 2 + 0.05, f: () => bond(A, B, b[2], ba * alpha, s) });
  }
  for (const id in P) {
    const p = P[id]; if (p.a.a <= 0.01) continue;
    D.push({ z: p.z, f: () => sphere(p.x, p.y, RAD[p.a.el] * s * p.k * (p.a.sc || 1), COL[p.a.el], p.a.a * alpha) });
  }
  D.sort((u, v) => v.z - u.z);
  for (const d of D) d.f();
  ctx.restore();
  return P;
}
function centroid(P, ids) {
  let x = 0, y = 0, n = 0;
  for (const id of ids) if (P[id]) { x += P[id].x; y += P[id].y; n++; }
  return { x: x / n, y: y / n };
}
function callout(from, to, label, color, alpha, size = 30) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]); line(from.x, from.y, to.x, to.y); ctx.setLineDash([]);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(from.x, from.y, 6, 0, 7); ctx.fill();
  ctx.restore();
  pill(label, to.x, to.y, { color, alpha, size });
}

// ---------- tableta 3D ----------
function tablet(cx, cy, R, phi, theta, alpha = 1, glow = 0) {
  if (alpha <= 0) return;
  const c = Math.cos(phi), sn = Math.sin(phi);
  const ry = R * Math.abs(c), T = R * 0.36 * Math.abs(sn);
  ctx.save(); ctx.globalAlpha = alpha;
  if (glow > 0) { ctx.globalCompositeOperation = 'lighter'; glowDot(cx, cy, R * 1.9, ACC, 0.25 * glow); ctx.globalCompositeOperation = 'source-over'; }
  // sombra
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.95 + T, R * 0.9, R * 0.12, 0, 0, 7); ctx.fill();
  // canto
  const gs = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
  gs.addColorStop(0, '#8d97a8'); gs.addColorStop(0.45, '#e8edf5'); gs.addColorStop(1, '#7c8697');
  ctx.fillStyle = gs;
  ctx.beginPath(); ctx.ellipse(cx, cy + T, R, ry, 0, 0, Math.PI); ctx.lineTo(cx - R, cy); ctx.ellipse(cx, cy, R, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
  // cara superior
  const gf = ctx.createRadialGradient(cx - R * 0.35, cy - ry * 0.5, R * 0.05, cx, cy, R * 1.05);
  gf.addColorStop(0, '#ffffff'); gf.addColorStop(0.6, '#eef2f8'); gf.addColorStop(1, '#bcc6d6');
  ctx.fillStyle = gf; ctx.beginPath(); ctx.ellipse(cx, cy, R, ry, 0, 0, 7); ctx.fill();
  // ranura
  const ax = Math.cos(theta) * R * 0.92, ay = Math.sin(theta) * ry * 0.92;
  ctx.strokeStyle = 'rgba(120,135,160,0.75)'; ctx.lineWidth = R * 0.045; ctx.lineCap = 'round';
  line(cx - ax, cy - ay, cx + ax, cy + ay);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = R * 0.015;
  line(cx - ax, cy - ay + R * 0.025, cx + ax, cy + ay + R * 0.025);
  // brillo especular
  ctx.globalCompositeOperation = 'lighter';
  glowDot(cx - R * 0.4, cy - ry * 0.45, R * 0.5, '#ffffff', 0.25);
  ctx.restore();
}
function tabletPoint(i, cx, cy, R, phi) {
  const r = Math.sqrt(rnd(i * 17 + 1)) * R, a = rnd(i * 29 + 3) * Math.PI * 2;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) * Math.abs(Math.cos(phi)) };
}
// partículas tableta ↔ molécula (p: 0 tableta, 1 molécula)
function morphParticles(P, ids, cx, cy, R, phi, p, alpha) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const N = 260;
  for (let i = 0; i < N; i++) {
    const src = tabletPoint(i, cx, cy, R, phi);
    const id = ids[i % ids.length], tp = P[id];
    const jit = (1 - p) * 40;
    const dl = rnd(i * 41) * 0.35;
    const q = ease(clamp((p - dl * 0.5) / (1 - dl * 0.5)));
    const bx = lerp(src.x, tp.x, q) + Math.sin(i * 3.1 + p * 9) * jit * Math.sin(Math.PI * q);
    const by = lerp(src.y, tp.y, q) + Math.cos(i * 2.3 + p * 7) * jit * Math.sin(Math.PI * q) - Math.sin(Math.PI * q) * 60 * rnd(i * 5);
    const col = q < 0.5 ? '#dff4ff' : (tp.a.el === 'C' ? '#aeb9d0' : COL[tp.a.el]);
    glowDot(bx, by, 6 + 8 * Math.sin(Math.PI * q), col, 0.55 * alpha);
  }
  ctx.restore();
}

// ---------- subtítulos y escenas ----------
const SCENES = [
  { start: 0, dur: 25, narr: 2.0, name: 'Introducción', subs: [
    [0.0, 4.3, '¿Alguna vez te has preguntado cómo se fabrica una pastilla de paracetamol?'],
    [4.45, 8.7, 'Ese pequeño comprimido que utilizamos para aliviar el dolor y reducir la fiebre'],
    [9.1, 14.6, 'es el resultado de una serie de procesos químicos y farmacéuticos cuidadosamente controlados.'],
    [15.2, 21.8, 'Hoy descubriremos cómo se transforma una sustancia química en uno de los medicamentos más utilizados del mundo.'],
  ] },
  { start: 25, dur: 30, narr: 1.5, name: 'Conociendo la molécula', subs: [
    [0.0, 3.6, 'El paracetamol, también conocido como acetaminofén,'],
    [3.7, 8.9, 'tiene la fórmula molecular C₈H₉NO₂.'],
    [9.4, 11.6, 'Su estructura contiene un anillo aromático,'],
    [11.8, 14.0, 'un grupo hidroxilo y un grupo amida.'],
    [14.6, 17.1, 'Pero ¿cómo podemos construir esta molécula?'],
    [17.6, 21.2, 'Una de las rutas industriales conocidas utiliza como precursor'],
    [21.2, 23.7, 'una sustancia llamada para-aminofenol,'],
    [24.1, 26.8, 'también conocida como 4-aminofenol.'],
  ] },
  { start: 55, dur: 33, narr: 2.0, name: 'La reacción química', subs: [
    [0.0, 2.5, 'Aquí comienza la transformación química.'],
    [2.65, 8.4, 'El 4-aminofenol reacciona con anhídrido acético mediante un proceso llamado acetilación.'],
    [8.9, 13.7, 'Durante esta reacción, se incorpora un grupo acetilo al nitrógeno del 4-aminofenol,'],
    [14.1, 17.65, 'formando paracetamol y ácido acético como subproducto.'],
    [18.3, 21.4, 'La reacción debe realizarse bajo condiciones controladas,'],
    [21.4, 24.95, 'utilizando equipos adecuados y procedimientos validados.'],
  ] },
  { start: 88, dur: 30, narr: 1.5, name: 'Purificación y análisis', subs: [
    [0.0, 1.95, 'Una vez obtenido el paracetamol,'],
    [1.95, 5.0, 'todavía no está listo para utilizarse como medicamento.'],
    [5.5, 11.07, 'El producto debe purificarse para eliminar impurezas, restos de reactivos y subproductos.'],
    [11.6, 17.7, 'Después, los laboratorios analizan su identidad, pureza y calidad mediante técnicas instrumentales.'],
    [18.24, 19.95, 'Este paso es fundamental:'],
    [20.38, 25.8, 'una sustancia química sintetizada no es automáticamente un medicamento seguro para consumir.'],
  ] },
  { start: 118, dur: 35, narr: 2.0, name: 'Fabricación de las tabletas', subs: [
    [0.0, 2.75, 'Ahora comienza la fabricación farmacéutica.'],
    [2.8, 5.37, 'El principio activo se combina con excipientes,'],
    [5.68, 11.7, 'sustancias que ayudan a darle forma, estabilidad y las propiedades necesarias para fabricar el comprimido.'],
    [12.37, 16.16, 'La mezcla se procesa y comprime mediante maquinaria especializada.'],
    [16.72, 19.6, 'Posteriormente, las tabletas pasan por controles de calidad'],
    [19.6, 22.3, 'para comprobar su contenido de principio activo,'],
    [22.63, 25.6, 'uniformidad, resistencia y disolución.'],
  ] },
  { start: 153, dur: 27, narr: 1.5, name: 'Conclusión', subs: [
    [0.77, 5.98, 'Y así, mediante química orgánica, procesos de purificación y estrictos controles farmacéuticos,'],
    [6.3, 8.5, 'se produce una tableta de paracetamol.'],
    [9.04, 14.77, 'Lo que parece una simple pastilla es, en realidad, el resultado de años de investigación y tecnología.'],
    [15.39, 21.47, 'La próxima vez que observes un medicamento, recuerda que detrás de él existe todo un mundo de ciencia.'],
  ] },
];

function wrap(str, size, maxW) {
  const words = str.split(' '); const lines = []; let cur = '';
  for (const w of words) {
    const tst = cur ? cur + ' ' + w : w;
    if (measure(tst, size, 500) > maxW && cur) { lines.push(cur); cur = w; } else cur = tst;
  }
  if (cur) lines.push(cur);
  return lines;
}
function subtitles(sc, lt) {
  const n = lt - sc.narr;
  for (const [a, b, s] of sc.subs) {
    if (n < a - 0.15 || n > b + 0.25) continue;
    const al = clamp((n - a + 0.15) / 0.2) * clamp((b + 0.25 - n) / 0.2);
    const size = 40, lines = wrap(s, size, 1460);
    const lh = 54, h = lines.length * lh + 30;
    const y0 = H - 70 - h;
    let mw = 0; for (const l of lines) mw = Math.max(mw, measure(l, size, 500));
    ctx.save(); ctx.globalAlpha = al * 0.62; rrect(W / 2 - mw / 2 - 30, y0, mw + 60, h, 14); ctx.fillStyle = '#020812'; ctx.fill(); ctx.restore();
    lines.forEach((l, i) => text(l, W / 2, y0 + 15 + lh * (i + 0.5) + 14, { size, align: 'center', alpha: al, weight: 500, color: '#f4f8ff' }));
  }
}
function chrome(sc, idx, lt) {
  const a = win(lt, 0.6, sc.dur - 0.3, 0.6);
  text(`ESCENA ${String(idx + 1).padStart(2, '0')}`, 72, 78, { size: 18, font: 'JetBrains Mono', weight: 600, color: ACC, alpha: a * 0.95, spacing: 3 });
  text(sc.name.toUpperCase(), 72, 106, { size: 18, font: 'JetBrains Mono', weight: 500, color: DIM, alpha: a * 0.9, spacing: 3 });
  ctx.save(); ctx.globalAlpha = a * 0.6; ctx.fillStyle = ACC; ctx.fillRect(72, 118, 46, 2); ctx.restore();
  text('PARACETAMOL · C₈H₉NO₂', W - 72, 78, { size: 18, font: 'JetBrains Mono', weight: 500, color: DIM, alpha: a * 0.8, align: 'right', spacing: 3 });
  // barra de progreso global
  const g = (sc.start + lt) / TOTAL;
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(W - 72 - 220, 94, 220, 3);
  ctx.fillStyle = ACC; ctx.fillRect(W - 72 - 220, 94, 220 * g, 3); ctx.restore();
}
function sceneTitle(str, lt, a = 0.3, b = 3.2) {
  const al = win(lt, a, b, 0.6);
  if (al <= 0) return;
  const y = 200 - 10 * sego(lt, a, a + 1);
  text(str, W / 2, y, { size: 30, weight: 300, color: INK, align: 'center', alpha: al * 0.9, spacing: 8 });
}

// ---------- ESCENA 1 ----------
function scene1(t) {
  background(t);
  const n = t - 2.0;
  // título
  const ta = win(t, 0.4, 9.5, 0.8);
  text('¿Cómo se fabrica el', W / 2, 205, { size: 56, weight: 300, align: 'center', alpha: ta, shadow: 20 });
  text('paracetamol desde cero?', W / 2, 282, { size: 76, weight: 700, align: 'center', alpha: ta, color: '#ffffff', shadow: 20 });
  text('UN DOCUMENTAL CIENTÍFICO', W / 2, 140, { size: 18, weight: 600, font: 'JetBrains Mono', align: 'center', alpha: ta * 0.9, color: ACC, spacing: 6 });

  const cx = 960, cy = 590 + 20 * Math.sin(t * 0.8);
  const R = 210 * (0.85 + 0.15 * sego(t, 0, 2));
  const phi = 0.95 + 0.35 * Math.sin(t * 0.9);
  const theta = t * 0.55;
  const pM = seg(t, 16.8, 21.0);
  const M = paraMol(0, 1.1, -0.6);
  const ry = (t - 18) * 0.45, rx = 0.25 * Math.sin(t * 0.5);
  const mo = { cx: 960, cy: 560, s: 64, ry, rx };
  const P = project(M, mo);
  // tableta
  const tabA = sego(t, 0.2, 1.6) * (1 - seg(t, 16.8, 17.8));
  tablet(cx, cy, R, phi, theta, tabA, 1);
  // etiquetas flotantes
  const chips = [['Dolor', 10.8, -1], ['Fiebre', 11.6, 1]];
  for (const [s, at, side] of chips) {
    const a = win(n, at - 4.5, at + 2.8, 0.5) * (1 - seg(t, 16, 17));
    pill(s, cx + side * 330 - (side < 0 ? 140 : 0), cy - 40 + 30 * side, { color: side < 0 ? PINK : AMB, alpha: a, size: 28 });
  }
  const pr = [['Procesos químicos', 11.5, -1], ['Procesos farmacéuticos', 12.4, 1]];
  for (const [s, at, side] of pr) {
    const a = win(n, at - 1.4, 15.0, 0.5);
    const w = measure(s, 26, 600) + 36;
    pill(s, cx + side * 330 - (side < 0 ? w : 0), cy + 170, { color: ACC, alpha: a, size: 26 });
  }
  // transformación
  morphParticles(P, Object.keys(M.atoms), cx, cy, R, phi, pM, win(t, 16.8, 21.4, 0.4));
  const molA = seg(t, 20.2, 21.6);
  if (molA > 0) drawMol(M, { ...mo, alpha: molA });
  const la = seg(t, 21.0, 22.0);
  text('De sustancia química → medicamento', W / 2, 220, { size: 34, weight: 300, align: 'center', alpha: la * 0.95, color: INK });
  vignette();
}

// ---------- ESCENA 2 ----------
function scene2(t) {
  background(t, '#0a2244');
  const n = t - 1.5;
  sceneTitle('CONOCIENDO LA MOLÉCULA', t, 0.3, 4.0);
  const q = seg(t, 20.8, 23.2);
  const M = paraMol(q, 1.1, -0.6);
  const mo = { cx: 620, cy: 560, s: 70 * (0.9 + 0.1 * sego(t, 0, 1.6)), ry: 0.55 * Math.sin(t * 0.42), rx: 0.18 * Math.sin(t * 0.3) };
  const aRing = win(n, 9.4, 15.2, 0.45), aOH = win(n, 11.8, 15.4, 0.45), aAm = win(n, 12.9, 15.6, 0.45);
  const aAc = win(n, 18.0, 21.5, 0.5);
  const pulse = { C: win(n, 7.0, 8.4, 0.3), H: win(n, 7.4, 8.8, 0.3), N: win(n, 7.9, 9.3, 0.3), O: win(n, 8.3, 9.7, 0.3) };
  const P = drawMol(M, { ...mo, alpha: sego(t, 0, 1.4), pulse, hl: [
    { ids: GROUPS.ring, color: ACC, amt: aRing }, { ids: GROUPS.oh, color: PINK, amt: aOH },
    { ids: GROUPS.amide, color: AMB, amt: aAm }, { ids: GROUPS.acetyl, color: AMB, amt: aAc * (1 - q) }] });
  const cR = centroid(P, GROUPS.ring), cO = centroid(P, GROUPS.oh), cA = centroid(P, GROUPS.amide);
  callout(cR, { x: cR.x - 400, y: cR.y - 120 }, 'Anillo aromático', ACC, aRing);
  callout(cO, { x: cO.x - 420, y: cO.y - 30 }, 'Grupo hidroxilo (–OH)', PINK, aOH);
  callout(cA, { x: cA.x - 470, y: cA.y + 60 }, 'Grupo amida (–NH–CO–)', AMB, aAm);

  // panel derecho
  const X = 1120;
  const qa = win(n, 14.6, 19.0, 0.5);
  const pA = (1 - seg(t, 19.6, 20.6)) * (1 - qa);
  text('Paracetamol', X, 330, { size: 84, weight: 700, alpha: sego(t, 1.2, 2.4) * pA, color: '#fff' });
  text('también llamado acetaminofén', X, 385, { size: 32, weight: 300, alpha: sego(n, 2.0, 3.0) * pA, color: DIM });
  // fórmula tecleada
  const F = 'C₈H₉NO₂';
  const k = Math.floor(clamp((n - 4.3) / 2.2) * F.length + 0.0001);
  const fa = sego(n, 4.2, 4.6) * pA;
  if (fa > 0) {
    text('FÓRMULA MOLECULAR', X, 470, { size: 18, weight: 600, font: 'JetBrains Mono', color: ACC, alpha: fa, spacing: 4 });
    text(F.slice(0, k), X, 570, { size: 104, weight: 600, font: 'Inter', color: '#fff', alpha: fa, shadow: 24 });
  }
  const legend = [['C', 'Carbono', 8, COL.C], ['H', 'Hidrógeno', 9, COL.H], ['N', 'Nitrógeno', 1, COL.N], ['O', 'Oxígeno', 2, COL.O]];
  legend.forEach(([el, nm, cnt, col], i) => {
    const a = sego(n, 6.8 + i * 0.4, 7.4 + i * 0.4) * pA;
    if (a <= 0) return;
    const y = 640 + i * 58;
    ctx.save(); ctx.globalAlpha = a; sphere(X + 18, y, 16, col, a); ctx.restore();
    text(`${nm}`, X + 52, y + 11, { size: 30, weight: 500, alpha: a });
    text(`× ${cnt}`, X + 330, y + 11, { size: 30, weight: 600, font: 'JetBrains Mono', color: ACC, alpha: a });
  });
  // pregunta
  if (qa > 0) {
    ctx.save(); ctx.globalAlpha = qa * 0.85; ctx.fillStyle = 'rgba(2,8,18,0.7)'; rrect(X - 30, 250, 700, 520, 24); ctx.fill(); ctx.restore();
    text('¿Cómo construimos', X + 320, 470, { size: 58, weight: 300, align: 'center', alpha: qa });
    text('esta molécula?', X + 320, 545, { size: 66, weight: 700, align: 'center', alpha: qa, color: ACC });
  }
  // precursor
  const pa = sego(n, 19.4, 20.6);
  if (pa > 0) {
    text('PRECURSOR', X, 330, { size: 20, weight: 600, font: 'JetBrains Mono', color: AMB, alpha: pa, spacing: 6 });
    text('4-aminofenol', X, 425, { size: 80, weight: 700, color: '#fff', alpha: sego(n, 20.6, 21.8) });
    text('(para-aminofenol)', X, 482, { size: 34, weight: 300, color: DIM, alpha: sego(n, 21.3, 22.4) });
    text('C₆H₇NO', X, 580, { size: 64, weight: 600, color: ACC, alpha: sego(n, 23.2, 24.2) });
    const sa = sego(n, 22.5, 23.5);
    pill('Ruta industrial conocida', X, 660, { color: AMB, alpha: sa, size: 26 });
    const ha = sego(n, 21.5, 22.5);
    const cn = centroid(P, ['n']);
    callout(cn, { x: cn.x + 150, y: cn.y + 120 }, '–NH₂', '#7fa8ff', ha * q, 28);
  }
  vignette();
}

// ---------- ESCENA 3 ----------
function reactionMol(p) {
  const A1 = [-5.6, 0.9], A2 = [3.4, 1.2], A3 = [5.4, 0.4];
  const atoms = {};
  const r = ringAtoms();
  for (const k in r) atoms[k] = { ...r[k], x: r[k].x + A1[0], y: r[k].y + A1[1] };
  const an = { ob: [0, 0], ca: [-1.2, -0.7], oa: [-1.2, -1.95], ma: [-2.45, 0], ha1: [-3.35, -0.45, 0.5], ha2: [-2.6, 0.9, 0.5], ha3: [-2.5, 0.1, -1.0],
    cb: [1.2, -0.7], obb: [1.2, -1.95], mb: [2.45, 0], hb1: [3.35, -0.45, 0.5], hb2: [2.6, 0.9, 0.5], hb3: [2.5, 0.1, -1.0] };
  const el = { ob: 'O', ca: 'C', oa: 'O', ma: 'C', ha1: 'H', ha2: 'H', ha3: 'H', cb: 'C', obb: 'O', mb: 'C', hb1: 'H', hb2: 'H', hb3: 'H' };
  const ac = acetylAtoms();
  const mapB = { ca: 'cc', oa: 'oc', ma: 'cm', ha1: 'hm1', ha2: 'hm2', ha3: 'hm3' };
  const arc = Math.sin(Math.PI * p);
  for (const k in an) {
    const a = an[k];
    const ax = a[0] + A2[0], ay = a[1] + A2[1], az = a[2] || 0;
    let bx, by, bz;
    if (mapB[k]) { const tt = ac[mapB[k]]; bx = tt.x + A1[0]; by = tt.y + A1[1]; bz = tt.z; }
    else { bx = a[0] + A3[0]; by = a[1] + A3[1]; bz = az; }
    const isAc = !!mapB[k];
    atoms[k] = { el: el[k], x: lerp(ax, bx, p), y: lerp(ay, by, p) - (isAc ? arc * 1.8 : 0), z: lerp(az, bz, p) + (isAc ? arc * 2.0 : 0), a: 1 };
  }
  const hbA = [0.88 + A1[0], -3.3 + A1[1]], hbB = [-0.85 + A3[0], 0.55 + A3[1]];
  atoms.hbx = { el: 'H', x: lerp(hbA[0], hbB[0], p), y: lerp(hbA[1], hbB[1], p) + arc * 1.2, z: -arc * 1.0, a: 1 };
  const brk = 1 - clamp(p * 5), frm = clamp((p - 0.82) * 6);
  const bonds = [...RING_B,
    ['n', 'hbx', 1, brk], ['ob', 'ca', 1, brk], ['n', 'ca', 1, frm], ['ob', 'hbx', 1, frm],
    ['ca', 'oa', 2], ['ca', 'ma', 1], ['ma', 'ha1', 1], ['ma', 'ha2', 1], ['ma', 'ha3', 1],
    ['ob', 'cb', 1], ['cb', 'obb', 2], ['cb', 'mb', 1], ['mb', 'hb1', 1], ['mb', 'hb2', 1], ['mb', 'hb3', 1]];
  return { M: { atoms, bonds }, A1, A2, A3 };
}
function scene3(t) {
  background(t, '#0c1f44');
  const n = t - 2.0;
  sceneTitle('LA REACCIÓN QUÍMICA', t, 0.3, 4.2);
  const p = seg(n, 10.6, 14.6);
  const { M, A1, A2, A3 } = reactionMol(p);
  const s = 68, cx = 960 - 0.2 * s, cy = 575;
  const ry = 0.22 * Math.sin(t * 0.35), rx = 0.12 * Math.sin(t * 0.27);
  const acA = win(n, 9.0, 17.5, 0.6);
  const prodA = sego(n, 14.1, 15.2);
  const P = drawMol(M, { cx, cy, s, ry, rx, alpha: sego(t, 0.4, 1.8), hl: [
    { ids: ['ca', 'oa', 'ma', 'ha1', 'ha2', 'ha3'], color: AMB, amt: acA },
    { ids: ['n'], color: '#7fa8ff', amt: win(n, 9.6, 13.0, 0.5) },
    { ids: [...GROUPS.ring, 'o1', 'ho', 'n', 'hn', 'ca', 'oa', 'ma'], color: GRN, amt: win(n, 17.2, 30, 0.8) * 0.55 }] });
  // destellos de enlace
  const f1 = win(n, 10.6, 11.6, 0.3), f2 = win(n, 14.0, 15.0, 0.3);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (f1 > 0) { const a = P.ob, b = P.ca; glowDot((a.x + b.x) / 2, (a.y + b.y) / 2, 120, '#ffffff', 0.6 * f1); }
  if (f2 > 0) { const a = P.n, b = P.ca; glowDot((a.x + b.x) / 2, (a.y + b.y) / 2, 140, AMB, 0.7 * f2); }
  ctx.restore();
  const sx = (x) => cx + x * s * Math.cos(ry), sy = (y) => cy - y * s;
  // etiquetas de reactivos / productos
  const rA = sego(n, 2.6, 3.6) * (1 - seg(n, 10.4, 11.2));
  text('4-aminofenol', sx(A1[0]), sy(A1[1] - 4.9), { size: 34, weight: 600, align: 'center', alpha: rA });
  text('anhídrido acético', sx(A2[0]), sy(A2[1] - 2.9), { size: 34, weight: 600, align: 'center', alpha: sego(n, 4.2, 5.2) * (1 - seg(n, 10.4, 11.2)) });
  text('+', 960 - 70, sy(0.9) + 20, { size: 70, weight: 300, align: 'center', alpha: rA * (1 - seg(n, 8.5, 9.5)), color: DIM });
  text('paracetamol', sx(A1[0] - 2.7), sy(A1[1] - 3.2), { size: 38, weight: 700, align: 'right', alpha: prodA, color: GRN });
  text('ácido acético', sx(A3[0] + 0.6), sy(A3[1] - 3.0), { size: 32, weight: 600, align: 'center', alpha: sego(n, 15.4, 16.4), color: INK });
  text('(subproducto)', sx(A3[0] + 0.6), sy(A3[1] - 3.0) + 40, { size: 24, weight: 300, align: 'center', alpha: sego(n, 15.8, 16.8), color: DIM });
  if (acA > 0) {
    const c = centroid(P, ['ca', 'oa', 'ma']);
    pill('grupo acetilo', c.x + 40, c.y - 150, { color: AMB, alpha: win(n, 9.6, 15.0, 0.5), size: 26 });
  }
  // ecuación superior
  const eqY = 178, eqA = sego(n, 3.0, 4.0);
  const parts = [['4-aminofenol', INK, 3.0], ['+', DIM, 4.0], ['anhídrido acético', INK, 4.2], ['→', AMB, 6.5], ['paracetamol', GRN, 14.1], ['+', DIM, 15.4], ['ácido acético', INK, 15.4]];
  let tw = 0; const gap = 26; parts.forEach(([s0]) => tw += measure(s0, 34, 600) + gap); tw -= gap;
  let x = W / 2 - tw / 2;
  if (eqA > 0) { ctx.save(); ctx.globalAlpha = eqA * 0.75; ctx.fillStyle = 'rgba(2,8,18,0.6)'; rrect(W / 2 - tw / 2 - 34, eqY - 50, tw + 68, 74, 37); ctx.fill(); ctx.restore(); }
  for (const [s0, col, at] of parts) {
    const a = sego(n, at, at + 0.8) * eqA;
    text(s0, x, eqY, { size: 34, weight: s0.length > 2 ? 600 : 300, color: col, alpha: a });
    if (s0 === '→') pill('ACETILACIÓN', x - 90, eqY + 58, { color: AMB, alpha: sego(n, 7.2, 8.0), size: 20 });
    x += measure(s0, 34, 600) + gap;
  }
  // condiciones controladas
  const conds = [['Condiciones controladas', 18.3], ['Equipos adecuados', 21.6], ['Procedimientos validados', 23.2]];
  conds.forEach(([s0, at], i) => { pill(s0, 1470, 300 + i * 58, { color: GRN, alpha: sego(n, at, at + 0.7) * (1 - seg(t, 31.8, 32.6)), size: 24, icon: '✓' }); });
  vignette();
}

// ---------- ESCENA 4 ----------
function flask(cx, cy, sc, clear, impA, cryst, t) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  // forma del matraz Erlenmeyer
  const path = () => { ctx.beginPath(); ctx.moveTo(-45, -260); ctx.lineTo(-45, -130); ctx.lineTo(-200, 170); ctx.quadraticCurveTo(-210, 200, -175, 200); ctx.lineTo(175, 200); ctx.quadraticCurveTo(210, 200, 200, 170); ctx.lineTo(45, -130); ctx.lineTo(45, -260); };
  // líquido
  ctx.save(); path(); ctx.clip();
  const lvl = -10 + 3 * Math.sin(t * 2);
  const lg = ctx.createLinearGradient(0, lvl, 0, 200);
  const c1 = clear ? '#5fd4ff' : '#e6c75a';
  lg.addColorStop(0, rgba(c1, 0.35 + 0.1 * (1 - clear))); lg.addColorStop(1, rgba(clear > 0.5 ? '#2b8cd6' : '#b98a2c', 0.55));
  ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(-260, lvl);
  for (let x = -260; x <= 260; x += 20) ctx.lineTo(x, lvl + 4 * Math.sin(x * 0.04 + t * 3));
  ctx.lineTo(260, 260); ctx.lineTo(-260, 260); ctx.fill();
  // mezcla amarillenta que se aclara
  ctx.fillStyle = rgba('#e0b84a', 0.35 * (1 - clear)); ctx.fillRect(-260, lvl, 520, 260);
  // impurezas
  const icol = ['#ffd04a', '#7dff7a', '#c77dff', '#ff8a4a'];
  for (let i = 0; i < 46; i++) {
    const out = clamp((impA - rnd(i * 9) * 0.6) / 0.4);
    const x = -170 + rnd(i) * 340 + 10 * Math.sin(t * 1.3 + i);
    const y = lvl + 20 + rnd(i * 3) * 160 + 8 * Math.cos(t + i) - out * 260;
    glowDot(x, y, 10, icol[i % 4], 0.8 * (1 - out));
  }
  // cristales
  for (let i = 0; i < 22; i++) {
    const g = clamp((cryst - rnd(i * 7) * 0.6) / 0.4);
    if (g <= 0) continue;
    const x = -150 + rnd(i * 13) * 300, y = 190 - rnd(i * 17) * 40, sz = (14 + rnd(i * 19) * 22) * eo(g), rot = rnd(i * 23) * 3;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.lineTo(sz * Math.cos(a), sz * 0.6 * Math.sin(a)); } ctx.closePath();
    const cg = ctx.createLinearGradient(-sz, -sz, sz, sz); cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, '#a9d8ff');
    ctx.fillStyle = cg; ctx.globalAlpha = 0.95; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // vidrio
  path(); ctx.strokeStyle = 'rgba(190,230,255,0.85)'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = 'rgba(170,220,255,0.06)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-28, -240); ctx.lineTo(-28, -140); ctx.lineTo(-150, 110); ctx.stroke();
  ctx.fillStyle = 'rgba(190,230,255,0.85)'; ctx.fillRect(-60, -275, 120, 16);
  ctx.restore();
}
function graphBox(x, y, w, h, title, prog, kind, alpha) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha;
  rrect(x, y, w, h, 18); ctx.fillStyle = 'rgba(4,14,30,0.78)'; ctx.fill(); ctx.strokeStyle = 'rgba(56,214,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) line(x + 30, y + 50 + i * (h - 90) / 5, x + w - 30, y + 50 + i * (h - 90) / 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; line(x + 30, y + h - 40, x + w - 30, y + h - 40);
  ctx.restore();
  text(title, x + 30, y + 40, { size: 20, weight: 600, font: 'JetBrains Mono', color: ACC, alpha, spacing: 2 });
  const x0 = x + 30, x1 = x + w - 30, yb = y + h - 40, amp = h - 110;
  const f = kind === 'hplc'
    ? (u) => 0.02 * Math.sin(u * 60) * Math.sin(u * 7) + 0.04 * Math.exp(-Math.pow((u - 0.22) / 0.012, 2)) + 0.95 * Math.exp(-Math.pow((u - 0.52) / 0.018, 2)) + 0.03 * Math.exp(-Math.pow((u - 0.78) / 0.012, 2))
    : (u) => 0.9 - 0.55 * Math.exp(-Math.pow((u - 0.18) / 0.02, 2)) - 0.7 * Math.exp(-Math.pow((u - 0.42) / 0.012, 2)) - 0.45 * Math.exp(-Math.pow((u - 0.5) / 0.015, 2)) - 0.6 * Math.exp(-Math.pow((u - 0.63) / 0.01, 2)) - 0.3 * Math.exp(-Math.pow((u - 0.8) / 0.02, 2)) + 0.02 * Math.sin(u * 90);
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = kind === 'hplc' ? GRN : AMB; ctx.lineWidth = 3; ctx.shadowColor = kind === 'hplc' ? GRN : AMB; ctx.shadowBlur = 12;
  ctx.beginPath();
  const N = 400, M = Math.floor(N * prog);
  for (let i = 0; i <= M; i++) { const u = i / N; const px = lerp(x0, x1, u), py = yb - f(u) * amp; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke(); ctx.restore();
  if (kind === 'hplc' && prog > 0.56) {
    const px = lerp(x0, x1, 0.52), py = yb - 0.95 * amp;
    text('paracetamol', px + 24, py + 30, { size: 22, weight: 600, color: GRN, alpha: alpha * sego(prog, 0.56, 0.7) });
  }
}
function scene4(t) {
  background(t, '#0a2340');
  const n = t - 1.5;
  sceneTitle('PURIFICACIÓN Y ANÁLISIS', t, 0.3, 4.0);
  const move = seg(n, 11.0, 12.6);
  const fx = lerp(700, 470, move), fy = lerp(560, 560, move), fsc = lerp(1.15, 0.95, move);
  const imp = seg(n, 6.0, 11.0), clear = seg(n, 6.5, 11.5), cryst = seg(n, 8.5, 13.0);
  const dimW = 1 - 0.55 * seg(n, 18.0, 19.0);
  ctx.save(); ctx.globalAlpha = sego(t, 0.2, 1.4) * dimW; flask(fx, fy, fsc, clear, imp, cryst, t); ctx.restore();
  // lista de eliminación
  const LA = (1 - seg(n, 10.8, 11.8));
  const items = [['Impurezas', 7.0], ['Restos de reactivos', 8.4], ['Subproductos', 9.7]];
  text('PURIFICACIÓN', 1080, 380, { size: 22, weight: 600, font: 'JetBrains Mono', color: ACC, alpha: sego(n, 5.5, 6.3) * LA, spacing: 5 });
  text('Eliminar:', 1080, 445, { size: 44, weight: 300, alpha: sego(n, 5.7, 6.5) * LA });
  items.forEach(([s0, at], i) => {
    const a = sego(n, at, at + 0.6) * LA, y = 530 + i * 80;
    text('✕', 1085, y, { size: 38, weight: 700, color: PINK, alpha: a });
    text(s0, 1140, y, { size: 42, weight: 600, alpha: a });
    const st = sego(n, at + 0.9, at + 1.6) * LA;
    if (st > 0) { ctx.save(); ctx.globalAlpha = st * 0.9; ctx.strokeStyle = PINK; ctx.lineWidth = 4; line(1140, y - 14, 1140 + measure(s0, 42, 600) * st, y - 14); ctx.restore(); }
  });
  const ca = win(n, 10.5, 17.5, 0.6);
  pill('Cristales puros de paracetamol', fx - 230, fy + 300, { color: '#bfe6ff', alpha: ca, size: 24 });
  // análisis
  const ga = sego(n, 11.8, 12.8) * dimW;
  graphBox(860, 190, 940, 300, 'HPLC · PUREZA', seg(n, 12.2, 16.2), 'hplc', ga);
  graphBox(860, 515, 940, 250, 'ESPECTRO IR · IDENTIDAD', seg(n, 13.2, 17.0), 'ir', sego(n, 12.6, 13.4) * dimW);
  const badges = [['Identidad', 13.6], ['Pureza', 14.4], ['Calidad', 15.1]];
  let bx = 860;
  badges.forEach(([s0, at]) => { bx += pill(s0, bx, 820, { color: GRN, alpha: sego(n, at, at + 0.5) * dimW, size: 28, icon: '✓' }) + 22; });
  // advertencia
  const wa = sego(n, 18.2, 19.0);
  if (wa > 0) {
    const y = 500 - 20 * (1 - wa);
    ctx.save(); ctx.globalAlpha = wa; rrect(W / 2 - 560, y - 210, 1120, 380, 30); ctx.fillStyle = 'rgba(14,10,4,0.92)'; ctx.fill();
    ctx.strokeStyle = AMB; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    text('⚠  PASO FUNDAMENTAL', W / 2, y - 125, { size: 24, weight: 700, font: 'JetBrains Mono', align: 'center', color: AMB, alpha: wa, spacing: 5 });
    text('Sustancia sintetizada', W / 2, y - 45, { size: 58, weight: 700, align: 'center', alpha: sego(n, 20.4, 21.2), color: '#fff' });
    text('≠', W / 2 - measure('medicamento seguro', 58, 700) / 2 - 50, y + 35, { size: 64, weight: 300, align: 'center', alpha: sego(n, 21.4, 22.0), color: AMB });
    text('medicamento seguro', W / 2, y + 35, { size: 58, weight: 700, align: 'center', alpha: sego(n, 22.6, 23.4), color: '#fff' });
    text('Solo tras purificación, análisis y control de calidad', W / 2, y + 120, { size: 32, weight: 300, align: 'center', alpha: sego(n, 23.8, 24.8), color: DIM });
  }
  vignette();
}

// ---------- ESCENA 5 ----------
function miniTablet(x, y, r, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = '#9aa5b8'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.22, r, r * 0.42, 0, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.2, 1, x, y, r);
  g.addColorStop(0, '#fff'); g.addColorStop(1, '#cfd7e4');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,135,160,0.7)'; ctx.lineWidth = 1.5; line(x - r * 0.7, y, x + r * 0.7, y);
  ctx.restore();
}
function scene5(t) {
  background(t, '#0b2142');
  const n = t - 2.0;
  sceneTitle('FABRICACIÓN DE LAS TABLETAS', t, 0.3, 4.4);
  const appear = sego(t, 0.3, 1.8);
  const focusMix = 1 - 0.4 * seg(n, 12.0, 13.0);
  const focusPress = 0.55 + 0.45 * seg(n, 11.8, 12.8);
  const focusQC = 0.55 + 0.45 * seg(n, 16.4, 17.4);

  // --- mezcladora ---
  const mx = 360, my = 560, mr = 175;
  ctx.save(); ctx.globalAlpha = appear * focusMix;
  // soporte
  ctx.fillStyle = '#1b2c48'; ctx.fillRect(mx - 12, my + mr - 10, 24, 150); ctx.fillRect(mx - 120, my + mr + 130, 240, 18);
  // tambor
  ctx.save(); ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.clip();
  ctx.fillStyle = 'rgba(30,60,100,0.55)'; ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
  const rot = n > 2 ? (n - 2) * 1.4 : 0;
  const mixP = seg(n, 3.0, 12.0);
  for (let i = 0; i < 180; i++) {
    const api = i < 70;
    const a0 = rnd(i) * Math.PI * 2, r0 = Math.sqrt(rnd(i * 3)) * (mr - 18);
    // estado separado → mezclado
    const sepx = api ? -60 - rnd(i * 5) * 80 : 30 + rnd(i * 5) * 110, sepy = 40 + rnd(i * 7) * 110;
    const mixx = r0 * Math.cos(a0 + rot * (0.6 + rnd(i * 11) * 0.6)), mixy = r0 * Math.sin(a0 + rot * (0.6 + rnd(i * 11) * 0.6));
    const vis = api ? sego(n, 2.8, 3.6) : sego(n, 4.0, 4.8);
    if (n < 2.8 && api) continue;
    const x = mx + lerp(sepx, mixx, mixP), y = my + lerp(sepy, mixy, mixP);
    const col = api ? '#ffffff' : ['#7fc8ff', '#ffd27a', '#c3a6ff'][i % 3];
    ctx.globalAlpha = appear * focusMix * vis;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, api ? 7 : 6, 0, 7); ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = appear * focusMix;
  ctx.strokeStyle = '#9fc4ee'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 4;
  for (let k = 0; k < 4; k++) { const a = rot * 0.5 + k * Math.PI / 2; line(mx, my, mx + Math.cos(a) * (mr - 8), my + Math.sin(a) * (mr - 8)); }
  ctx.fillStyle = '#9fc4ee'; ctx.beginPath(); ctx.arc(mx, my, 16, 0, 7); ctx.fill();
  ctx.restore();
  text('1 · MEZCLA', mx, 300, { size: 24, weight: 700, font: 'JetBrains Mono', align: 'center', color: ACC, alpha: appear * focusMix, spacing: 3 });
  pill('Principio activo', mx - 230, 360, { color: '#ffffff', alpha: sego(n, 2.8, 3.4) * (1 - seg(n, 12.0, 12.8)), size: 22 });
  pill('Excipientes', mx + 40, 360, { color: '#ffd27a', alpha: sego(n, 4.0, 4.6) * (1 - seg(n, 12.0, 12.8)), size: 22 });
  const props = [['Forma', 6.6], ['Estabilidad', 7.4], ['Propiedades', 8.6]];
  props.forEach(([s0, at], i) => pill(s0, mx - 180 + i * 0, 830 + 0, { color: '#c3a6ff', alpha: 0 }));
  let ppx = 120;
  props.forEach(([s0, at]) => { ppx += pill(s0, ppx, 840, { color: '#c3a6ff', alpha: win(n, at, 12.4, 0.5), size: 22 }) + 12; });

  // --- tubo de polvo ---
  ctx.save(); ctx.globalAlpha = appear * 0.8; ctx.strokeStyle = '#1f3a60'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(mx + mr - 20, my - 120); ctx.quadraticCurveTo(700, 220, 905, 280); ctx.stroke();
  if (n > 12.2) for (let i = 0; i < 12; i++) {
    const u = ((n * 0.5 + i / 12) % 1);
    const x = lerp(lerp(mx + mr - 20, 700, u), lerp(700, 905, u), u), y = lerp(lerp(my - 120, 220, u), lerp(220, 280, u), u);
    glowDot(x, y, 9, '#ffffff', 0.7);
  }
  ctx.restore();

  // --- prensa ---
  const px = 960, beltY = 700;
  const cyc = 1.25, ph = n > 12.4 ? ((n - 12.4) % cyc) / cyc : 0.0;
  const punch = n > 12.4 ? (ph < 0.45 ? ease(ph / 0.45) : 1 - ease((ph - 0.45) / 0.55)) : 0;
  ctx.save(); ctx.globalAlpha = appear * focusPress;
  ctx.fillStyle = '#20385c'; ctx.beginPath(); ctx.moveTo(px - 70, 270); ctx.lineTo(px + 70, 270); ctx.lineTo(px + 25, 360); ctx.lineTo(px - 25, 360); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9fc4ee'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#1a2d4c'; ctx.fillRect(px - 190, 250, 40, 520); ctx.fillRect(px + 150, 250, 40, 520); ctx.fillRect(px - 190, 230, 380, 30);
  const py = 400 + punch * 180;
  const pg = ctx.createLinearGradient(px - 50, 0, px + 50, 0); pg.addColorStop(0, '#8aa0bd'); pg.addColorStop(0.5, '#eef4fb'); pg.addColorStop(1, '#8aa0bd');
  ctx.fillStyle = pg; ctx.fillRect(px - 22, 360, 44, py - 360); ctx.fillRect(px - 52, py, 104, 26);
  ctx.fillStyle = '#2b4670'; ctx.fillRect(px - 120, 640, 240, 30);
  if (punch > 0.85) { ctx.globalCompositeOperation = 'lighter'; glowDot(px, 630, 120, ACC, 0.5 * (punch - 0.85) / 0.15); }
  ctx.restore();
  text('2 · COMPRESIÓN', px, 210, { size: 24, weight: 700, font: 'JetBrains Mono', align: 'center', color: ACC, alpha: appear * focusPress, spacing: 3 });

  // --- cinta transportadora ---
  ctx.save(); ctx.globalAlpha = appear;
  ctx.fillStyle = '#16294a'; rrect(px - 40, beltY + 10, 1010, 36, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(160,200,240,0.35)'; ctx.lineWidth = 2;
  for (let x = px - 40 + ((t * 120) % 40); x < px + 960; x += 40) line(x, beltY + 14, x - 10, beltY + 42);
  ctx.restore();
  if (n > 12.4) {
    const k0 = Math.floor((n - 12.4) / cyc);
    for (let k = Math.max(0, k0 - 14); k <= k0; k++) {
      const born = 12.4 + k * cyc + cyc * 0.5;
      if (n < born) continue;
      const x = px + (n - born) * 130;
      if (x > 1940) continue;
      miniTablet(x, beltY, 30, appear);
    }
  }
  // escáner QC
  const qx = 1520, qa = appear * focusQC;
  ctx.save(); ctx.globalAlpha = qa;
  ctx.fillStyle = '#1a2d4c'; ctx.fillRect(qx - 70, 560, 20, 150); ctx.fillRect(qx + 50, 560, 20, 150); ctx.fillRect(qx - 70, 545, 140, 26);
  const scan = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(GRN, 0.5 + 0.5 * scan); ctx.lineWidth = 3; line(qx - 50, 590 + scan * 100, qx + 50, 590 + scan * 100);
  glowDot(qx, 590 + scan * 100, 60, GRN, 0.25);
  ctx.restore();
  text('3 · CONTROL DE CALIDAD', 1560, 800, { size: 24, weight: 700, font: 'JetBrains Mono', align: 'center', color: ACC, alpha: qa, spacing: 3 });
  // panel QC
  const pa = sego(n, 16.6, 17.4);
  if (pa > 0) {
    ctx.save(); ctx.globalAlpha = pa; rrect(1230, 170, 620, 340, 22); ctx.fillStyle = 'rgba(4,14,30,0.85)'; ctx.fill(); ctx.strokeStyle = rgba(GRN, 0.6); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    text('CONTROLES DE CALIDAD', 1265, 220, { size: 20, weight: 700, font: 'JetBrains Mono', color: GRN, alpha: pa, spacing: 3 });
    const checks = [['Contenido de principio activo', 20.3], ['Uniformidad', 22.7], ['Resistencia', 23.6], ['Disolución', 24.6]];
    checks.forEach(([s0, at], i) => {
      const a = sego(n, at, at + 0.5), y = 285 + i * 62;
      ctx.save(); ctx.globalAlpha = a; rrect(1265, y - 26, 34, 34, 8); ctx.fillStyle = rgba(GRN, 0.2); ctx.fill(); ctx.strokeStyle = GRN; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      text('✓', 1282, y + 1, { size: 26, weight: 800, color: GRN, align: 'center', alpha: sego(n, at + 0.25, at + 0.6) });
      text(s0, 1320, y + 2, { size: 30, weight: 500, alpha: a });
    });
  }
  vignette();
}

// ---------- ESCENA 6 ----------
function scene6(t) {
  background(t, '#0c2650');
  const n = t - 1.5;
  const cx = 960, cy = 540 + 15 * Math.sin(t * 0.8), R = 190;
  const phi = 0.9 + 0.35 * Math.sin(t * 0.9), theta = t * 0.5;
  const p = seg(n, 8.6, 12.6);
  const M = paraMol(0, 1.1, -0.6);
  const mo = { cx: 960, cy: 520, s: 56, ry: (t - 12) * 0.4, rx: 0.2 * Math.sin(t * 0.5) };
  const P = project(M, mo);
  tablet(cx, cy, R, phi, theta, sego(t, 0, 1.2) * (1 - seg(n, 8.6, 9.6)), 1);
  // palabras clave
  const kw = [['Química orgánica', 1.6, -1, -120], ['Purificación', 3.0, 1, -60], ['Controles farmacéuticos', 4.0, -1, 160]];
  kw.forEach(([s0, at, side, dy]) => {
    const a = win(n, at, 8.6, 0.5);
    const w = measure(s0, 28, 600) + 39;
    pill(s0, cx + side * 300 - (side < 0 ? w : 0), cy + dy, { color: side < 0 ? ACC : AMB, alpha: a, size: 28 });
  });
  morphParticles(P, Object.keys(M.atoms), cx, cy, R, phi, p, win(n, 8.6, 13.0, 0.4));
  const ma = seg(n, 11.8, 13.2);
  if (ma > 0) drawMol(M, { ...mo, alpha: ma });
  // texto final
  const fa = sego(n, 12.4, 14.0);
  text('De la química', W / 2, 190, { size: 40, weight: 300, align: 'center', alpha: fa, color: INK, spacing: 4 });
  text('a la medicina', W / 2, 262, { size: 72, weight: 700, align: 'center', alpha: sego(n, 13.0, 14.6), color: '#ffffff', shadow: 30 });
  // créditos finales
  const ea = sego(t, 23.4, 24.4);
  text('Divulgación científica · No es una guía de laboratorio', W / 2, 880, { size: 24, weight: 400, align: 'center', alpha: ea * 0.8, color: DIM });
  vignette();
}

const FNS = [scene1, scene2, scene3, scene4, scene5, scene6];

window.render = function (T) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  let idx = SCENES.length - 1;
  for (let i = 0; i < SCENES.length; i++) if (T < SCENES[i].start + SCENES[i].dur) { idx = i; break; }
  const sc = SCENES[idx], lt = T - sc.start;
  FNS[idx](lt);
  chrome(sc, idx, lt);
  subtitles(sc, lt);
  // fundidos entre escenas
  let fade = 0;
  const F = 0.55;
  fade = Math.max(fade, 1 - clamp(lt / F));
  if (idx < SCENES.length - 1) fade = Math.max(fade, 1 - clamp((sc.dur - lt) / F));
  else fade = Math.max(fade, clamp((T - (TOTAL - 1.6)) / 1.5));
  if (fade > 0) { ctx.globalAlpha = fade; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};
window.ready = (async () => {
  await document.fonts.load('300 40px Inter'); await document.fonts.load('500 40px Inter');
  await document.fonts.load('600 40px Inter'); await document.fonts.load('700 40px Inter');
  await document.fonts.load('600 20px "JetBrains Mono"');
  window.render(0);
  return true;
})();
