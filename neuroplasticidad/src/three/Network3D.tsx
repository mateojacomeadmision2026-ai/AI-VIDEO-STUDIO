import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { GlowPoints, setColor } from "./GlowPoints";
import { additive } from "./materials";
import { mulberry32 } from "./random";

type Edge = { a: number; b: number; c: THREE.Vector3; birth: number; weight: number };

const SEG = 10;

const bez = (A: THREE.Vector3, C: THREE.Vector3, B: THREE.Vector3, u: number, out: THREE.Vector3) => {
  const v = 1 - u;
  out.set(
    v * v * A.x + 2 * v * u * C.x + u * u * B.x,
    v * v * A.y + 2 * v * u * C.y + u * u * B.y,
    v * v * A.z + 2 * v * u * C.z + u * u * B.z
  );
  return out;
};

/**
 * Red neuronal abstracta: somas luminosos unidos por conexiones curvas, con
 * impulsos que viajan por ellas. `growth` controla qué fracción de conexiones
 * existe (para mostrar conexiones que se forman), `strength` refuerza el brillo.
 */
export const Network3D: React.FC<{
  count?: number;
  radii?: [number, number, number];
  seed?: number;
  k?: number;
  growth?: number;
  strength?: number;
  pulses?: number;
  opacity?: number;
  color?: string;
  pulseColor?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  speed?: number;
}> = ({
  count = 160,
  radii = [6, 3.5, 6],
  seed = 5,
  k = 3,
  growth = 1,
  strength = 0.5,
  pulses = 40,
  opacity = 1,
  color = "#4fb8ff",
  pulseColor = "#9ff6ff",
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const data = useMemo(() => {
    const r = mulberry32(seed);
    const nodes: THREE.Vector3[] = [];
    while (nodes.length < count) {
      const p = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
      if (p.lengthSq() > 1) continue;
      nodes.push(new THREE.Vector3(p.x * radii[0], p.y * radii[1], p.z * radii[2]));
    }
    const edges: Edge[] = [];
    const seen = new Set<string>();
    nodes.forEach((n, i) => {
      const near = nodes
        .map((m, j) => ({ j, d: n.distanceTo(m) }))
        .filter((x) => x.j !== i)
        .sort((x, y) => x.d - y.d)
        .slice(0, k);
      for (const { j } of near) {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const mid = n.clone().add(nodes[j]).multiplyScalar(0.5);
        const off = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(n.distanceTo(nodes[j]) * 0.5);
        edges.push({ a: i, b: j, c: mid.add(off), birth: r(), weight: 0.4 + r() * 0.6 });
      }
    });
    const pos = new Float32Array(edges.length * SEG * 2 * 3);
    const col = new Float32Array(edges.length * SEG * 2 * 3);
    const tmp = new THREE.Vector3();
    const tmp2 = new THREE.Vector3();
    edges.forEach((e, ei) => {
      for (let s = 0; s < SEG; s++) {
        bez(nodes[e.a], e.c, nodes[e.b], s / SEG, tmp);
        bez(nodes[e.a], e.c, nodes[e.b], (s + 1) / SEG, tmp2);
        const o = (ei * SEG + s) * 6;
        pos.set([tmp.x, tmp.y, tmp.z, tmp2.x, tmp2.y, tmp2.z], o);
      }
    });
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geom.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = additive(
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
      })
    );
    const nodeSeeds = nodes.map(() => [r(), r()]);
    return { nodes, edges, geom, mat, col, nodeSeeds };
  }, [count, radii[0], radii[1], radii[2], seed, k]);

  // Colores de las conexiones según crecimiento y fuerza
  const base = new THREE.Color(color);
  const vis = (e: Edge) => Math.max(0, Math.min(1, (growth - e.birth) / 0.08 + 1)) * (growth >= 1 ? 1 : growth > e.birth ? 1 : Math.max(0, 1 - (e.birth - growth) / 0.08));
  data.edges.forEach((e, ei) => {
    const v = vis(e);
    const br = v * (0.18 + 0.55 * strength * e.weight) * opacity;
    for (let s = 0; s < SEG * 2; s++) {
      const o = (ei * SEG * 2 + s) * 3;
      data.col[o] = base.r * br;
      data.col[o + 1] = base.g * br;
      data.col[o + 2] = base.b * br;
    }
  });
  (data.geom.attributes.color as THREE.BufferAttribute).needsUpdate = true;

  const tmp = new THREE.Vector3();
  const nodeFlash = new Float32Array(data.nodes.length);
  const pulseList: { p: THREE.Vector3; a: number }[] = [];
  const dur = 36 / speed;
  const period = dur + 20;
  for (let j = 0; j < pulses; j++) {
    const local = (frame + j * 13.7) % period;
    const cycle = Math.floor((frame + j * 13.7) / period);
    const ei = Math.floor(mulberry32(j * 7919 + cycle * 104729)() * data.edges.length);
    const e = data.edges[ei];
    if (vis(e) < 0.5) continue;
    if (local < dur) {
      const u = local / dur;
      bez(data.nodes[e.a], e.c, data.nodes[e.b], u, tmp);
      pulseList.push({ p: tmp.clone(), a: Math.sin(u * Math.PI) ** 0.5 });
    } else {
      nodeFlash[e.b] = Math.max(nodeFlash[e.b], 1 - (local - dur) / 20);
    }
  }

  return (
    <group position={position} rotation={rotation}>
      <lineSegments geometry={data.geom} material={data.mat} frustumCulled={false} />
      <GlowPoints
        count={data.nodes.length + pulses}
        fill={(b) => {
          data.nodes.forEach((n, i) => {
            b.pos.set([n.x, n.y, n.z], i * 3);
            const tw = 0.7 + 0.3 * Math.sin(frame * 0.05 + data.nodeSeeds[i][0] * 20);
            b.size[i] = 0.16 + data.nodeSeeds[i][1] * 0.12 + nodeFlash[i] * 0.35;
            b.alpha[i] = opacity * (0.55 * tw + nodeFlash[i] * 0.8);
            setColor(b, i, nodeFlash[i] > 0.1 ? pulseColor : "#bfe3ff", 1);
          });
          let i = data.nodes.length;
          for (const pl of pulseList) {
            b.pos.set([pl.p.x, pl.p.y, pl.p.z], i * 3);
            b.size[i] = 0.32;
            b.alpha[i] = pl.a * opacity;
            setColor(b, i, pulseColor, 1);
            i++;
          }
          for (; i < b.count; i++) b.alpha[i] = 0;
        }}
      />
    </group>
  );
};
