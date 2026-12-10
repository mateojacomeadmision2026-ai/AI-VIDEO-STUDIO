import { describe, expect, it } from 'vitest';
import { buildExportFile, defaultPreferences, emptyProgress, parseExportFile, ValidationError } from './validation';
import { loadValue, saveValue } from './db';

describe('exportación/importación', () => {
  it('ida y vuelta conserva los datos', () => {
    const p = emptyProgress();
    p.lessonsCompleted.push('planos');
    p.quizResults.push({ id: 'a', source: 'question-bank', topic: 'general', correct: 3, total: 5, date: new Date().toISOString() });
    p.practiceSessions.push({ id: 'b', kind: 'suture', date: new Date().toISOString(), metrics: { durationMs: 1, meanDeviationCm: 0.1, attempts: 4, unwantedContacts: 0, precision: 90, stepsCompleted: 16, stepsTotal: 16, errors: [], score: 95 }, replay: [{ t: 0, x: 0, z: 0, down: false }] });
    const file = buildExportFile(p, defaultPreferences);
    const back = parseExportFile(JSON.stringify(file));
    expect(back.progress).toEqual(p);
    expect(back.preferences).toEqual(defaultPreferences);
  });
  it('rechaza JSON inválido, otra app y campos manipulados', () => {
    expect(() => parseExportFile('{no')).toThrow(ValidationError);
    expect(() => parseExportFile(JSON.stringify({ app: 'otra' }))).toThrow(/SURGEON X/);
    const bad = buildExportFile(emptyProgress(), defaultPreferences) as unknown as { progress: { quizResults: unknown[] } };
    bad.progress.quizResults.push({ id: 'x', source: 'question-bank', topic: 't', correct: 9, total: 2, date: new Date().toISOString() });
    expect(() => parseExportFile(JSON.stringify(bad))).toThrow(/total/);
  });
  it('persistencia en IndexedDB', async () => {
    const p = emptyProgress();
    p.achievements.push('x');
    await saveValue('progress', p);
    expect(await loadValue('progress')).toEqual(p);
  });
});
