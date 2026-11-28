import { describe, it, expect } from 'vitest';
import { jointById } from '../../src/data';
import { angleAt, clampAngle, rolesFor } from '../../src/lib/kinematics';
import { FROG, lengthTension, sarcomereGeometry, forceVelocity, leverForce, ltBreakpoints } from '../../src/lib/physio';
import { newCard, review, isDue, DAY } from '../../src/lib/srs';
import { makeQuiz } from '../../src/lib/quiz';
import { ask } from '../../src/lib/tutor';
import { search } from '../../src/lib/search';
import { parseMeshName, matchMuscle } from '../../src/three/meshNames';
import { cycleNext } from '../../src/labs/SarcomereLab';
import { lesionEffects } from '../../src/labs/InnervationLab';

describe('cinemática', () => {
  it('el ángulo nunca sale de los límites de la articulación', () => {
    const codo = jointById.get('codo')!;
    const flex = codo.movements.find((m) => m.id === 'flexion')!;
    expect(angleAt('codo', flex, 1)).toBe(150);
    expect(angleAt('codo', flex, 2)).toBe(150);
    expect(angleAt('codo', flex, -1)).toBe(0);
    expect(clampAngle('rodilla', 'sagital', -20)).toBe(0);
    expect(clampAngle('rodilla', 'sagital', 400)).toBe(135);
  });
  it('roles para la flexión del codo', () => {
    const r = rolesFor('codo', 'flexion');
    const ids = r.agonists.map((m) => m.id);
    expect(ids).toEqual(expect.arrayContaining(['biceps-braquial', 'braquial', 'braquiorradial']));
    expect(r.antagonists.map((m) => m.id)).toContain('triceps-braquial');
    expect(r.synergists.map((m) => m.id)).toContain('pronador-redondo');
  });
});

describe('modelos físicos', () => {
  it('longitud–tensión: puntos clásicos (rana)', () => {
    const b = ltBreakpoints(FROG);
    expect(b.floor).toBeCloseTo(1.27, 2); expect(b.steep).toBeCloseTo(1.67, 2);
    expect(b.plateauStart).toBeCloseTo(2.0, 2); expect(b.plateauEnd).toBeCloseTo(2.25, 2); expect(b.zero).toBeCloseTo(3.65, 2);
    expect(lengthTension(2.1)).toBe(1);
    expect(lengthTension(3.65)).toBe(0);
    expect(lengthTension(1.2)).toBe(0);
    expect(lengthTension(2.95)).toBeCloseTo(0.5, 1);
    for (let l = 1.0; l < 4; l += 0.05) { const f = lengthTension(l); expect(f).toBeGreaterThanOrEqual(0); expect(f).toBeLessThanOrEqual(1); }
  });
  it('la banda A no cambia con la longitud; I y H sí', () => {
    const a = sarcomereGeometry(2.0), b = sarcomereGeometry(3.0);
    expect(a.aBand).toBe(b.aBand);
    expect(b.iBand).toBeGreaterThan(a.iBand);
    expect(b.hZone).toBeGreaterThan(a.hZone);
  });
  it('fuerza–velocidad de Hill', () => {
    expect(forceVelocity(0)).toBeCloseTo(1); expect(forceVelocity(1)).toBeCloseTo(0);
    expect(forceVelocity(0.3)).toBeLessThan(forceVelocity(0.1));
    expect(forceVelocity(-0.5)).toBeGreaterThan(1); expect(forceVelocity(-1)).toBeLessThanOrEqual(1.5);
  });
  it('palanca estática (clase 3)', () => {
    const r = leverForce({ cls: 3, load: 50, loadArm: 35, muscleArm: 4, muscleAngle: 90, loadAngle: 90 });
    expect(r.muscleForce).toBeCloseTo(437.5, 1);
    expect(r.advantage).toBeCloseTo(4 / 35, 3);
  });
  it('ciclo de puentes cruzados: Ca²⁺ y ATP', () => {
    expect(cycleNext(0, false, true).blocked).toMatch(/Ca/);
    expect(cycleNext(3, true, false).blocked).toMatch(/rigor/);
    expect(cycleNext(5, true, true).next).toBe(0);
  });
});

describe('repetición espaciada', () => {
  it('intervalos crecientes y reinicio por fallo', () => {
    const t0 = 1_000_000_000_000;
    let s = newCard(t0);
    s = review(s, 2, t0); expect(s.interval).toBe(1);
    s = review(s, 2, t0); expect(s.interval).toBe(6);
    s = review(s, 2, t0); expect(s.interval).toBeGreaterThan(6);
    expect(isDue(s, t0 + s.interval * DAY - 1)).toBe(false);
    const f = review(s, 0, t0); expect(f.reps).toBe(0); expect(f.lapses).toBe(1); expect(f.ef).toBeLessThan(s.ef);
  });
});

describe('generador de preguntas', () => {
  it('es determinista con semilla y tiene una única respuesta correcta', () => {
    const a = makeQuiz({ seed: 42, count: 30 }); const b = makeQuiz({ seed: 42, count: 30 });
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    for (const q of a) {
      expect(new Set(q.options).size, q.id).toBe(q.options.length);
      expect(q.answer).toBeGreaterThanOrEqual(0); expect(q.answer).toBeLessThan(q.options.length);
    }
  });
  it('explica opciones incorrectas en preguntas de inervación', () => {
    const qs = makeQuiz({ seed: 7, count: 200, topics: ['inervación'] });
    expect(qs.length).toBeGreaterThan(50);
    for (const q of qs) expect(Object.keys(q.wrongExplain).length).toBe(q.options.length - 1);
  });
});

describe('tutor offline', () => {
  it('inervación', () => { const r = ask('¿Qué nervio inerva el deltoides?'); expect(r.intent).toBe('inervación'); expect(r.text.join(' ')).toMatch(/axilar/i); });
  it('músculos de un movimiento', () => { const r = ask('¿Qué músculos flexionan el codo?'); expect(r.intent).toBe('movimiento'); expect(r.text.join(' ')).toMatch(/Braquial/); });
  it('lesión nerviosa', () => { const r = ask('Lesión del nervio radial'); expect(r.intent).toBe('lesión nerviosa'); expect(r.text.join(' ')).toMatch(/Extensión/); });
  it('comparación', () => { const r = ask('Diferencia entre sóleo y gastrocnemio'); expect(r.intent).toBe('comparación'); });
  it('definición', () => { const r = ask('¿Qué es el sarcómero?'); expect(r.intent).toBe('definición'); });
  it('sin coincidencia sugiere alternativas', () => { const r = ask('xyzzy'); expect(r.intent).toBe('sin coincidencia'); expect(r.links.length).toBeGreaterThan(0); });
  it('modo socrático aporta pista', () => { expect(ask('inervación del bíceps braquial', { socratic: true }).hint).toBeTruthy(); });
});

describe('búsqueda', () => {
  it('ignora tildes y encuentra por latín y sinónimos', () => {
    expect(search('soleo')[0].id).toBe('soleo');
    expect(search('biceps brachii')[0].id).toBe('biceps-braquial');
    expect(search('ECM')[0].id).toBe('esternocleidomastoideo');
    expect(search('nervio radial').some((h) => h.kind === 'nervio' && h.id === 'radial')).toBe(true);
    expect(search('a')).toEqual([]);
  });
});

describe('mallas 3D: nombres y lado', () => {
  it('detecta lado', () => {
    expect(parseMeshName('Musculus biceps brachii.l')).toEqual({ base: 'Musculus biceps brachii', side: 'izquierdo' });
    expect(parseMeshName('Biceps_brachii_R').side).toBe('derecho');
    expect(parseMeshName('Diaphragma').side).toBeNull();
  });
  it('vincula con la ficha correcta sin confundir homónimos', () => {
    expect(matchMuscle('Musculus biceps brachii.r').muscle?.id).toBe('biceps-braquial');
    expect(matchMuscle('Musculus biceps femoris.l').muscle?.id).toBe('biceps-femoral');
    expect(matchMuscle('Musculus deltoideus').muscle?.id).toBe('deltoides');
    expect(matchMuscle('biceps').muscle).toBeUndefined();
  });
});

describe('simulación de lesión', () => {
  it('radial: pierde extensión de muñeca y codo', () => {
    const fx = lesionEffects('radial');
    expect(fx.lost).toEqual(expect.arrayContaining(['muneca:extension', 'codo:extension']));
  });
  it('mediano: no pierde la flexión del codo (otros agonistas)', () => {
    expect(lesionEffects('mediano').lost).not.toContain('codo:flexion');
  });
});
