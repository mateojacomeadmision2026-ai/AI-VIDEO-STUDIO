import { describe, expect, it } from 'vitest';
import { BufferAttribute, Vector3 } from 'three';
import { createSweep, updateSweep, fusiform } from './sweep';

describe('barrido', () => {
  it('las normales analíticas apuntan hacia fuera como las de three.js', () => {
    const pts = [new Vector3(0, 0, 0), new Vector3(0.02, -0.2, 0.03), new Vector3(0, -0.4, 0)];
    const o = { rings: 20, radial: 12, radius: fusiform(0.03, 0.01), flatten: 0.6, flattenDir: new Vector3(0, 0, 1), caps: true };
    const g = createSweep(pts, o);
    const ref = (g.getAttribute('normal') as BufferAttribute).array.slice();
    updateSweep(g, pts, o);
    const ana = (g.getAttribute('normal') as BufferAttribute).array;
    let sum = 0, n = 0;
    const rings = o.rings, radial = o.radial;
    for (let i = 2; i < rings - 2; i++) for (let j = 0; j < radial; j++) {
      const k = (i * (radial + 1) + j) * 3;
      sum += ref[k]! * ana[k]! + ref[k + 1]! * ana[k + 1]! + ref[k + 2]! * ana[k + 2]!; n++;
    }
    expect(sum / n).toBeGreaterThan(0.9);
  });
});
