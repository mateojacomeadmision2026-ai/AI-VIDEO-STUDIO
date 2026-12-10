import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { getBodyDefinition } from '@/anatomy/model';
import { createSweep, updateSweep, type SweepOptions } from '@/graphics/geometry/sweep';
import { attachPoint, forwardKinematics, type WorldMatrices } from './rig';
import { gaitPoseAngles } from '@/biomechanics/gait';

/**
 * Coste de CPU por fotograma del motor anatómico (sin renderizado GPU): cinemática directa
 * de todos los segmentos + regeneración de todas las hebras deformables. Mide en el entorno de pruebas (Node);
 * en un dispositivo real el resultado depende del procesador.
 */
describe('rendimiento del motor', () => {
  it('actualiza el cuerpo completo dentro del presupuesto de un fotograma', () => {
    const def = getBodyDefinition(1);
    const items = def.dynamics.flatMap((d) => d.strands.map((s) => {
      const pts = s.anchors.map((a) => new Vector3(...a.p));
      const o: SweepOptions = { rings: s.rings ?? 18, radial: s.radial ?? 10, radius: s.radius, flatten: s.flatten, caps: true };
      return { s, pts, o, g: createSweep(pts, o) };
    }));
    const w: WorldMatrices = {};
    const N = 60;
    const t0 = performance.now();
    for (let f = 0; f < N; f++) {
      forwardKinematics({ angles: gaitPoseAngles((f / N) * 100, 'referencia') }, w);
      for (const it of items) {
        it.s.anchors.forEach((a, i) => attachPoint(w, a.seg, a.p, it.pts[i]));
        updateSweep(it.g, it.pts, it.o);
      }
    }
    const ms = (performance.now() - t0) / N;
    const verts = items.reduce((a, it) => a + it.g.getAttribute('position').count, 0);
    console.info(`[rendimiento] ${items.length} hebras, ${verts} vértices deformables: ${ms.toFixed(2)} ms/fotograma; estáticas: ${def.statics.length} mallas`);
    expect(ms).toBeLessThan(25);
  });
});
