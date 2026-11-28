import { describe, it, expect } from 'vitest';
import { idbSet, idbGet, idbAll, idbClear } from '../../src/lib/db';
import { makeBackup, validateBackup, restoreBackup } from '../../src/lib/backup';

describe('IndexedDB y respaldo', () => {
  it('exporta, borra e importa sin pérdida', async () => {
    await idbSet('notes', 'm:deltoides', { text: 'abducción', title: 'Deltoides', updated: '2026-01-01' });
    await idbSet('favorites', 'm:soleo', { at: '2026-01-01', title: 'Sóleo' });
    await idbSet('srs', 'm:soleo:nervio', { ef: 2.5, interval: 1, reps: 1, due: 1, lapses: 0 });
    const b = await makeBackup('1.0.0');
    expect(b.app).toBe('myolab');
    await idbClear('notes'); await idbClear('favorites'); await idbClear('srs');
    expect(await idbGet('notes', 'm:deltoides')).toBeUndefined();
    const v = validateBackup(JSON.parse(JSON.stringify(b)));
    expect(v.ok).toBe(true);
    if (v.ok) await restoreBackup(v.backup, 'replace');
    expect((await idbGet<{ text: string }>('notes', 'm:deltoides'))?.text).toBe('abducción');
    expect(Object.keys(await idbAll('favorites'))).toEqual(['m:soleo']);
  });
  it('rechaza archivos que no son respaldos válidos', () => {
    expect(validateBackup(null).ok).toBe(false);
    expect(validateBackup({ app: 'otra', schema: 1, data: {} }).ok).toBe(false);
    expect(validateBackup({ app: 'myolab', schema: 99, data: {} }).ok).toBe(false);
    expect(validateBackup({ app: 'myolab', schema: 1, data: { models: {} } }).ok).toBe(false);
    expect(validateBackup({ app: 'myolab', schema: 1, data: { notes: [] } }).ok).toBe(false);
  });
  it('fusión conserva registros existentes', async () => {
    await idbClear('notes');
    await idbSet('notes', 'local', { text: 'local', title: 'L', updated: 'x' });
    await restoreBackup({ app: 'myolab', schema: 1, exportedAt: '', appVersion: '1', data: { notes: { remoto: { text: 'r', title: 'R', updated: 'y' } } } }, 'merge');
    expect(Object.keys(await idbAll('notes')).sort()).toEqual(['local', 'remoto']);
  });
});
