import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { getBrainGeometries, sampleSurface } from "./brainGeometry";
import { GlowPoints, setColor } from "./GlowPoints";
import { mulberry32 } from "./random";

/** Partículas que viajan del hipocampo a la corteza (reactivación durante el sueño). */
export const ReplayFlow: React.FC<{ intensity: number; count?: number; color?: string }> = ({
  intensity,
  count = 130,
  color = "#ffd27a",
}) => {
  const frame = useCurrentFrame();
  const data = useMemo(() => {
    const g = getBrainGeometries();
    const ends = sampleSurface(count, 17, (p) => p.y > -0.1);
    const r = mulberry32(31);
    return ends.map((e) => {
      const curve = r() < 0.5 ? g.hippoCurveLeft : g.hippoCurveRight;
      const s = curve.getPointAt(r() * 0.8);
      const ctrl = s.clone().add(e).multiplyScalar(0.5).add(new THREE.Vector3(0, 0.25, 0));
      return { s, e: e.clone().multiplyScalar(0.97), ctrl, phase: r(), speed: 0.6 + r() * 0.6 };
    });
  }, [count]);
  return (
    <GlowPoints
      count={count * 2}
      fill={(b) => {
        data.forEach((d, i) => {
          for (let k = 0; k < 2; k++) {
            const j = i * 2 + k;
            const u = (((frame / 70) * d.speed + d.phase + k * 0.06) % 1 + 1) % 1;
            const v = 1 - u;
            b.pos[j * 3] = v * v * d.s.x + 2 * v * u * d.ctrl.x + u * u * d.e.x;
            b.pos[j * 3 + 1] = v * v * d.s.y + 2 * v * u * d.ctrl.y + u * u * d.e.y;
            b.pos[j * 3 + 2] = v * v * d.s.z + 2 * v * u * d.ctrl.z + u * u * d.e.z;
            b.size[j] = k === 0 ? 0.14 : 0.08;
            b.alpha[j] = intensity * Math.sin(u * Math.PI) * (k === 0 ? 1.3 : 0.6);
            setColor(b, j, color, 1);
          }
        });
      }}
    />
  );
};

/** Nube de partículas que envuelve el cerebro (cortisol, sangre, BDNF...). */
export const Cloud: React.FC<{
  intensity: number;
  count?: number;
  color?: string;
  radius?: [number, number];
  seed?: number;
  size?: number;
  speed?: number;
  surface?: boolean;
}> = ({ intensity, count = 140, color = "#ff8a3d", radius = [0.95, 1.4], seed = 3, size = 0.06, speed = 1, surface = false }) => {
  const frame = useCurrentFrame();
  const pts = useMemo(() => {
    const r = mulberry32(seed);
    if (surface) {
      return sampleSurface(count, seed).map((p) => ({ p: p.clone().multiplyScalar(1.02), a: r() * 6.28, w: 0.5 + r() }));
    }
    return Array.from({ length: count }, () => {
      const th = r() * Math.PI * 2;
      const ph = Math.acos(r() * 2 - 1);
      const rr = radius[0] + r() * (radius[1] - radius[0]);
      return {
        p: new THREE.Vector3(Math.sin(ph) * Math.cos(th) * rr, Math.cos(ph) * rr * 0.75, Math.sin(ph) * Math.sin(th) * rr * 1.1),
        a: r() * 6.28,
        w: 0.5 + r(),
      };
    });
  }, [count, seed, surface, radius[0], radius[1]]);
  const t = (frame / 30) * speed;
  return (
    <GlowPoints
      count={count}
      fill={(b) => {
        pts.forEach((q, i) => {
          const ang = surface ? 0 : t * 0.25 * q.w;
          const c = Math.cos(ang);
          const s = Math.sin(ang);
          b.pos[i * 3] = q.p.x * c - q.p.z * s + (surface ? 0 : Math.sin(t + q.a) * 0.04);
          b.pos[i * 3 + 1] = q.p.y + (surface ? 0 : Math.cos(t * 0.8 + q.a) * 0.05);
          b.pos[i * 3 + 2] = q.p.x * s + q.p.z * c;
          b.size[i] = size * (0.7 + 0.6 * q.w);
          b.alpha[i] = intensity * (surface ? 0.5 + 0.5 * Math.sin(t * 2 * q.w + q.a) : 0.6 + 0.4 * Math.sin(t * 1.5 + q.a));
          setColor(b, i, color, 1);
        });
      }}
    />
  );
};
