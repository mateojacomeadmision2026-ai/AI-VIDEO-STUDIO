import { describe, expect, it } from 'vitest';
import { elbowStatics, kneeStatics, wholeBodyCOM, supportPolygon, pointInPolygon, convexHull, WINTER } from './mechanics';
import { forwardKinematics, type WorldMatrices } from '@/simulation-engine/rig';
import { gaitAngles, monotone, REFERENCE_NODES, phaseAt } from './gait';

describe('modelos mecánicos', () => {
  it('fracciones de masa de Winter suman 1 para el modelo de 14 segmentos', () => {
    const t = 2 * (WINTER.thigh.mass + WINTER.leg.mass + WINTER.foot.mass + WINTER.upperArm.mass + WINTER.forearmHand.mass) + WINTER.trunk.mass + WINTER.headNeck.mass;
    expect(t).toBeCloseTo(1, 3);
  });
  it('codo: momento máximo con el antebrazo horizontal y nulo en vertical', () => {
    const a = elbowStatics({ bodyMass: 70, height: 1.75, loadKg: 5, forearmAngleDeg: 0, momentArmM: 0.04 });
    const b = elbowStatics({ bodyMass: 70, height: 1.75, loadKg: 5, forearmAngleDeg: 90, momentArmM: 0.04 });
    const ds = 0.682 * 0.146 * 1.75;
    expect(a.totalMomentNm).toBeCloseTo(0.022 * 70 * 9.81 * ds + 5 * 9.81 * (0.146 * 1.75 + 0.4 * 0.108 * 1.75), 6);
    expect(Math.abs(b.totalMomentNm)).toBeLessThan(1e-9);
    // comprobación manual: carga 5 kg a (0,146·1,75 + 0,4·0,108·1,75) m
    const dl = 0.146 * 1.75 + 0.4 * 0.108 * 1.75;
    expect(a.loadMomentNm).toBeCloseTo(5 * 9.81 * dl, 6);
    expect(a.muscleForceN).toBeCloseTo(a.totalMomentNm / 0.04, 6);
  });
  it('rodilla: la fuerza requerida aumenta al disminuir el brazo de momento', () => {
    const a = kneeStatics({ bodyMass: 70, height: 1.75, ankleLoadKg: 2, kneeFlexionDeg: 0, momentArmM: 0.05 });
    const b = kneeStatics({ bodyMass: 70, height: 1.75, ankleLoadKg: 2, kneeFlexionDeg: 0, momentArmM: 0.035 });
    expect(b.muscleForceN).toBeGreaterThan(a.muscleForceN);
  });
  it('centro de masa en bipedestación: altura plausible (~55 % de la estatura) y dentro de la base', () => {
    const w: WorldMatrices = {};
    const { com } = wholeBodyCOM({ angles: {} }, w);
    expect(com.y / 1.75).toBeGreaterThan(0.5);
    expect(com.y / 1.75).toBeLessThan(0.6);
    forwardKinematics({ angles: {} }, w);
    const poly = supportPolygon(w, ['l', 'r']);
    expect(pointInPolygon({ x: com.x, z: com.z }, poly)).toBe(true);
  });
  it('envolvente convexa', () => {
    const h = convexHull([{ x: 0, z: 0 }, { x: 1, z: 0 }, { x: 1, z: 1 }, { x: 0, z: 1 }, { x: 0.5, z: 0.5 }]);
    expect(h.length).toBe(4);
  });
});

describe('marcha didáctica', () => {
  it('la interpolación pasa por los nodos de referencia', () => {
    const f = monotone(REFERENCE_NODES.knee);
    for (const [x, y] of REFERENCE_NODES.knee) if (x < 100) expect(f(x)).toBeCloseTo(y, 6);
  });
  it('máxima flexión de rodilla en la oscilación inicial (~60°)', () => {
    let best = { x: 0, y: -Infinity };
    for (let x = 0; x < 100; x++) { const y = gaitAngles(x, 'referencia').knee; if (y > best.y) best = { x, y }; }
    expect(phaseAt(best.x).id).toBe('oi');
    expect(best.y).toBeGreaterThan(55);
    expect(best.y).toBeLessThan(65);
  });
  it('el patrón de rodilla rígida reduce la flexión máxima en oscilación', () => {
    const ref = gaitAngles(72, 'referencia').knee;
    expect(gaitAngles(72, 'rodilla-rigida').knee).toBeLessThan(ref - 20);
  });
});
