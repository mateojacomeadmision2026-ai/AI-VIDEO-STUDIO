/* "Silencio" — deterministic canvas renderer driven by the HyperFrames/GSAP clock.
   Flat black silhouettes over warm gradients. No text anywhere. */
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("cv");
  const ctx = cv.getContext("2d");
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
  const tmp = mk(), tc = tmp.getContext("2d");
  const bufA = mk(), ba = bufA.getContext("2d");
  const bufB = mk(), bb = bufB.getContext("2d");
  const INK = "#050307";

  // ---------- math ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeBack = (x) => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const frac = (x) => x - Math.floor(x);
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  // piecewise keyframes: [[t, value],...] eased between keys
  function keys(t, k, fn = ease) {
    if (t <= k[0][0]) return k[0][1];
    for (let i = 0; i < k.length - 1; i++) {
      const [t0, v0] = k[i], [t1, v1] = k[i + 1];
      if (t <= t1) {
        const u = fn(seg(t, t0, t1));
        return Array.isArray(v0) ? lerp2(v0, v1, u) : lerp(v0, v1, u);
      }
    }
    return k[k.length - 1][1];
  }

  // ---------- drawing helpers ----------
  function cam(c, cm, depth = 1) {
    const z = 1 + (cm.z - 1) * depth;
    c.translate(W / 2 + (cm.sx || 0) * depth, H / 2 + (cm.sy || 0) * depth);
    if (cm.r) c.rotate(cm.r * depth);
    c.scale(z, z);
    c.translate(-(W / 2 + (cm.x - W / 2) * depth), -(H / 2 + (cm.y - H / 2) * depth));
  }
  function withCam(c, cm, depth, fn) { c.save(); cam(c, cm, depth); fn(); c.restore(); }
  function vgrad(c, y0, y1, stops) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    return g;
  }
  function bigRect(c, style) { c.fillStyle = style; c.fillRect(-3000, -3000, 7080, 7920); }
  function glow(c, x, y, r, col, a) {
    if (a <= 0.001) return;
    c.save();
    c.globalCompositeOperation = "lighter";
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, a));
    g.addColorStop(0.25, rgba(col, a * 0.45));
    g.addColorStop(0.6, rgba(col, a * 0.12));
    g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }
  function line(c, a, b, w) {
    c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
  function ik(sx, sy, tx, ty, l1, l2, bend) {
    let dx = tx - sx, dy = ty - sy;
    let d = Math.hypot(dx, dy);
    const maxd = l1 + l2 - 0.5;
    if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
    d = Math.max(d, Math.abs(l1 - l2) + 1);
    const a = Math.atan2(dy, dx);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const ea = a + bend * A;
    return [[sx + l1 * Math.cos(ea), sy + l1 * Math.sin(ea)], [sx + dx, sy + dy]];
  }
  const dir = (a) => [Math.sin(a), -Math.cos(a)];

  // ---------- headphones (detached) ----------
  function headphonesShape(c, x, y, rot, sc) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
    c.strokeStyle = INK; c.fillStyle = INK; c.lineCap = "round";
    c.lineWidth = 11; c.beginPath(); c.arc(0, 0, 52, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.ellipse(-50, 6, 15, 24, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(50, 6, 15, 24, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  // ---------- human silhouette (local coords, feet at origin, facing +x) ----------
  function body(c, p) {
    const col = p.color || INK;
    c.fillStyle = col; c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round";
    const st = p.stride || 0, ph = p.walk || 0, lean = p.lean || 0, tilt = p.tilt || 0, hs = p.headScale || 1;
    let hip; const legs = [];
    if (p.sit) {
      hip = [-20, -160];
      legs.push([[118, -166], [124, -4]]);
      legs.push([[104, -158], [100, -4]]);
    } else {
      hip = [0, -292 + st * 9 * Math.abs(Math.sin(ph)) + (p.rise || 0)];
      for (const s of [1, -1]) {
        const a = s * st * 0.45 * Math.sin(ph);
        const k = [hip[0] + 145 * Math.sin(a), hip[1] + 145 * Math.cos(a)];
        const bend = st * 0.8 * Math.max(0, s * Math.cos(ph));
        const sa = a - bend;
        legs.push([k, [k[0] + 148 * Math.sin(sa), k[1] + 148 * Math.cos(sa)]]);
      }
    }
    for (const [k, f] of legs) {
      line(c, hip, k, 38); line(c, k, f, 31); line(c, f, [f[0] + 28, f[1] + 3], 20);
    }
    const sh = [hip[0] + 200 * Math.sin(lean), hip[1] - 200 * Math.cos(lean)];
    const mid = [lerp(hip[0], sh[0], 0.5) + 7 * Math.cos(lean), lerp(hip[1], sh[1], 0.5) + 7 * Math.sin(lean)];
    line(c, hip, mid, 82);
    line(c, mid, lerp2(mid, sh, 0.75), 96);
    const nd = dir(lean + tilt * 0.45);
    const neckTop = [sh[0] + 34 * nd[0], sh[1] + 34 * nd[1]];
    line(c, sh, neckTop, 36);
    const hd = dir(lean + tilt);
    const hc = [neckTop[0] + 36 * hs * hd[0], neckTop[1] + 36 * hs * hd[1]];
    const r = 44 * hs;
    // head
    c.save(); c.translate(hc[0], hc[1]); c.rotate(lean + tilt);
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(r * 0.3, r * 0.45, r * 0.62, r * 0.5, 0.3, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(r * 0.8, -r * 0.22); c.lineTo(r * 1.17, r * 0.16); c.lineTo(r * 0.8, r * 0.32); c.fill();
    if (p.hair === "bun") { c.beginPath(); c.arc(-r * 0.78, -r * 0.62, r * 0.42, 0, Math.PI * 2); c.fill(); }
    if (p.hair === "pony") {
      c.lineWidth = r * 0.36; c.beginPath(); c.moveTo(-r * 0.8, -r * 0.35);
      c.quadraticCurveTo(-r * 1.5, -r * 0.1, -r * 1.25, r * 0.95); c.stroke();
    }
    if (p.hair === "long") { c.beginPath(); c.ellipse(-r * 0.45, r * 0.55, r * 0.62, r * 1.15, 0.15, 0, Math.PI * 2); c.fill(); }
    if (p.hair === "cap") {
      c.beginPath(); c.arc(0, -r * 0.1, r * 1.04, Math.PI, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(r * 0.5, -r * 0.3); c.lineTo(r * 1.55, -r * 0.18); c.lineTo(r * 1.5, -r * 0.05); c.lineTo(r * 0.5, -r * 0.05); c.fill();
    }
    if (p.headphones) {
      c.lineWidth = 12; c.beginPath();
      c.ellipse(-r * 0.12, -r * 0.08, r * 0.32, r * 1.2, 0, Math.PI * 1.0, Math.PI * 2.0); c.stroke();
      c.beginPath(); c.ellipse(-r * 0.14, r * 0.1, r * 0.4, r * 0.5, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "rgba(255,225,200,0.22)"; c.lineWidth = 3;
      c.beginPath(); c.ellipse(-r * 0.14, r * 0.1, r * 0.4, r * 0.5, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = col;
    }
    if (p.earbud) {
      c.fillStyle = "#eef2ff"; c.beginPath(); c.arc(-r * 0.08, r * 0.12, r * 0.13, 0, Math.PI * 2); c.fill();
      c.fillStyle = col;
    }
    c.restore();
    // arms
    const S = [sh[0] - 16 * Math.sin(lean), sh[1] + 16 * Math.cos(lean)];
    const out = { hc, r, hands: {}, phone: null, dir: [0, 0] };
    for (const side of ["L", "R"]) {
      const tgt = side === "L" ? p.handL : p.handR;
      const bend = (side === "L" ? p.bendL : p.bendR) || 1;
      let E, Hd;
      if (tgt) {
        [E, Hd] = ik(S[0], S[1], tgt[0], tgt[1], 128, 122, bend);
      } else {
        const s = side === "L" ? 1 : -1;
        const ua = s * st * 0.5 * Math.sin(ph) + 0.05 + lean;
        const fa = ua + 0.18 + st * 0.25 * Math.max(0, s * Math.sin(ph));
        E = [S[0] + 128 * Math.sin(ua), S[1] + 128 * Math.cos(ua)];
        Hd = [E[0] + 122 * Math.sin(fa), E[1] + 122 * Math.cos(fa)];
      }
      line(c, S, E, 27); line(c, E, Hd, 24);
      c.beginPath(); c.arc(Hd[0], Hd[1], 15, 0, Math.PI * 2); c.fill();
      out.hands[side] = Hd;
      if (p.phone === side) {
        let v = [hc[0] - Hd[0], hc[1] - Hd[1]]; const L = Math.hypot(v[0], v[1]) || 1; v = [v[0] / L, v[1] / L];
        const pc = [Hd[0] + v[0] * 12, Hd[1] + v[1] * 12];
        c.save(); c.translate(pc[0], pc[1]); c.rotate(Math.atan2(v[1], v[0]));
        c.beginPath(); c.roundRect(-7, -32, 14, 64, 5); c.fill();
        if (p.glow > 0) { c.fillStyle = rgba([190, 225, 255], 0.9 * p.glow); c.fillRect(5, -28, 3, 56); c.fillStyle = col; }
        c.restore();
        out.phone = [pc[0] + v[0] * 8, pc[1] + v[1] * 8]; out.dir = v;
      }
    }
    if (p.hpHand) headphonesShape(c, out.hands[p.hpHand][0] + 4, out.hands[p.hpHand][1] - 18, 0.3, 0.9);
    return out;
  }

  // draw a person; phone glow + optional lights are clipped onto the silhouette
  function person(c, p) {
    const s = p.s || 1, f = p.f || 1;
    const lights = p.lights || [];
    const needs = (p.glow || 0) > 0 || lights.length > 0;
    const T = needs ? tc : c;
    if (needs) { tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, W, H); tc.setTransform(c.getTransform()); }
    T.save(); T.translate(p.x, p.y); T.scale(s * f, s);
    const info = body(T, p);
    if (needs) {
      T.globalCompositeOperation = "source-atop";
      if (p.glow > 0 && info.phone) {
        const cx = info.phone[0] + info.dir[0] * 34, cy = info.phone[1] + info.dir[1] * 34;
        const g = T.createRadialGradient(cx, cy, 0, cx, cy, 135);
        g.addColorStop(0, rgba([175, 218, 255], 0.9 * p.glow));
        g.addColorStop(0.3, rgba([90, 145, 255], 0.5 * p.glow));
        g.addColorStop(0.65, rgba([50, 90, 220], 0.12 * p.glow));
        g.addColorStop(1, rgba([40, 80, 200], 0));
        T.fillStyle = g; T.fillRect(cx - 150, cy - 150, 300, 300);
      }
      for (const L of lights) {
        const g = T.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
        g.addColorStop(0, rgba(L.c, L.a)); g.addColorStop(1, rgba(L.c, 0));
        T.fillStyle = g; T.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
      }
      T.globalCompositeOperation = "source-over";
    }
    T.restore();
    if (needs) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tmp, 0, 0); c.restore();
      if (p.glow > 0 && info.phone) {
        c.save(); c.translate(p.x, p.y); c.scale(s * f, s);
        glow(c, info.phone[0] + info.dir[0] * 6, info.phone[1] + info.dir[1] * 6, 110, [110, 170, 255], 0.42 * p.glow);
        c.restore();
      }
    }
    info.world = (pt) => [p.x + pt[0] * s * f, p.y + pt[1] * s];
    return info;
  }
  const toLocal = (p, wx, wy) => [(wx - p.x) / ((p.s || 1) * (p.f || 1)), (wy - p.y) / (p.s || 1)];

  function bird(c, x, y, s, flap, f = 1) {
    c.save(); c.translate(x, y); c.scale(s * f, s); c.fillStyle = INK;
    c.beginPath(); c.ellipse(0, 0, 22, 11, -0.1, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(20, -9, 8.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(27, -11); c.lineTo(39, -7); c.lineTo(27, -5); c.fill();
    c.beginPath(); c.moveTo(-16, -3); c.lineTo(-40, -9); c.lineTo(-38, 4); c.fill();
    const a = Math.sin(flap);
    c.beginPath(); c.moveTo(-8, -4); c.quadraticCurveTo(-2, -6 - 40 * a, -30, -8 - 44 * a);
    c.quadraticCurveTo(-14, -4 - 12 * a, 12, -2); c.fill();
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(2, 10); c.lineTo(2, 20); c.moveTo(8, 9); c.lineTo(9, 20); c.stroke();
    c.restore();
  }
  function farBird(c, x, y, s, ph) {
    const a = Math.sin(ph) * 0.6;
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 3.2; c.lineCap = "round";
    c.beginPath(); c.moveTo(-14, -6 - a * 10); c.quadraticCurveTo(-6, -4 - a * 4, 0, 0); c.quadraticCurveTo(6, -4 - a * 4, 14, -6 - a * 10); c.stroke();
    c.restore();
  }

  // =====================================================================
  // SCENE: MOUNTAIN (0-3 and 52-60)
  // =====================================================================
  const R1 = rng(11);
  const stars = Array.from({ length: 70 }, () => [R1() * 1600 - 260, R1() * 700 - 200, R1() * 1.6 + 0.6, R1() * 6]);
  function ridge(x, base, seed, amp) {
    return base + amp * (0.55 * Math.sin(x * 0.0042 + seed) + 0.3 * Math.sin(x * 0.011 + seed * 2.3) + 0.15 * Math.sin(x * 0.027 + seed * 4.1));
  }
  function fillRidge(c, base, seed, amp, style) {
    c.fillStyle = style; c.beginPath(); c.moveTo(-1200, 3000);
    for (let x = -1200; x <= 2400; x += 16) c.lineTo(x, ridge(x, base, seed, amp));
    c.lineTo(2400, 3000); c.fill();
  }
  const PEAK = [[-900, 1900], [-300, 1700], [100, 1560], [330, 1455], [470, 1376], [520, 1350], [548, 1340], [575, 1336], [604, 1339], [640, 1352], [700, 1385], [820, 1440], [960, 1510], [1150, 1590], [1500, 1700], [2200, 1900]];
  const MP = { x: 575, y: 1337, s: 0.42 };

  function mountainPose(t) {
    const P = { x: MP.x, y: MP.y, s: MP.s, f: 1, tilt: -0.3, handR: [10, -262], handL: [-8, -262], bendR: 1, bendL: 1 };
    const res = { P, drop: null, flash: 0 };
    if (t < 20) {
      const k = ease(seg(t, 2.0, 2.45));
      P.tilt = lerp(-0.3, 0.5, ease(seg(t, 2.04, 2.6)));
      P.handR = lerp2([10, -262], [78, -452], k);
      if (k > 0.12) { P.phone = "R"; P.glow = clamp(seg(t, 2.0, 2.1)) * (k > 0.12 ? 1 : 0); }
      res.flash = t >= 2.0 ? Math.exp(-(t - 2.0) * 4.5) : 0;
      return res;
    }
    // ending
    const tr = 54.3;
    P.headphones = t < 53.2;
    P.tilt = keys(t, [[52, 0.5], [53.0, 0.5], [53.5, 0.15], [55.4, 0.1], [57.3, -0.3]]);
    P.handL = keys(t, [[52.6, [-8, -262]], [53.2, [16, -548]], [53.8, [-6, -690]], [54.3, [122, -432]], [55.1, [-8, -262]]]);
    P.handR = keys(t, [[53.9, [78, -452]], [54.3, [128, -418]], [55.1, [10, -262]]]);
    if (t >= 53.2 && t < tr) P.hpHand = "L";
    if (t < tr) { P.phone = "R"; P.glow = 1; }
    if (t >= tr) {
      const dt = t - tr;
      res.drop = { dt };
    }
    return res;
  }

  function sceneMountain(c, t) {
    const res = mountainPose(t);
    const P = res.P;
    let cm, fade = 1;
    if (t < 20) {
      const u = ease(seg(t, 0, 3));
      cm = { x: lerp(560, 575, u), y: lerp(1100, 1130, u), z: lerp(1.0, 1.14, u) };
      fade = sm(seg(t, 0.15, 1.5));
    } else {
      const u = ease(seg(t, 55.0, 59.6));
      cm = { x: lerp(585, 560, u), y: lerp(1165, 1100, u), z: lerp(lerp(2.35, 2.2, seg(t, 52, 55)), 1.0, u) };
      fade = 1 - sm(seg(t, 59.1, 60));
    }
    // sky
    withCam(c, cm, 0.12, () => {
      bigRect(c, vgrad(c, -250, 1420, [[0, "#110b2a"], [0.28, "#33205c"], [0.5, "#813d6c"], [0.66, "#d96a50"], [0.77, "#ffa055"], [0.9, "#ffd08a"], [1, "#ffe6b0"]]));
      for (const [x, y, r, ph] of stars) {
        c.fillStyle = `rgba(255,240,230,${0.25 + 0.2 * Math.sin(t * 1.3 + ph)})`;
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      }
      glow(c, 560, 1262, 760, [255, 160, 90], 0.5);
      c.fillStyle = "rgba(255,238,200,0.96)"; c.beginPath(); c.arc(560, 1262, 104, 0, Math.PI * 2); c.fill();
      glow(c, 560, 1262, 260, [255, 220, 160], 0.55);
    });
    withCam(c, cm, 0.32, () => {
      fillRidge(c, 1262, 1.3, 70, "rgba(150,72,104,0.92)");
      glow(c, 560, 1280, 500, [255, 150, 110], 0.12);
    });
    withCam(c, cm, 0.6, () => { fillRidge(c, 1352, 4.2, 95, "#4a2142"); });
    // distant birds
    withCam(c, cm, 0.45, () => {
      const bt = t < 20 ? t : t - 52;
      const vis = t < 20 ? 1 : seg(t, 55.2, 56.2);
      if (vis > 0) {
        c.globalAlpha = vis;
        farBird(c, 250 + bt * 26, 760 - bt * 6, 1.2, bt * 9);
        farBird(c, 315 + bt * 24, 800 - bt * 5, 1.0, bt * 9 + 1.7);
        farBird(c, 200 + bt * 25, 830 - bt * 4, 0.9, bt * 9 + 3.1);
        c.globalAlpha = 1;
      }
    });
    withCam(c, cm, 1, () => {
      c.fillStyle = INK; c.beginPath(); c.moveTo(-900, 3000);
      for (const [x, y] of PEAK) c.lineTo(x, y);
      c.lineTo(2200, 3000); c.fill();
      // warm rim from the sun behind
      P.lights = [{ x: -40, y: -380, r: 380, c: [255, 170, 110], a: 0.14 }];
      const info = person(c, P);
      if (res.flash > 0 && info.phone) {
        const w = info.world(info.phone);
        glow(c, w[0], w[1], 520, [90, 150, 255], 0.75 * res.flash);
      }
      if (res.drop) {
        const dt = res.drop.dt, g = 1500;
        const hp0 = info.world([122, -450]), ph0 = info.world([128, -418]);
        const hx = hp0[0] + 60 * dt, hy = hp0[1] - 120 * dt + 0.5 * g * dt * dt;
        const px = ph0[0] + 90 * dt, py = ph0[1] - 90 * dt + 0.5 * g * dt * dt;
        if (hy < 2400) headphonesShape(c, hx, hy, 0.3 + dt * 5, 0.38);
        if (py < 2400) {
          const ga = 1 - seg(dt, 0.05, 0.75);
          c.save(); c.translate(px, py); c.rotate(dt * 9); c.fillStyle = INK;
          c.beginPath(); c.roundRect(-6, -13, 12, 26, 3); c.fill();
          c.restore();
          glow(c, px, py, 90, [110, 170, 255], 0.7 * ga);
        }
      }
    });
    if (fade < 1) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(0,0,0,${1 - fade})`; c.fillRect(0, 0, W, H); c.restore(); }
  }

  // =====================================================================
  // SCENE: BED (3-10)
  // =====================================================================
  function sceneBed(c, t) {
    const lt = t - 3;
    const u = ease(seg(lt, 0, 7.2));
    const cm = { x: lerp(560, 400, u), y: lerp(1030, 1120, u), z: lerp(1.15, 1.6, u) };
    const buzz = (lt > 1.0 && lt < 1.6) || (lt > 2.5 && lt < 3.1);
    const screen = lt > 1.0 ? lerp(1, 0.85, seg(lt, 1.6, 4)) : 0;
    // wall + window
    withCam(c, cm, 0.6, () => {
      bigRect(c, vgrad(c, 0, 1700, [[0, "#140e2a"], [0.5, "#2c1c48"], [1, "#4e2a52"]]));
      c.save();
      c.beginPath(); c.rect(600, 360, 400, 640); c.clip();
      c.fillStyle = vgrad(c, 360, 1000, [[0, "#26194a"], [0.45, "#a04a6c"], [0.8, "#f08a5c"], [1, "#ffc07a"]]);
      c.fillRect(600, 360, 400, 640);
      glow(c, 860, 990, 260, [255, 190, 120], 0.5);
      c.fillStyle = "#3a1a3c";
      for (let i = 0; i < 9; i++) { const bx = 600 + i * 48, bh = 40 + ((i * 53) % 70); c.fillRect(bx, 1000 - bh, 44, bh); }
      c.restore();
      c.strokeStyle = INK; c.lineWidth = 24; c.strokeRect(600, 360, 400, 640);
      c.lineWidth = 12; line(c, [800, 360], [800, 1000], 12); line(c, [600, 690], [1000, 690], 12);
      // curtains
      c.fillStyle = INK;
      for (const [x0, d] of [[560, 1], [1040, -1]]) {
        c.beginPath(); c.moveTo(x0 - 40 * d, 300);
        for (let y = 300; y <= 1120; y += 40) c.lineTo(x0 + d * (30 + 14 * Math.sin(y * 0.03 + lt * 0.8)), y);
        c.lineTo(x0 - 60 * d, 1120); c.fill();
      }
      c.fillRect(480, 290, 680, 22);
      // warm light patch on wall
      c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = "rgba(255,150,100,0.07)";
      c.beginPath(); c.moveTo(600, 1000); c.lineTo(1000, 1000); c.lineTo(720, 1300); c.lineTo(240, 1300); c.fill(); c.restore();
    });
    withCam(c, cm, 1, () => {
      // foreground into tmp for clipped lighting
      tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, W, H); tc.setTransform(c.getTransform());
      const T = tc; T.fillStyle = INK; T.strokeStyle = INK; T.lineCap = "round";
      // nightstand + lamp
      T.fillRect(30, 1244, 236, 1200);
      T.beginPath(); T.moveTo(70, 1244); T.lineTo(130, 1244); T.lineTo(112, 1150); T.lineTo(88, 1150); T.fill();
      T.beginPath(); T.moveTo(52, 1150); T.lineTo(148, 1150); T.lineTo(124, 1060); T.lineTo(76, 1060); T.fill();
      // bed
      T.beginPath(); T.roundRect(296, 1290, 1300, 1200, 26); T.fill();
      T.beginPath(); T.ellipse(440, 1270, 125, 34, 0, 0, Math.PI * 2); T.fill();
      // blanket
      T.beginPath(); T.moveTo(470, 1300); T.bezierCurveTo(480, 1220, 540, 1185, 600, 1192);
      T.bezierCurveTo(700, 1200, 740, 1222, 800, 1214); T.bezierCurveTo(880, 1205, 930, 1180, 1000, 1200);
      T.bezierCurveTo(1080, 1220, 1150, 1250, 1300, 1260); T.lineTo(1300, 1300); T.fill();
      // head on pillow
      const turn = keys(lt, [[2.0, 0], [2.8, -0.28], [4.3, -0.3], [5.4, 0.05]]);
      const lift = keys(lt, [[5.0, 0], [6.2, -6]]);
      T.save(); T.translate(440, 1222 + lift); T.rotate(-Math.PI / 2 + turn);
      const r = 50; T.beginPath(); T.arc(0, 0, r, 0, Math.PI * 2); T.fill();
      T.beginPath(); T.ellipse(r * 0.3, r * 0.45, r * 0.62, r * 0.5, 0.3, 0, Math.PI * 2); T.fill();
      T.beginPath(); T.moveTo(r * 0.8, -r * 0.22); T.lineTo(r * 1.17, r * 0.16); T.lineTo(r * 0.8, r * 0.32); T.fill();
      T.beginPath(); T.ellipse(-r * 0.5, -r * 0.2, r * 0.7, r * 0.8, 0, 0, Math.PI * 2); T.fill();
      T.restore();
      // arm + phone
      const phoneRest = [215 + (buzz ? 2.5 * Math.sin(lt * 190) : 0), 1236];
      let hand = null;
      if (lt > 1.6) {
        const grope = lt > 2.4 && lt < 4.3 ? [20 * Math.sin(lt * 5.3), -9 * Math.abs(Math.sin(lt * 6.1))] : [0, 0];
        const base = keys(lt, [[1.6, [560, 1236]], [2.4, [340, 1168]], [3.3, [300, 1214]], [4.3, [226, 1226]], [4.6, [224, 1224]], [5.9, [462, 1078]]]);
        const hold = lt > 5.9 ? [3 * Math.sin(lt * 3), 2 * Math.sin(lt * 2.2)] : [0, 0];
        hand = [base[0] + grope[0] * (1 - seg(lt, 4.0, 4.3)) + hold[0], base[1] + grope[1] * (1 - seg(lt, 4.0, 4.3)) + hold[1]];
        const [E, Hd] = ik(520, 1240, hand[0], hand[1], 145, 136, 1);
        line(T, [520, 1240], E, 31); line(T, E, Hd, 27);
        T.beginPath(); T.arc(Hd[0], Hd[1], 17, 0, Math.PI * 2); T.fill();
        hand = Hd;
      }
      const inHand = lt >= 4.45;
      let ph, pang;
      if (!inHand) { ph = phoneRest; pang = 0; }
      else {
        const k = ease(seg(lt, 4.6, 5.9));
        ph = [hand[0] + lerp(0, 0, k), hand[1] + lerp(-4, 14, k)];
        pang = lerp(0, 0.15, k);
      }
      T.save(); T.translate(ph[0], ph[1]); T.rotate(pang); T.beginPath(); T.roundRect(-34, -5, 68, 10, 3); T.fill(); T.restore();
      // lighting on everything black in the foreground
      T.globalCompositeOperation = "source-atop";
      const up = inHand ? ease(seg(lt, 4.6, 5.9)) : 0;
      const lx = ph[0], ly = ph[1] + lerp(-40, 70, up);
      if (screen > 0) {
        const g = T.createRadialGradient(lx, ly, 0, lx, ly, 330);
        g.addColorStop(0, rgba([170, 215, 255], 0.9 * screen)); g.addColorStop(0.35, rgba([80, 130, 255], 0.45 * screen)); g.addColorStop(1, rgba([40, 70, 200], 0));
        T.fillStyle = g; T.fillRect(lx - 340, ly - 340, 680, 680);
      }
      const g2 = T.createLinearGradient(0, 1150, 0, 1320);
      g2.addColorStop(0, "rgba(255,150,110,0.16)"); g2.addColorStop(1, "rgba(255,150,110,0)");
      T.fillStyle = g2; T.fillRect(400, 1100, 1200, 260);
      T.globalCompositeOperation = "source-over";
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tmp, 0, 0); c.restore();
      if (screen > 0) {
        c.fillStyle = rgba([200, 230, 255], 0.95 * screen);
        c.save(); c.translate(ph[0], ph[1]); c.rotate(pang); c.fillRect(-30, inHand && up > 0.5 ? 3 : -6, 60, 3); c.restore();
        glow(c, lx, ly + (inHand ? 0 : -10), 240, [100, 160, 255], 0.55 * screen);
      }
    });
  }

  // =====================================================================
  // SCENE: SHOWER (10-17)
  // =====================================================================
  const R2 = rng(22);
  const drops = Array.from({ length: 340 }, () => ({ ox: 392 + R2() * 96, a: (R2() - 0.5) * 0.5, v: 1500 + R2() * 600, off: R2(), len: 28 + R2() * 40, front: R2() < 0.55 }));
  const steam = Array.from({ length: 16 }, () => ({ x: R2() * 1100, y: 900 + R2() * 900, r: 160 + R2() * 220, sp: 30 + R2() * 40, ph: R2() * 6 }));
  const splash = Array.from({ length: 40 }, () => ({ x: 200 + R2() * 600, off: R2(), sp: 1.5 + R2() * 2 }));
  const BEAT = 60 / 96;
  function sceneShower(c, t) {
    const lt = t - 10;
    const k = ease(seg(lt, 0, 3.6)), k2 = ease(seg(lt, 3.6, 7.2));
    const cm = { x: lerp(470, 560, k) + 130 * k2, y: lerp(640, 1080, k) + 20 * k2, z: lerp(1.65, 1.0, k) + 0.14 * k2 };
    withCam(c, cm, 0.85, () => {
      bigRect(c, vgrad(c, 0, 1800, [[0, "#2c1638"], [0.35, "#7e3a5e"], [0.7, "#e07b5c"], [1, "#ffbe7c"]]));
      c.strokeStyle = "rgba(255,230,210,0.07)"; c.lineWidth = 3;
      for (let x = -200; x < 1400; x += 96) line(c, [x, -400], [x, 2400], 3);
      for (let y = -400; y < 2400; y += 96) line(c, [-400, y], [1500, y], 3);
      // small high window
      c.fillStyle = "rgba(255,225,170,0.55)"; c.fillRect(130, 140, 200, 260);
      glow(c, 230, 270, 420, [255, 200, 140], 0.35);
      c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(130, 140, 200, 260); line(c, [230, 140], [230, 400], 10);
    });
    withCam(c, cm, 1, () => {
      c.strokeStyle = INK; c.fillStyle = INK; c.lineCap = "round"; c.lineJoin = "round";
      c.lineWidth = 22; c.beginPath(); c.moveTo(300, -300); c.lineTo(300, 360); c.quadraticCurveTo(300, 420, 360, 450); c.lineTo(420, 480); c.stroke();
      c.save(); c.translate(440, 494); c.rotate(0.12); c.beginPath(); c.roundRect(-62, -16, 124, 30, 12); c.fill(); c.restore();
      // floor
      c.fillRect(-800, 1760, 3000, 1200);
      // water behind
      const drawDrops = (front) => {
        c.save(); c.lineCap = "round";
        for (const d of drops) {
          if (d.front !== front) continue;
          const dy = Math.cos(d.a), dx = Math.sin(d.a);
          const life = (1760 - 508) / (d.v * dy);
          const tt = frac(lt / life + d.off) * life;
          const x = d.ox + dx * d.v * tt, y = 508 + dy * d.v * tt;
          c.strokeStyle = front ? "rgba(225,238,255,0.30)" : "rgba(210,228,255,0.45)";
          c.lineWidth = front ? 2.6 : 2;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x - dx * d.len * 2.2, y - dy * d.len * 2.2); c.stroke();
        }
        c.restore();
      };
      drawDrops(false);
      // speaker + phone on shelf
      c.fillStyle = INK; c.fillRect(760, 1180, 600, 18);
      c.beginPath(); c.roundRect(800, 1046, 170, 134, 26); c.fill();
      c.strokeStyle = "rgba(255,220,200,0.12)"; c.lineWidth = 3;
      c.beginPath(); c.arc(885, 1113, 42, 0, Math.PI * 2); c.stroke();
      const pulse = Math.exp(-frac(lt / BEAT) * 5);
      glow(c, 940, 1066, 40, [255, 170, 90], 0.6 + 0.3 * pulse);
      c.save(); c.translate(1020, 1120); c.rotate(-0.14);
      c.fillStyle = INK; c.beginPath(); c.roundRect(-44, -82, 88, 164, 14); c.fill();
      const sg = c.createLinearGradient(0, -74, 0, 74); sg.addColorStop(0, "#5b8cff"); sg.addColorStop(1, "#9a5cff");
      c.fillStyle = sg; c.beginPath(); c.roundRect(-37, -74, 74, 148, 10); c.fill();
      c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); c.arc(0, -14, 22 + 3 * pulse, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#7f6cff"; c.beginPath(); c.arc(0, -14, 8, 0, Math.PI * 2); c.fill();
      c.restore();
      glow(c, 1020, 1120, 260, [110, 140, 255], 0.35);
      // sound rings
      c.save(); c.globalCompositeOperation = "lighter";
      const nb = Math.floor(lt / BEAT);
      for (let i = 0; i < 4; i++) {
        const age = lt - (nb - i) * BEAT;
        if (age < 0) continue;
        const a = 0.28 * (1 - age / (4 * BEAT));
        if (a <= 0) continue;
        c.strokeStyle = `rgba(255,235,220,${a})`; c.lineWidth = 4;
        c.beginPath(); c.arc(885, 1113, 100 + age * 230, Math.PI * 0.62, Math.PI * 1.38); c.stroke();
      }
      c.restore();
      // person under water, washing hair, swaying to the speaker
      const bob = Math.sin((lt / BEAT) * Math.PI * 2);
      const P = { x: 545, y: 1760, s: 1.55, f: -1, tilt: -0.35 + 0.05 * bob, lean: 0.025 * Math.sin(lt * 1.6),
        handR: [lerp(20, 10, 0.5 + 0.5 * Math.sin(lt * 4)), -640 + 10 * Math.sin(lt * 4)], handL: [-40, -612 + 10 * Math.cos(lt * 4)], bendR: 1, bendL: -1, hair: "long",
        lights: [{ x: 60, y: -610, r: 260, c: [215, 230, 255], a: 0.22 }, { x: 260, y: -500, r: 400, c: [255, 170, 120], a: 0.12 }] };
      person(c, P);
      drawDrops(true);
      // splashes on the floor + head
      c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = "rgba(225,238,255,0.5)";
      for (const s of splash) {
        const a = frac(lt * s.sp + s.off);
        const rr = 3 + a * 16;
        c.globalAlpha = 1 - a;
        c.beginPath(); c.ellipse(s.x, 1760, rr * 1.6, rr * 0.4, 0, Math.PI, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1; c.restore();
      // steam
      for (const s of steam) {
        const y = s.y - ((lt * s.sp) % 900);
        const g = c.createRadialGradient(s.x, y, 0, s.x, y, s.r);
        g.addColorStop(0, "rgba(255,240,235,0.085)"); g.addColorStop(1, "rgba(255,240,235,0)");
        c.fillStyle = g; c.fillRect(s.x - s.r, y - s.r, s.r * 2, s.r * 2);
      }
    });
  }

  // =====================================================================
  // SCENE: STREET (17-24)
  // =====================================================================
  const R3 = rng(33);
  function buildRow(n, x0, wmin, wmax, hmin, hmax, rr) {
    const out = []; let x = x0;
    for (let i = 0; i < n; i++) { const w = wmin + rr() * (wmax - wmin), h = hmin + rr() * (hmax - hmin); out.push([x, w, h, rr()]); x += w + rr() * 20; }
    return out;
  }
  const farB = buildRow(40, -900, 90, 200, 150, 420, R3);
  const midB = buildRow(34, -900, 130, 260, 260, 620, R3);
  const peds = [
    { X: 640, s: 1.14, layer: 1, hair: "bun", ph: 0.4 }, { X: 1010, s: 0.86, layer: 0, hair: "cap", ph: 1.9 },
    { X: 1380, s: 1.1, layer: 1, hair: "short", ph: 2.6 }, { X: 1650, s: 0.88, layer: 0, hair: "long", ph: 0.9 },
    { X: 1900, s: 1.16, layer: 1, hair: "pony", ph: 3.3 }, { X: 2350, s: 0.84, layer: 0, hair: "short", ph: 1.2 },
    { X: 2480, s: 1.12, layer: 1, hair: "cap", ph: 2.1 },
  ];
  function sceneStreet(c, t) {
    const lt = t - 17;
    const px = 300 + 150 * lt;
    const cm = { x: px + 70, y: 1140, z: lerp(1.0, 1.1, ease(seg(lt, 0, 7))) };
    withCam(c, cm, 0.05, () => {
      bigRect(c, vgrad(c, 0, 1520, [[0, "#552a60"], [0.32, "#c0505e"], [0.6, "#ef8754"], [0.82, "#ffbd6c"], [1, "#ffe1a4"]]));
      glow(c, 760, 1330, 620, [255, 200, 120], 0.5);
      c.fillStyle = "rgba(255,240,200,0.95)"; c.beginPath(); c.arc(760, 1330, 92, 0, Math.PI * 2); c.fill();
    });
    withCam(c, cm, 0.25, () => {
      c.fillStyle = "rgba(176,84,96,0.62)";
      for (const [x, w, h] of farB) c.fillRect(x, 1500 - h, w, h + 400);
    });
    withCam(c, cm, 0.55, () => {
      c.fillStyle = "#6a2a3e";
      for (const [x, w, h, q] of midB) {
        c.fillRect(x, 1530 - h, w, h + 400);
        if (q > 0.7) c.fillRect(x + w * 0.3, 1530 - h - 50, 10, 50);
        if (q < 0.2) { c.fillRect(x + w * 0.5, 1530 - h - 40, 50, 40); }
      }
    });
    withCam(c, cm, 1, () => {
      c.fillStyle = INK; c.fillRect(-1500, 1522, 6000, 1400);
      c.strokeStyle = INK; c.fillStyle = INK; c.lineCap = "round";
      for (let x = -200; x < 3200; x += 640) {
        line(c, [x, 1530], [x, 640], 16); line(c, [x, 650], [x + 90, 662], 10);
        c.beginPath(); c.roundRect(x + 70, 656, 60, 22, 8); c.fill();
      }
      // wires
      c.lineWidth = 3; c.beginPath();
      for (let x = -1000; x < 3500; x += 640) { c.moveTo(x - 640, 560); c.quadraticCurveTo(x - 320, 640, x, 560); }
      c.stroke();
      const drawPed = (pd) => {
        const x = pd.X - 135 * lt;
        const gy = pd.layer ? 1604 : 1532;
        person(c, { x, y: gy, s: pd.s, f: -1, stride: 0.9, walk: lt * Math.PI * 2 * 0.85 + pd.ph, tilt: 0.68, hair: pd.hair,
          color: pd.layer ? INK : "#1e0c18", phone: "R", handR: [92, -440], handL: null, glow: 0.95 });
      };
      for (const pd of peds) if (!pd.layer) drawPed(pd);
      const ph = lt * Math.PI * 2 * 0.9;
      const bob = Math.sin(lt * Math.PI * 2 / (60 / 112) * 0.5);
      person(c, { x: px, y: 1566, s: 1.02, f: 1, stride: 1, walk: ph, tilt: 0.1 + 0.05 * bob, headphones: true, hair: "short",
        lights: [{ x: 120, y: -560, r: 300, c: [255, 190, 130], a: 0.25 }] });
      for (const pd of peds) if (pd.layer) drawPed(pd);
    });
  }

  // =====================================================================
  // SCENE: METRO (24-32)
  // =====================================================================
  const R4 = rng(44);
  const cityB = buildRow(60, 0, 60, 160, 80, 320, R4).map((b) => [...b, Array.from({ length: 6 }, () => [R4(), R4(), R4()])]);
  const streaks = Array.from({ length: 30 }, () => [R4() * 3000, 780 + R4() * 440, 80 + R4() * 260, R4()]);
  const riders = [
    { x: 160, f: 1, hair: "bun", tilt: 0.72 }, { x: 470, f: 1, hair: "cap", tilt: 0.62 }, { x: 760, f: 1, hair: "long", tilt: 0.7 },
    { x: 1070, f: 1, hair: "short", tilt: 0.66 }, { x: 1370, f: -1, hair: "pony", tilt: 0.7 }, { x: 1660, f: 1, hair: "short", tilt: 0.74 },
    { x: 1960, f: -1, hair: "bun", tilt: 0.64 }, { x: 2260, f: 1, hair: "cap", tilt: 0.7 },
  ];
  function sceneMetro(c, t) {
    const lt = t - 24;
    const u = seg(lt, 0, 8);
    const cm = { x: lerp(520, 1720, ease(u) * 0.7 + u * 0.3), y: 1130, z: lerp(1.14, 1.22, u), sy: 3 * Math.sin(lt * 7.1) + 1.6 * Math.sin(lt * 13.3), r: 0.0025 * Math.sin(lt * 2.3) };
    withCam(c, cm, 1, () => {
      bigRect(c, vgrad(c, 300, 1700, [[0, "#0b0d24"], [0.35, "#1b2050"], [0.75, "#2b2a62"], [1, "#151538"]]));
      // windows with the night city flying by
      c.save(); c.beginPath();
      for (let x = -600; x < 3400; x += 500) c.roundRect(x + 50, 760, 400, 480, 44);
      c.clip();
      c.fillStyle = vgrad(c, 760, 1240, [[0, "#081030"], [0.5, "#243170"], [1, "#7a3f7a"]]); c.fillRect(-1000, 700, 5000, 600);
      const off = lt * 1100;
      for (const [x0, w, h, q, wins] of cityB) {
        const span = 60 * 120;
        const x = ((x0 - off) % span + span) % span - 1000;
        c.fillStyle = "#111637"; c.fillRect(x, 1240 - h, w, h);
        for (const [a, b, on] of wins) if (on > 0.45) { c.fillStyle = "rgba(255,205,140,0.7)"; c.fillRect(x + a * (w - 12), 1240 - h + b * h * 0.9, 9, 12); }
      }
      c.save(); c.globalCompositeOperation = "lighter";
      for (const [x0, y, len, q] of streaks) {
        const x = ((x0 - lt * 2600 * (0.6 + q)) % 3800 + 3800) % 3800 - 800;
        c.strokeStyle = q > 0.5 ? "rgba(255,190,140,0.5)" : "rgba(140,180,255,0.45)"; c.lineWidth = 3;
        line(c, [x, y], [x + len, y], 3);
      }
      const fl = frac(lt / 1.6);
      const bx = lerp(3400, -1200, fl);
      const g = c.createLinearGradient(bx - 300, 0, bx + 300, 0);
      g.addColorStop(0, "rgba(255,220,180,0)"); g.addColorStop(0.5, "rgba(255,220,180,0.32)"); g.addColorStop(1, "rgba(255,220,180,0)");
      c.fillStyle = g; c.fillRect(bx - 300, 700, 600, 600);
      c.restore();
      c.restore();
      // window frames
      c.strokeStyle = "#06060f"; c.lineWidth = 16;
      for (let x = -600; x < 3400; x += 500) { c.beginPath(); c.roundRect(x + 50, 760, 400, 480, 44); c.stroke(); }
      // ceiling light strip
      glow(c, cm.x, 380, 700, [150, 170, 255], 0.12);
      c.fillStyle = "rgba(200,215,255,0.25)"; c.fillRect(-1000, 372, 5000, 8);
      // rail + straps
      c.strokeStyle = INK; c.fillStyle = INK; c.lineCap = "round";
      line(c, [-1000, 560], [4000, 560], 14);
      const straps = [];
      for (let x = -400; x < 3400; x += 170) {
        const a = 0.09 * Math.sin(lt * 2.3 + x * 0.01);
        const ex = x + Math.sin(a) * 90, ey = 560 + Math.cos(a) * 90;
        line(c, [x, 560], [ex, ey], 6);
        c.lineWidth = 7; c.beginPath(); c.arc(ex + Math.sin(a) * 20, ey + 20, 20, 0, Math.PI * 2); c.stroke();
        straps.push([x, ex + Math.sin(a) * 20, ey + 38]);
      }
      // poles
      for (let x = 320; x < 3400; x += 1000) line(c, [x, 380], [x, 1700], 14);
      // bench + floor
      c.fillRect(-1000, 1440, 5000, 40); c.fillRect(-1000, 1478, 5000, 200);
      c.fillRect(-1000, 1600, 5000, 900);
      for (const rd of riders) {
        person(c, { x: rd.x, y: 1602, s: 0.95, f: rd.f, sit: true, tilt: rd.tilt + 0.03 * Math.sin(lt * 1.3 + rd.x), hair: rd.hair,
          phone: "R", handR: [94, -334], handL: [70, -300], glow: 0.9 + 0.1 * Math.sin(lt * 3 + rd.x), earbud: rd.x % 3 === 0 });
      }
      // a standing rider holding a strap
      const sx = 1220;
      const st = straps.reduce((b, s) => (Math.abs(s[0] - (sx + 40)) < Math.abs(b[0] - (sx + 40)) ? s : b), straps[0]);
      const SP = { x: sx, y: 1690, s: 1.1, f: 1, tilt: 0.66, phone: "R", handR: [92, -440], hair: "short", glow: 1, headphones: true };
      SP.handL = toLocal(SP, st[1], st[2]);
      person(c, SP);
    });
  }

  // =====================================================================
  // SCENE: RESTAURANT (32-40)
  // =====================================================================
  function sceneRestaurant(c, t) {
    const lt = t - 32;
    const u = ease(seg(lt, 0, 8));
    const cm = { x: 540, y: lerp(1090, 1200, u), z: lerp(1.0, 1.3, u) };
    const flick = 1 + 0.07 * Math.sin(lt * 23) + 0.05 * Math.sin(lt * 37 + 1) + 0.03 * Math.sin(lt * 61);
    const die = seg(lt, 4.6, 5.1);
    const candle = lt < 5.1 ? (1 - die * 0.6) * flick : 0;
    const warm = lt < 5.1 ? candle : Math.max(0, 0.4 * (1 - seg(lt, 5.1, 5.7)));
    const dark = seg(lt, 5.1, 6.0);
    withCam(c, cm, 0.4, () => {
      bigRect(c, vgrad(c, 0, 1600, [[0, "#180e30"], [0.4, "#3c1b58"], [0.72, "#7d3168"], [1, "#b04f68"]]));
      c.save(); c.beginPath(); c.moveTo(220, 1180); c.lineTo(220, 560); c.arc(540, 560, 320, Math.PI, 0); c.lineTo(860, 1180); c.closePath(); c.clip();
      c.fillStyle = vgrad(c, 240, 1180, [[0, "#3a2a72"], [0.5, "#c75a78"], [0.85, "#ff9a66"], [1, "#ffc07e"]]); c.fillRect(200, 200, 700, 1000);
      c.fillStyle = "#3a1a44";
      for (let i = 0; i < 12; i++) { const bh = 60 + ((i * 71) % 160); c.fillRect(220 + i * 56, 1180 - bh, 52, bh); }
      c.restore();
      c.strokeStyle = INK; c.lineWidth = 22;
      c.beginPath(); c.moveTo(220, 1180); c.lineTo(220, 560); c.arc(540, 560, 320, Math.PI, 0); c.lineTo(860, 1180); c.stroke();
      c.lineWidth = 12; line(c, [540, 240], [540, 1180], 12); line(c, [220, 760], [860, 760], 12);
      if (dark > 0) { c.fillStyle = `rgba(8,4,20,${0.35 * dark})`; c.fillRect(-1000, -1000, 3000, 4000); }
    });
    withCam(c, cm, 0.8, () => {
      c.strokeStyle = INK; c.fillStyle = INK;
      line(c, [540, -600], [540, 560], 4);
      c.beginPath(); c.moveTo(480, 560); c.lineTo(600, 560); c.lineTo(650, 650); c.lineTo(430, 650); c.fill();
      glow(c, 540, 700, 300, [255, 170, 100], 0.28);
    });
    withCam(c, cm, 1, () => {
      c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = "round";
      // chairs
      line(c, [150, 1180], [140, 1720], 22); line(c, [930, 1180], [940, 1720], 22);
      c.fillRect(130, 1520, 220, 26); c.fillRect(730, 1520, 220, 26);
      const flame = [540, 1316];
      const L = (p) => { const l = toLocal(p, flame[0], flame[1] - 20); return [{ x: l[0], y: l[1], r: 520, c: [255, 150, 70], a: 0.55 * warm }]; };
      const A = { x: 285, y: 1712, s: 1.0, f: 1, sit: true, tilt: 0.6 + 0.02 * Math.sin(lt), hair: "short", phone: "R", handR: [100, -340], handL: [80, -310], glow: 0.95 };
      A.lights = L(A); person(c, A);
      const B = { x: 795, y: 1712, s: 0.98, f: -1, sit: true, tilt: 0.64 + 0.02 * Math.sin(lt * 1.2), hair: "bun", phone: "R", handR: [100, -340], handL: [80, -310], glow: 0.95 };
      B.lights = L(B); person(c, B);
      // table
      c.fillStyle = INK;
      c.beginPath(); c.moveTo(310, 1440); c.lineTo(770, 1440); c.lineTo(800, 1730); c.lineTo(280, 1730); c.fill();
      c.fillRect(250, 1724, 580, 600);
      c.fillRect(-800, 1720, 3000, 800);
      // plates + glasses + candle
      c.beginPath(); c.ellipse(400, 1438, 60, 8, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(680, 1438, 60, 8, 0, 0, Math.PI * 2); c.fill();
      for (const gx of [455, 625]) {
        c.beginPath(); c.moveTo(gx - 22, 1330); c.quadraticCurveTo(gx - 24, 1384, gx, 1388); c.quadraticCurveTo(gx + 24, 1384, gx + 22, 1330); c.fill();
        line(c, [gx, 1388], [gx, 1434], 5); c.beginPath(); c.ellipse(gx, 1437, 18, 4, 0, 0, Math.PI * 2); c.fill();
      }
      c.fillRect(528, 1330, 24, 110);
      line(c, [540, 1330], [540, 1318], 3);
      if (lt < 5.1) {
        const h = 46 * (1 - die * 0.75) * flick, w = 13 * (1 - die * 0.5);
        const sway = 3 * Math.sin(lt * 9) + die * 6 * Math.sin(lt * 31);
        c.save(); c.translate(flame[0], 1324); c.globalCompositeOperation = "lighter";
        const fg = c.createLinearGradient(0, 0, 0, -h);
        fg.addColorStop(0, "rgba(255,150,60,0.9)"); fg.addColorStop(0.5, "rgba(255,210,120,0.95)"); fg.addColorStop(1, "rgba(255,240,200,0.5)");
        c.fillStyle = fg; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w, -h * 0.2, w * 0.6, -h * 0.7, sway, -h); c.bezierCurveTo(-w * 0.6, -h * 0.7, -w, -h * 0.2, 0, 0); c.fill();
        c.restore();
      } else {
        // ember + smoke
        glow(c, 540, 1318, 18, [255, 120, 40], 0.8 * (1 - seg(lt, 5.1, 5.9)));
        const age = lt - 5.1;
        c.save(); c.lineCap = "round";
        for (let i = 0; i < 26; i++) {
          const q = i / 26;
          const yy = 1316 - q * Math.min(380, age * 160);
          const xx = 540 + Math.sin(q * 7 + lt * 1.7) * 18 * q + q * q * 30 * Math.sin(lt * 0.7);
          const a = 0.26 * (1 - q) * (1 - seg(age, 2.2, 2.9));
          c.fillStyle = `rgba(225,215,235,${a})`;
          c.beginPath(); c.arc(xx, yy, 3 + q * 9, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
      glow(c, flame[0], flame[1] - 10, 460, [255, 150, 70], 0.45 * warm);
      glow(c, flame[0], flame[1] - 10, 120, [255, 200, 120], 0.5 * warm);
    });
  }

  // =====================================================================
  // SCENE: PARK (40-47)
  // =====================================================================
  const R5 = rng(55);
  const tufts = Array.from({ length: 120 }, () => [R5() * 2200 - 500, 8 + R5() * 26, R5()]);
  const motes = Array.from({ length: 40 }, () => [R5() * 1300 - 100, R5() * 1500 + 300, R5() * 6, 1 + R5() * 2.5]);
  const leaves = Array.from({ length: 46 }, () => [800 + R5() * 520, 360 + R5() * 520, 60 + R5() * 110]);
  function scenePark(c, t) {
    const lt = t - 40;
    const u = ease(seg(lt, 0, 7));
    const cm = { x: lerp(600, 500, u), y: lerp(990, 1120, u), z: lerp(1.24, 1.0, u) };
    withCam(c, cm, 0.1, () => {
      bigRect(c, vgrad(c, 0, 1560, [[0, "#3a2462"], [0.3, "#984877"], [0.56, "#ec7b5b"], [0.8, "#ffbf76"], [1, "#ffe5ac"]]));
      glow(c, 260, 1290, 640, [255, 200, 120], 0.55);
      c.fillStyle = "rgba(255,242,205,0.95)"; c.beginPath(); c.arc(260, 1290, 110, 0, Math.PI * 2); c.fill();
    });
    withCam(c, cm, 0.3, () => {
      c.fillStyle = "rgba(160,84,104,0.7)";
      for (let x = -600; x < 1900; x += 90) { const r = 60 + 40 * Math.sin(x * 0.05); c.beginPath(); c.arc(x, 1450 - r * 0.4, r, 0, Math.PI * 2); c.fill(); }
      c.fillRect(-600, 1440, 2600, 400);
    });
    withCam(c, cm, 0.6, () => { fillRidge(c, 1520, 2.1, 40, "#5a2846"); });
    withCam(c, cm, 1, () => {
      c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = "round"; c.lineJoin = "round";
      // ground + grass
      c.fillRect(-800, 1596, 3200, 1200);
      for (const [x, h, q] of tufts) { c.beginPath(); c.moveTo(x - 6, 1600); c.lineTo(x + (q - 0.5) * 10 + 2 * Math.sin(lt * 2 + x), 1600 - h); c.lineTo(x + 6, 1600); c.fill(); }
      // tree
      c.beginPath(); c.moveTo(860, 1600); c.bezierCurveTo(880, 1300, 860, 1100, 885, 860); c.lineTo(935, 860); c.bezierCurveTo(930, 1100, 960, 1300, 980, 1600); c.fill();
      const fly = lt >= 5.0;
      const bounce = fly ? 6 * Math.exp(-(lt - 5) * 5) * Math.sin((lt - 5) * 30) : 0;
      c.lineWidth = 22; c.beginPath(); c.moveTo(900, 900); c.quadraticCurveTo(760, 840, 560, 800 + bounce); c.stroke();
      c.lineWidth = 9; c.beginPath(); c.moveTo(700, 836); c.quadraticCurveTo(650, 780, 640, 740); c.stroke();
      for (const [x, y, r] of leaves) { c.beginPath(); c.arc(x + 4 * Math.sin(lt * 1.1 + y), y + 3 * Math.cos(lt + x), r, 0, Math.PI * 2); c.fill(); }
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(600 + i * 40, 800 - 24 + (i % 2) * 8 + bounce * 0.5, 16, 0, Math.PI * 2); c.fill(); }
      // bench
      c.fillRect(40, 1438, 380, 18); c.fillRect(40, 1300, 380, 16); c.fillRect(40, 1360, 380, 12);
      c.fillRect(60, 1300, 14, 300); c.fillRect(390, 1300, 14, 300);
      // father
      person(c, { x: 220, y: 1600, s: 1.06, f: 1, sit: true, tilt: 0.72 + 0.02 * Math.sin(lt * 0.8), hair: "short", phone: "R", handR: [100, -336], handL: [78, -306], glow: 0.95,
        lights: [{ x: -60, y: -420, r: 300, c: [255, 190, 120], a: 0.18 }] });
      // child
      const raise = keys(lt, [[0.9, 0], [2.0, 1], [5.6, 1], [6.8, 0]]);
      const reach = lt > 2.0 && lt < 5.2 ? Math.sin((lt - 2) * 5) * 10 : 0;
      const cp = { x: 560, y: 1600, s: 0.6, f: 1, headScale: 1.3, hair: "pony", tilt: keys(lt, [[0.6, 0.1], [1.6, -0.62], [5.4, -0.7], [6.8, 0.25]]),
        rise: -8 * raise, handR: lerp2([12, -262], [70 + reach * 0.5, -710 + reach], raise), handL: [-6, -262], bendR: -1,
        lights: [{ x: -80, y: -460, r: 260, c: [255, 190, 120], a: 0.2 }] };
      person(c, cp);
      // the bird
      if (!fly) {
        const peck = Math.sin(lt * 2.2) > 0.85 ? 4 : 0;
        bird(c, 612, 776 + peck * 0.3, 1.0, 0.15, -1);
      } else {
        const v = lt - 5.0;
        const bx = 612 - 260 * v - 60 * v * v, by = 776 - 320 * v - 140 * v * v;
        bird(c, bx, by, 1.0, v * 32, -1);
      }
      // dust motes in the sun
      c.save(); c.globalCompositeOperation = "lighter";
      for (const [x, y, ph, r] of motes) {
        const yy = y - lt * 14 + 10 * Math.sin(lt * 0.7 + ph), xx = x + 18 * Math.sin(lt * 0.5 + ph);
        c.fillStyle = `rgba(255,225,170,${0.25 + 0.2 * Math.sin(lt * 1.7 + ph)})`;
        c.beginPath(); c.arc(xx, yy, r, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    });
  }

  // =====================================================================
  // SCENE: CLIMAX (47-52)
  // =====================================================================
  const R6 = rng(66);
  const NOTI = 64;
  const items = Array.from({ length: NOTI }, (_, i) => ({
    t: 47 + 5 * Math.pow(i / NOTI, 0.55), x: 60 + R6() * 960, y: 120 + R6() * 1680, type: Math.floor(R6() * 5),
    hue: [[255, 70, 110], [90, 200, 255], [255, 200, 60], [140, 110, 255], [70, 230, 160]][Math.floor(R6() * 5)],
    sc: 0.7 + R6() * 0.6, rot: (R6() - 0.5) * 0.3, front: R6() < 0.22, ph: R6() * 6,
  }));
  for (const it of items) if (it.front && Math.hypot(it.x - 640, it.y - 900) < 380) it.front = false;
  function heart(c, s) { c.beginPath(); c.moveTo(0, s * 0.35); c.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.45); c.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35); c.fill(); }
  function bell(c, s) {
    c.beginPath(); c.moveTo(-s * 0.6, s * 0.35); c.quadraticCurveTo(-s * 0.5, -s * 0.7, 0, -s * 0.7); c.quadraticCurveTo(s * 0.5, -s * 0.7, s * 0.6, s * 0.35); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, s * 0.48, s * 0.16, 0, Math.PI * 2); c.fill();
  }
  function drawItem(c, it, t) {
    const age = t - it.t; if (age < 0) return;
    const k = easeBack(age / 0.2);
    c.save(); c.translate(it.x + 8 * Math.sin(t * 2 + it.ph), it.y - age * 12); c.rotate(it.rot); c.scale(it.sc * k, it.sc * k);
    const hot = Math.exp(-age * 6);
    if (it.type === 0) {
      c.fillStyle = "rgba(246,248,255,0.93)"; c.beginPath(); c.roundRect(-150, -56, 300, 112, 30); c.fill();
      c.fillStyle = rgba(it.hue, 1); c.beginPath(); c.roundRect(-128, -36, 72, 72, 18); c.fill();
      c.fillStyle = "#fff"; heart(c, 22);
      c.fillStyle = "#ff3b5c"; c.beginPath(); c.arc(142, -50, 17, 0, Math.PI * 2); c.fill();
    } else if (it.type === 1) {
      c.fillStyle = "#07070c"; c.beginPath(); c.roundRect(-84, -150, 168, 300, 26); c.fill();
      const g = c.createLinearGradient(-76, -140, 76, 140);
      const h2 = [(it.hue[1] + 80) % 255, it.hue[2], it.hue[0]];
      g.addColorStop(0, rgba(it.hue, 1)); g.addColorStop(0.5 + 0.4 * Math.sin(t * 6 + it.ph), rgba(h2, 1)); g.addColorStop(1, "#1b1040");
      c.fillStyle = g; c.beginPath(); c.roundRect(-74, -140, 148, 280, 18); c.fill();
      c.fillStyle = "rgba(255,255,255,0.9)"; c.beginPath(); c.moveTo(-18, -26); c.lineTo(26, 0); c.lineTo(-18, 26); c.fill();
    } else if (it.type === 2) {
      c.fillStyle = rgba(it.hue, 1); c.beginPath(); c.arc(0, 0, 64, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#fff"; bell(c, 42);
    } else if (it.type === 3) {
      c.fillStyle = "#ff3b5c"; heart(c, 70);
    } else {
      c.fillStyle = rgba(it.hue, 1); c.beginPath(); c.roundRect(-70, -70, 140, 140, 34); c.fill();
      c.strokeStyle = "#fff"; c.lineWidth = 10; c.lineCap = "round";
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-30, 30, 22 + i * 22, -Math.PI / 2, 0); c.stroke(); }
    }
    c.restore();
    if (hot > 0.02) glow(c, it.x, it.y, 220 * it.sc, it.hue, 0.5 * hot);
  }
  function sceneClimax(c, t) {
    const lt = t - 47;
    const u = seg(lt, 0, 5);
    const amp = 26 * u * u;
    const cm = { x: lerp(560, 620, ease(u)), y: lerp(980, 900, ease(u)), z: lerp(1.0, 2.15, Math.pow(u, 1.6)),
      sx: amp * (Math.sin(lt * 53) + 0.5 * Math.sin(lt * 97)), sy: amp * (Math.cos(lt * 61) + 0.5 * Math.sin(lt * 89)), r: 0.012 * u * u * Math.sin(lt * 41) };
    let lastPing = -9; for (const it of items) if (it.t <= t) lastPing = it.t;
    const ping = Math.exp(-(t - lastPing) * 9);
    withCam(c, cm, 0.15, () => {
      bigRect(c, vgrad(c, 0, 1920, [[0, "#04061c"], [0.5, lerp(0, 1, u) > 0.5 ? "#1a1f7a" : "#121a5a"], [1, "#3b0f4a"]]));
      glow(c, 700, 1100, 1100, [255, 60, 140], 0.25 * u + 0.25 * ping * u);
      glow(c, 300, 600, 900, [60, 120, 255], 0.3 + 0.2 * ping);
    });
    withCam(c, cm, 0.45, () => { for (const it of items) if (!it.front) drawItem(c, it, t); });
    withCam(c, cm, 1, () => {
      const P = { x: 470, y: 2720, s: 3.25, f: 1, tilt: 0.42 + 0.03 * Math.sin(lt * 17) * u, headphones: true, phone: "R", handR: [95, -455], hair: "short",
        glow: 0.75 + 0.15 * Math.sin(lt * 31) + 0.25 * ping };
      const info = person(c, P);
      // pulsing sound rings from the ear
      const ear = info.world([info.hc[0] - 6, info.hc[1] + 4]);
      c.save(); c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 6; i++) {
        const ph = frac(lt * (1.2 + u * 3) + i / 6);
        c.strokeStyle = `rgba(255,120,200,${0.35 * (1 - ph) * (0.4 + u)})`; c.lineWidth = 6;
        c.beginPath(); c.arc(ear[0], ear[1], 160 + ph * 520, 0, Math.PI * 2); c.stroke();
      }
      c.restore();
    });
    withCam(c, cm, 0.6, () => { for (const it of items) if (it.front) drawItem(c, it, t); });
    // strobe near the end
    const strobe = u > 0.75 && Math.sin(lt * 70) > 0.2 ? 0.16 * seg(u, 0.75, 1) : 0;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (strobe > 0) { c.fillStyle = `rgba(255,255,255,${strobe})`; c.fillRect(0, 0, W, H); }
    c.fillStyle = `rgba(255,40,120,${0.08 * ping * u})`; c.fillRect(0, 0, W, H);
    c.restore();
  }

  // =====================================================================
  // compositor
  // =====================================================================
  const SCENES = [
    [0, 3, sceneMountain], [3, 10, sceneBed], [10, 17, sceneShower], [17, 24, sceneStreet], [24, 32, sceneMetro],
    [32, 40, sceneRestaurant], [40, 47, scenePark], [47, 52, sceneClimax], [52, 60.5, sceneMountain],
  ];
  const XF = new Set([10, 17, 24, 32, 40]);
  const XH = 0.25;
  // vignette + grain
  const vig = mk(); { const v = vig.getContext("2d"); const g = v.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.72); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.55)"); v.fillStyle = g; v.fillRect(0, 0, W, H); }
  const grains = [0, 1, 2, 3].map((k) => {
    const g = document.createElement("canvas"); g.width = 256; g.height = 256; const gc = g.getContext("2d");
    const im = gc.createImageData(256, 256); const r = rng(900 + k);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.floor(r() * 255); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    gc.putImageData(im, 0, 0); return g;
  });
  function clear(c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.fillStyle = "#000"; c.fillRect(0, 0, W, H); }
  function drawScene(c, i, t) { clear(c); c.save(); SCENES[i][2](c, t); c.restore(); }
  function idx(t) { for (let i = 0; i < SCENES.length; i++) if (t < SCENES[i][1]) return i; return SCENES.length - 1; }

  window.renderFrame = function (t) {
    t = clamp(t, 0, 59.999);
    const i = idx(t);
    let b = null;
    const start = SCENES[i][0], end = SCENES[i][1];
    if (XF.has(start) && t - start < XH) b = start;
    else if (XF.has(end) && end - t < XH) b = end;
    if (b !== null) {
      const iPrev = idx(b - 0.001), iNext = idx(b + 0.001);
      drawScene(ba, iPrev, t); drawScene(bb, iNext, t);
      clear(ctx); ctx.drawImage(bufA, 0, 0);
      ctx.globalAlpha = sm((t - (b - XH)) / (2 * XH)); ctx.drawImage(bufB, 0, 0); ctx.globalAlpha = 1;
    } else {
      drawScene(ctx, i, t);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(vig, 0, 0);
    const blackish = (t < 0.4) || (t > 59.6);
    if (!blackish) {
      ctx.save(); ctx.globalCompositeOperation = "overlay"; ctx.globalAlpha = 0.07;
      const g = grains[Math.floor(t * 30) % 4];
      const pat = ctx.createPattern(g, "repeat");
      const o = Math.floor(t * 30) * 37 % 256;
      ctx.translate(-o, -o * 0.7); ctx.fillStyle = pat; ctx.fillRect(0, 0, W + 256, H + 256);
      ctx.restore();
    }
  };
})();
