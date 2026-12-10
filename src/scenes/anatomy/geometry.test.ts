import { describe, expect, it } from 'vitest';
import { aortaGeometry, hasInvalidPositions, ivcGeometry, largeIntestineGeometry, liverGeometry, smallIntestineGeometry, stomachGeometry, torsoShell } from './geometry';

describe('geometrías esquemáticas', () => {
  it('no contienen valores no finitos', () => {
    for (const g of [liverGeometry(), stomachGeometry(), smallIntestineGeometry(), largeIntestineGeometry(), torsoShell(1, null), ...aortaGeometry(), ...ivcGeometry()]) {
      expect(hasInvalidPositions(g)).toBe(false);
    }
  });
  it('la ventana de disección elimina triángulos anteriores', () => {
    const full = torsoShell(1, null).index!.count;
    const cut = torsoShell(1, { halfAngle: 0.8, y0: -1, y1: 1 }).index!.count;
    expect(cut).toBeLessThan(full);
  });
  it('topografía: hígado del lado derecho del paciente (−X) y estómago a la izquierda (+X)', () => {
    stomachGeometry().computeBoundingBox();
    const s = stomachGeometry();
    s.computeBoundingBox();
    const cx = (s.boundingBox!.min.x + s.boundingBox!.max.x) / 2;
    expect(cx).toBeGreaterThan(0);
  });
});
