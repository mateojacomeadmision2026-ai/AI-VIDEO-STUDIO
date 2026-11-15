import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { GlowBuffers, GlowPoints, setColor } from "./GlowPoints";
import { makeCellMaterial } from "./materials";
import { mulberry32 } from "./random";

/**
 * Primer plano de una sinapsis química (escala muy exagerada):
 * botón presináptico con vesículas, hendidura sináptica, espina dendrítica con
 * receptores. `releases` = frames en los que llega un potencial de acción y se
 * libera el contenido de una vesícula. `ltp` (−0.6..1) cambia número de
 * receptores y tamaño de la espina (potenciación / depresión a largo plazo).
 */

const latheFrom = (pts: [number, number][], segments = 64) => {
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.LatheGeometry(curve.getPoints(90), segments);
  g.computeVertexNormals();
  g.setAttribute("aT", new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(-1), 1));
  return g;
};

const PRE: [number, number][] = [
  [0.001, 0.5],
  [0.6, 0.56],
  [1.2, 0.8],
  [1.62, 1.3],
  [1.72, 1.95],
  [1.5, 2.65],
  [1.0, 3.15],
  [0.55, 3.55],
  [0.42, 4.4],
  [0.4, 7],
];
const POST: [number, number][] = [
  [0.001, -0.42],
  [0.65, -0.47],
  [1.25, -0.7],
  [1.55, -1.2],
  [1.45, -1.85],
  [0.95, -2.35],
  [0.42, -2.65],
  [0.34, -3.2],
  [0.4, -3.55],
];

const receptorTop = (r: number) => -0.43 - 0.2 * (r / 1.2) ** 2;

type Particle = { start: THREE.Vector3; target: THREE.Vector3; receptor: number; delay: number; dur: number; drift: THREE.Vector3 };

export const Synapse3D: React.FC<{
  releases: number[];
  ltp?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  opacity?: number;
  ntColor?: string;
  showIons?: boolean;
}> = ({ releases, ltp = 0, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, opacity = 1, ntColor = "#7ff6ff", showIons = true }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  const data = useMemo(() => {
    const r = mulberry32(77);
    const pre = latheFrom(PRE);
    const post = latheFrom(POST);
    // espina → dendrita (eje horizontal)
    const shaft = new THREE.CylinderGeometry(0.95, 0.95, 14, 48, 1, true);
    shaft.rotateZ(Math.PI / 2);
    shaft.translate(0, -4.35, 0);
    shaft.setAttribute("aT", new THREE.Float32BufferAttribute(new Array(shaft.attributes.position.count).fill(-1), 1));
    // densidad postsináptica
    const psd = new THREE.CylinderGeometry(1.05, 1.15, 0.06, 48);
    psd.translate(0, -0.5, 0);
    psd.setAttribute("aT", new THREE.Float32BufferAttribute(new Array(psd.attributes.position.count).fill(-1), 1));
    // zona activa presináptica
    const az = new THREE.CylinderGeometry(0.8, 0.7, 0.05, 40);
    az.translate(0, 0.56, 0);
    az.setAttribute("aT", new THREE.Float32BufferAttribute(new Array(az.attributes.position.count).fill(-1), 1));

    // Receptores (posiciones fijas; los primeros 7 son la base)
    const recs: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 16; i++) {
      const rr = 0.2 + 0.85 * Math.sqrt((i + 0.5) / 16);
      const a = i * golden + 0.4;
      recs.push(new THREE.Vector3(Math.cos(a) * rr, receptorTop(rr), Math.sin(a) * rr));
    }
    // Orden: base primero (los más centrales y repartidos)
    const order = [0, 3, 5, 8, 10, 13, 15, 1, 6, 11, 2, 7, 12, 4, 9, 14];
    const receptors = order.map((i) => recs[i]);

    // Vesículas: acopladas (zona activa) + reserva
    const docked: THREE.Vector3[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const rr = 0.25 + (i % 2) * 0.4;
      docked.push(new THREE.Vector3(Math.cos(a) * rr, 0.78 + (i % 3) * 0.04, Math.sin(a) * rr));
    }
    const reserve: THREE.Vector3[] = [];
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2;
      const rr = Math.sqrt(r()) * 1.15;
      reserve.push(new THREE.Vector3(Math.cos(a) * rr, 1.15 + r() * 1.3, Math.sin(a) * rr));
    }
    const vesGeo = new THREE.IcosahedronGeometry(0.17, 3);
    vesGeo.setAttribute("aT", new THREE.Float32BufferAttribute(new Array(vesGeo.attributes.position.count).fill(-1), 1));
    const recGeo = new THREE.CylinderGeometry(0.075, 0.09, 0.26, 14);
    recGeo.setAttribute("aT", new THREE.Float32BufferAttribute(new Array(recGeo.attributes.position.count).fill(-1), 1));

    // Partículas por liberación (precalculadas con semilla fija)
    const perRelease = 34;
    const particles: Particle[][] = [];
    for (let k = 0; k < 64; k++) {
      const pr = mulberry32(1000 + k);
      const list: Particle[] = [];
      for (let i = 0; i < perRelease; i++) {
        const start = new THREE.Vector3((pr() - 0.5) * 0.3, 0.5, (pr() - 0.5) * 0.3);
        const receptor = pr() < 0.7 ? Math.floor(pr() * 16) : -1;
        const ang = pr() * Math.PI * 2;
        const target =
          receptor >= 0
            ? new THREE.Vector3()
            : new THREE.Vector3(Math.cos(ang) * (1.4 + pr()), -0.1 + (pr() - 0.5) * 0.4, Math.sin(ang) * (1.4 + pr()));
        list.push({
          start,
          target,
          receptor,
          delay: pr() * 6,
          dur: 12 + pr() * 14,
          drift: new THREE.Vector3((pr() - 0.5) * 0.5, (pr() - 0.5) * 0.2, (pr() - 0.5) * 0.5),
        });
      }
      particles.push(list);
    }
    return { pre, post, shaft, psd, az, receptors, docked, reserve, vesGeo, recGeo, particles, perRelease };
  }, []);

  const mats = useMemo(
    () => ({
      pre: makeCellMaterial({ base: "#f0a55e", rim: "#ffd59a", membrane: true, emissive: "#ffd28a" }),
      post: makeCellMaterial({ base: "#8f86ff", rim: "#c3b8ff", membrane: true, emissive: "#9ff4ff" }),
      shaft: makeCellMaterial({ base: "#7c74e6", rim: "#b5a9ff", membrane: true, emissive: "#9ff4ff" }),
      psd: makeCellMaterial({ base: "#3d3570", rim: "#8a7dff", opacity: 0.9 }),
      az: makeCellMaterial({ base: "#a8642e", rim: "#ffbe7a", opacity: 0.85 }),
      ves: makeCellMaterial({ base: "#ffe3c2", rim: "#ffffff", membrane: true, emissive: "#9ff6ff" }),
      rec: makeCellMaterial({ base: "#36e7c0", rim: "#c9fff1", emissive: "#7dffe0" }),
    }),
    []
  );

  const nRec = Math.max(3, Math.min(16, Math.round(7 + 9 * ltp)));
  const recScale = (i: number) => {
    // receptores nuevos aparecen suavemente según ltp continuo
    const x = 7 + 9 * ltp - i;
    return Math.max(0, Math.min(1, x + 0.5));
  };
  const headScale = 1 + 0.2 * Math.max(0, ltp) - 0.12 * Math.max(0, -ltp);

  // Estado de vesículas acopladas (liberación + reposición)
  const vesState = data.docked.map((p, i) => {
    let offY = 0;
    let s = 1;
    for (let k = 0; k < releases.length; k++) {
      if (k % data.docked.length !== i) continue;
      const T = releases[k];
      const d = frame - T;
      if (d >= -10 && d < 0) offY = -(0.22 * (d + 10)) / 10;
      if (d >= 0 && d < 8) {
        offY = -0.22;
        s = 1 - d / 8;
      }
      if (d >= 8 && d < 50) s = 0;
      if (d >= 50 && d < 70) s = (d - 50) / 20;
    }
    return { p, offY, s };
  });

  // Activación de receptores
  const act = new Float32Array(16);
  const tmp = new THREE.Vector3();
  releases.forEach((T, k) => {
    const list = data.particles[k % data.particles.length];
    for (const pt of list) {
      if (pt.receptor < 0) continue;
      const ri = pt.receptor % Math.max(1, nRec);
      const arrive = T + pt.delay + pt.dur;
      const d = frame - arrive;
      if (d >= 0 && d < 16) act[ri] += 0.35 * (1 - d / 16);
    }
  });
  let totalAct = 0;
  for (let i = 0; i < nRec; i++) totalAct += Math.min(1, act[i]);

  const flash = releases.reduce((m, T) => {
    const d = frame - (T - 6);
    return Math.max(m, d >= 0 && d < 14 ? Math.sin((d / 14) * Math.PI) : 0);
  }, 0);

  for (const m of Object.values(mats)) {
    m.uniforms.uTime.value = t;
    m.uniforms.uOpacity.value = opacity;
    if (opacity < 1) m.transparent = true;
  }
  mats.pre.uniforms.uFlash.value = flash * 0.8;
  mats.post.uniforms.uGlow.value = Math.min(1.2, totalAct * 0.09);
  mats.shaft.uniforms.uGlow.value = Math.min(0.8, totalAct * 0.04);
  mats.psd.uniforms.uOpacity.value = 0.9 * opacity;
  mats.az.uniforms.uOpacity.value = 0.85 * opacity;

  const fillParticles = (b: GlowBuffers) => {
    let i = 0;
    const N = b.count;
    for (let k = 0; k < releases.length && i < N; k++) {
      const T = releases[k];
      if (frame < T || frame > T + 80) continue;
      const list = data.particles[k % data.particles.length];
      for (const pt of list) {
        if (i >= N) break;
        const local = frame - T - pt.delay;
        let alpha = 0;
        if (local >= 0) {
          let target: THREE.Vector3;
          if (pt.receptor >= 0) {
            const rv = data.receptors[pt.receptor % nRec];
            target = tmp.set(rv.x * headScale, rv.y + 0.16, rv.z * headScale);
          } else target = pt.target;
          const u = Math.min(1, local / pt.dur);
          const e = 1 - (1 - u) ** 2;
          const x = pt.start.x + (target.x - pt.start.x) * e + pt.drift.x * Math.sin(u * Math.PI);
          const y = pt.start.y + (target.y - pt.start.y) * e + pt.drift.y * Math.sin(u * Math.PI);
          const z = pt.start.z + (target.z - pt.start.z) * e + pt.drift.z * Math.sin(u * Math.PI);
          b.pos[i * 3] = x;
          b.pos[i * 3 + 1] = y;
          b.pos[i * 3 + 2] = z;
          const after = local - pt.dur;
          alpha = after < 0 ? 1 : Math.max(0, 1 - after / (pt.receptor >= 0 ? 18 : 30));
        }
        b.alpha[i] = alpha * opacity;
        b.size[i] = 0.2;
        setColor(b, i, ntColor, 1);
        i++;
      }
    }
    // Iones entrando por receptores activos
    if (showIons) {
      for (let r = 0; r < nRec && i < N; r++) {
        const a = Math.min(1, act[r]);
        if (a < 0.05) continue;
        const rv = data.receptors[r];
        for (let j = 0; j < 3 && i < N; j++) {
          const ph = ((frame * 0.06 + j / 3 + r * 0.37) % 1);
          b.pos[i * 3] = rv.x * headScale + Math.sin(j * 2.1 + r) * 0.05;
          b.pos[i * 3 + 1] = rv.y + 0.1 - ph * 0.9;
          b.pos[i * 3 + 2] = rv.z * headScale + Math.cos(j * 2.1 + r) * 0.05;
          b.size[i] = 0.08;
          b.alpha[i] = a * (1 - ph) * opacity;
          setColor(b, i, "#ffe066", 1);
          i++;
        }
      }
    }
    // Brillo de receptores activos
    for (let r = 0; r < nRec && i < N; r++) {
      const rv = data.receptors[r];
      b.pos[i * 3] = rv.x * headScale;
      b.pos[i * 3 + 1] = rv.y + 0.05;
      b.pos[i * 3 + 2] = rv.z * headScale;
      b.size[i] = 0.5;
      b.alpha[i] = Math.min(1, act[r]) * 0.7 * opacity;
      setColor(b, i, "#6fffe0", 1);
      i++;
    }
    for (; i < N; i++) b.alpha[i] = 0;
  };

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Presináptico */}
      <mesh geometry={data.az} material={mats.az} />
      {vesState.map((v, i) =>
        v.s > 0.01 ? (
          <mesh
            key={`d${i}`}
            geometry={data.vesGeo}
            material={mats.ves}
            position={[v.p.x, v.p.y + v.offY, v.p.z]}
            scale={v.s}
          />
        ) : null
      )}
      {data.reserve.map((p, i) => (
        <mesh
          key={`r${i}`}
          geometry={data.vesGeo}
          material={mats.ves}
          position={[p.x + Math.sin(t * 0.8 + i) * 0.03, p.y + Math.cos(t * 0.6 + i * 1.7) * 0.03, p.z]}
        />
      ))}
      <mesh geometry={data.pre} material={mats.pre} renderOrder={5} />

      {/* Postsináptico */}
      <group position={[0, -0.45, 0]} scale={[headScale, 1 + (headScale - 1) * 0.6, headScale]}>
        <group position={[0, 0.45, 0]}>
          <mesh geometry={data.psd} material={mats.psd} />
          <mesh geometry={data.post} material={mats.post} renderOrder={5} />
        </group>
      </group>
      {data.receptors.map((p, i) => {
        const s = recScale(i);
        if (s <= 0.01) return null;
        return (
          <mesh
            key={`q${i}`}
            geometry={data.recGeo}
            material={mats.rec}
            position={[p.x * headScale, p.y + 0.05 - (1 - s) * 0.35, p.z * headScale]}
            scale={[s, s, s]}
          />
        );
      })}
      <mesh geometry={data.shaft} material={mats.shaft} renderOrder={4} />
      <GlowPoints count={420} fill={fillParticles} />
    </group>
  );
};
