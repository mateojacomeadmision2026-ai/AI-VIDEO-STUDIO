import { describe, expect, it } from 'vitest';
import { STORY } from '@/data/cases';
import { careerStats, levelFromXp, masteredSpecialties, RANKS, unlockedAchievements, unlockedChapters } from '@/progress/progression';
import { dueCards, reviewCard } from '@/progress/srs';
import { resultsToCsv } from '@/progress/analytics';
import type { CaseResult } from '@/progress/types';

function result(caseId: string, specialty: CaseResult['specialty'], over: Partial<CaseResult> = {}): CaseResult {
  return {
    id: `${caseId}-${Math.random()}`, caseId, specialty, difficulty: 1, mode: 'libre', total: 80,
    breakdown: { diagnostico: 35, diferencial: 10, investigacion: 15, seguridad: 15, razonamiento: 5 },
    grade: 'Sólido', diagnosisCorrect: true, diagnosisPartial: false, safetyIssues: 0, xp: 90, submittedDx: 'x', correctDx: 'x',
    confidence: 'alta', testsOrdered: 2, unnecessaryTests: 0, resourcesUsed: 4, simulatedMinutes: 40, realSeconds: 300,
    missedEssentialActions: [], harmfulActions: [], finishedAt: 1, ...over,
  };
}

describe('progresión', () => {
  it('sin datos el rango es Aspirante y no hay estadísticas inventadas', () => {
    const s = careerStats([], []);
    expect(s.rank.name).toBe('Aspirante');
    expect(s.casesPlayed).toBe(0);
    expect(s.accuracy).toBe(0);
    expect(s.xp).toBe(0);
  });

  it('el nivel crece con la XP', () => {
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(100).level).toBe(3);
  });

  it('la XP sola no basta: los rangos exigen seguridad', () => {
    const unsafe = Array.from({ length: 8 }, (_, i) => result(`c${i}`, 'cardiologia', { xp: 200, safetyIssues: 1 }));
    const s = careerStats(unsafe, []);
    expect(s.xp).toBeGreaterThan(RANKS[3]!.minXp);
    expect(s.rank.id).not.toBe('medico-general');
    expect(s.missing.join(' ')).toMatch(/seguridad/);
  });

  it('domina una especialidad con sus casos resueltos con seguridad', () => {
    expect(masteredSpecialties([result('pericarditis', 'cardiologia'), result('iam-inferior', 'cardiologia')])).toContain('cardiologia');
    expect(masteredSpecialties([result('pericarditis', 'cardiologia', { safetyIssues: 1 }), result('iam-inferior', 'cardiologia')])).not.toContain('cardiologia');
  });

  it('logros a partir de datos reales', () => {
    expect(unlockedAchievements([], [])).toEqual([]);
    expect(unlockedAchievements([result('tutorial-neumonia', 'neumologia')], [])).toContain('primer-caso');
  });

  it('el modo historia desbloquea capítulos en orden', () => {
    expect(unlockedChapters(STORY, [])).toBe(1);
    const ch1 = STORY[0]!.cases.map((c) => result(c, 'neumologia'));
    expect(unlockedChapters(STORY, ch1)).toBe(2);
  });

  it('exporta CSV con cabecera y escapado', () => {
    const csv = resultsToCsv([result('tutorial-neumonia', 'neumologia', { missedEssentialActions: ['a', 'b'] })]);
    const [head, row] = csv.split('\n');
    expect(head).toContain('caseId');
    expect(row).toContain('tutorial-neumonia');
    expect(row).toContain('a | b');
  });
});

describe('repetición espaciada', () => {
  it('acertar sube de caja y fallar vuelve a la caja 1', () => {
    const c1 = reviewCard(undefined, 'q', true, 0);
    expect(c1.box).toBe(1);
    const c2 = reviewCard(c1, 'q', true, 0);
    expect(c2.box).toBe(2);
    expect(reviewCard(c2, 'q', false, 0).box).toBe(1);
  });
  it('devuelve las tarjetas vencidas', () => {
    const c = reviewCard(undefined, 'q', true, 0);
    expect(dueCards([c], 0)).toHaveLength(0);
    expect(dueCards([c], 3 * 24 * 3600 * 1000)).toHaveLength(1);
  });
});
