/**
 * Geometrías ORIGINALES y ESQUEMÁTICAS del abdomen. No proceden de imágenes médicas
 * ni de escaneos: son formas paramétricas que respetan la topografía general
 * (situación relativa de los órganos), no su forma exacta. Ver docs/ANATOMY_MODEL.md.
 *
 * Convenciones: unidades de escena ≈ 10 cm. El paciente mira hacia +Z (vista anterior),
 * su lado derecho está en −X, craneal en +Y.
 */
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, SphereGeometry, TubeGeometry, Vector3 } from 'three';

export const TORSO_Y: [number, number] = [-2.1, 2.1];

/** Semiejes de la sección elíptica del tronco a la altura y. */
export function torsoRadii(y: number): { a: number; b: number } {
  const t = (y - TORSO_Y[0]) / (TORSO_Y[1] - TORSO_Y[0]); // 0 pelvis → 1 tórax inferior
  // Cintura algo más estrecha a media altura; pelvis y reborde costal más anchos.
  const a = 1.5 + 0.18 * Math.cos(t * Math.PI * 2) * 0.5 + 0.12 * (1 - t) + 0.1 * t;
  const b = 1.0 + 0.06 * Math.sin(t * Math.PI) - 0.05 * (1 - t);
  return { a, b };
}

export interface ShellWindow {
  /** Semiángulo (rad) de la ventana anterior centrada en θ = π/2 (dirección +Z). */
  halfAngle: number;
  y0: number;
  y1: number;
}

/**
 * Capa (cáscara) elíptica del tronco con escala radial s. Si se indica una ventana,
 * se omiten los triángulos anteriores dentro de ella (corte de disección escalonado).
 */
export function torsoShell(scale: number, window: ShellWindow | null, radial = 72, vertical = 48): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const [y0, y1] = TORSO_Y;
  for (let j = 0; j <= vertical; j++) {
    const v = j / vertical;
    const y = y0 + (y1 - y0) * v;
    const { a, b } = torsoRadii(y);
    // Cierre suave en los extremos para que la cáscara no parezca un tubo cortado.
    const taper = 1 - 0.06 * Math.pow(Math.abs(2 * v - 1), 6);
    for (let i = 0; i <= radial; i++) {
      const u = i / radial;
      const th = u * Math.PI * 2;
      const x = Math.cos(th) * a * scale * taper;
      const z = Math.sin(th) * b * scale * taper;
      positions.push(x, y, z);
      const nx = Math.cos(th) / a, nz = Math.sin(th) / b;
      const nl = Math.hypot(nx, nz) || 1;
      normals.push(nx / nl, 0, nz / nl);
      uvs.push(u, v);
    }
  }
  const inWindow = (i: number, j: number) => {
    if (!window) return false;
    const th = ((i + 0.5) / radial) * Math.PI * 2;
    const y = y0 + (y1 - y0) * ((j + 0.5) / vertical);
    return Math.abs(th - Math.PI / 2) < window.halfAngle && y > window.y0 && y < window.y1;
  };
  for (let j = 0; j < vertical; j++) {
    for (let i = 0; i < radial; i++) {
      if (inWindow(i, j)) continue;
      const a = j * (radial + 1) + i;
      const b2 = a + radial + 1;
      indices.push(a, b2, a + 1, a + 1, b2, b2 + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  return g;
}

/** Tubo con radio variable a lo largo de la curva. */
export function variableTube(points: Vector3[], radius: (u: number) => number, tubular: number, radialSegs = 16, closed = false): TubeGeometry {
  const curve = new CatmullRomCurve3(points, closed, 'centripetal');
  const geo = new TubeGeometry(curve, tubular, 1, radialSegs, closed);
  const pos = geo.attributes.position;
  if (!pos) return geo;
  const center = new Vector3();
  const p = new Vector3();
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular;
    curve.getPointAt(u, center);
    const r = radius(u);
    for (let k = 0; k <= radialSegs; k++) {
      const idx = i * (radialSegs + 1) + k;
      p.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(idx, p.x, p.y, p.z);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

const V = (x: number, y: number, z: number) => new Vector3(x, y, z);

export function liverGeometry(detail = 48): BufferGeometry {
  const g = new SphereGeometry(1, detail, Math.round(detail * 0.75));
  const pos = g.attributes.position;
  if (!pos) return g;
  const p = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    // Lóbulo derecho voluminoso (−X) que se afila hacia el lóbulo izquierdo (+X).
    const side = (p.x + 1) / 2; // 0 derecha del paciente → 1 izquierda
    const thick = 1 - 0.62 * side;
    let y = p.y * 0.62 * thick;
    // Cara diafragmática convexa, cara visceral más plana e inclinada.
    if (y < 0) y *= 0.55;
    const z = p.z * 0.78 * (0.8 + 0.2 * thick);
    pos.setXYZ(i, p.x * 1.18, y + 0.12 * (1 - side) * (p.z > 0 ? -0.2 : 0.2), z);
  }
  g.computeVertexNormals();
  return g;
}

export function gallbladderGeometry(detail = 24): BufferGeometry {
  const g = new SphereGeometry(1, detail, detail);
  const pos = g.attributes.position;
  if (!pos) return g;
  const p = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    const t = (p.y + 1) / 2; // 0 fondo → 1 cuello
    const r = 0.17 * (1 - 0.55 * t * t);
    pos.setXYZ(i, p.x * r, p.y * 0.3, p.z * r);
  }
  g.computeVertexNormals();
  return g;
}

export function stomachGeometry(tubular = 96): TubeGeometry {
  const pts = [V(0.2, 1.85, -0.2), V(0.42, 1.62, -0.05), V(0.78, 1.55, 0.05), V(0.95, 1.2, 0.2), V(0.82, 0.82, 0.38), V(0.48, 0.62, 0.48), V(0.12, 0.72, 0.45), V(-0.08, 0.8, 0.38)];
  return variableTube(pts, (u) => {
    // Esófago estrecho → fondo y cuerpo amplios → antro → píloro estrecho.
    if (u < 0.08) return 0.08 + u * 1.2;
    if (u < 0.55) return 0.3 + 0.06 * Math.sin(((u - 0.08) / 0.47) * Math.PI);
    return 0.3 - (u - 0.55) * 0.42;
  }, tubular, 20);
}

export function duodenumPoints(): Vector3[] {
  return [V(-0.08, 0.8, 0.38), V(-0.3, 0.72, 0.2), V(-0.38, 0.45, 0.05), V(-0.25, 0.22, -0.05), V(0.05, 0.2, -0.05), V(0.25, 0.35, -0.02)];
}

export function smallIntestineGeometry(tubular = 520): TubeGeometry {
  const pts: Vector3[] = [...duodenumPoints()];
  const rows = 7;
  for (let r = 0; r < rows; r++) {
    const y = 0.12 - r * 0.2;
    const dir = r % 2 === 0 ? 1 : -1;
    for (let k = 0; k <= 6; k++) {
      const s = k / 6;
      const x = dir > 0 ? -0.55 + 1.1 * s : 0.55 - 1.1 * s;
      const z = 0.38 + 0.16 * Math.sin(s * Math.PI * 3 + r) + (r % 3) * 0.04;
      pts.push(V(x * (0.85 + 0.1 * Math.sin(r)), y + 0.06 * Math.sin(s * Math.PI * 2 + r * 1.3), z));
    }
  }
  // Íleon terminal hacia el ciego (fosa ilíaca derecha).
  pts.push(V(-0.45, -1.2, 0.3), V(-0.72, -1.05, 0.28));
  return variableTube(pts, (u) => (u < 0.06 ? 0.13 : 0.105), tubular, 12);
}

export function largeIntestinePoints(): Vector3[] {
  return [
    V(-0.82, -1.25, 0.25), // ciego
    V(-0.92, -0.7, 0.22),
    V(-0.98, -0.1, 0.18), // colon ascendente
    V(-0.9, 0.42, 0.22), // ángulo hepático
    V(-0.5, 0.35, 0.62),
    V(0.0, 0.12, 0.72), // colon transverso (péndulo)
    V(0.5, 0.42, 0.62),
    V(0.95, 0.78, 0.22), // ángulo esplénico
    V(1.04, 0.1, 0.1),
    V(1.02, -0.65, 0.12), // colon descendente
    V(0.78, -1.15, 0.3),
    V(0.35, -1.3, 0.42), // sigmoide
    V(0.12, -1.45, 0.05),
    V(0.02, -1.85, -0.45), // recto
  ];
}

export function largeIntestineGeometry(tubular = 360): TubeGeometry {
  return variableTube(largeIntestinePoints(), (u) => {
    const base = u < 0.05 ? 0.22 : u > 0.9 ? 0.15 : 0.17;
    // Haustras: abultamientos periódicos.
    return base * (1 + 0.11 * Math.max(0, Math.sin(u * 160)));
  }, tubular, 16);
}

export function appendixGeometry(): TubeGeometry {
  return variableTube([V(-0.8, -1.38, 0.28), V(-0.7, -1.55, 0.3), V(-0.6, -1.62, 0.22)], (u) => 0.045 * (1 - 0.3 * u), 16, 8);
}

export function aortaGeometry(): TubeGeometry[] {
  const trunk = variableTube([V(0.12, 2.05, -0.62), V(0.12, 0.8, -0.6), V(0.1, -0.4, -0.58), V(0.08, -1.0, -0.55)], () => 0.095, 48, 14);
  const rightIliac = variableTube([V(0.08, -1.0, -0.55), V(-0.1, -1.4, -0.5), V(-0.32, -1.95, -0.4)], () => 0.065, 20, 10);
  const leftIliac = variableTube([V(0.08, -1.0, -0.55), V(0.28, -1.4, -0.5), V(0.5, -1.95, -0.4)], () => 0.065, 20, 10);
  const celiac = variableTube([V(0.12, 1.35, -0.55), V(0.14, 1.38, -0.4), V(0.18, 1.36, -0.32)], () => 0.035, 8, 8);
  const sma = variableTube([V(0.12, 1.05, -0.55), V(0.12, 0.95, -0.35), V(0.1, 0.55, -0.2)], () => 0.035, 12, 8);
  const ima = variableTube([V(0.1, -0.5, -0.55), V(0.2, -0.65, -0.42), V(0.32, -0.9, -0.3)], () => 0.025, 10, 8);
  return [trunk, rightIliac, leftIliac, celiac, sma, ima];
}

export function ivcGeometry(): TubeGeometry[] {
  const trunk = variableTube([V(-0.2, -1.15, -0.55), V(-0.22, 0.0, -0.58), V(-0.24, 1.2, -0.5), V(-0.22, 2.05, -0.4)], () => 0.11, 48, 14);
  const rightIliacV = variableTube([V(-0.2, -1.15, -0.55), V(-0.32, -1.5, -0.48), V(-0.45, -1.95, -0.38)], () => 0.07, 16, 10);
  const leftIliacV = variableTube([V(-0.2, -1.15, -0.55), V(0.1, -1.35, -0.6), V(0.38, -1.95, -0.48)], () => 0.07, 16, 10);
  return [trunk, rightIliacV, leftIliacV];
}

export function hasInvalidPositions(g: BufferGeometry): boolean {
  const arr = g.attributes.position?.array;
  if (!arr) return true;
  for (let i = 0; i < arr.length; i++) if (!Number.isFinite(arr[i] as number)) return true;
  return false;
}
