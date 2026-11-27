import { beforeEach, describe, expect, it } from 'vitest';
import { _resetForTests, clear, getAll, put, STORES } from '../../src/lib/db';
import { exportBackup, importBackup, validateBackup } from '../../src/lib/backup';

beforeEach(async () => {
  _resetForTests();
  for (const s of STORES) await clear(s);
});

describe('persistencia IndexedDB y copia de seguridad', () => {
  it('exporta, borra e importa restaurando notas, favoritos, progreso y SRS', async () => {
    await put('notes', { id: 'n1', target: 'nc.VII', targetTitle: 'Nervio facial', text: 'Bell', createdAt: 1, updatedAt: 2 });
    await put('favorites', { id: 'nc.VII', title: 'Nervio facial', to: '#/ficha/nc.VII', addedAt: 1 });
    await put('progress', { id: 'lesson:l.intro', kind: 'lesson', done: true, at: 1 });
    await put('srs', { id: 'f.h01', ease: 2.5, interval: 1, reps: 1, due: 5, lapses: 0 });
    await put('settings', { key: 'settings', value: { theme: 'oscuro' } });
    const b = JSON.parse(JSON.stringify(await exportBackup('1.0.0')));
    expect(b.app).toBe('neurolab');
    for (const s of STORES) await clear(s);
    expect(await getAll('notes')).toHaveLength(0);
    const r = await importBackup(b, 'merge');
    expect(r.counts.notes).toBe(1);
    expect((await getAll('notes'))[0].text).toBe('Bell');
    expect(await getAll('favorites')).toHaveLength(1);
    expect(await getAll('srs')).toHaveLength(1);
  });
  it('modo reemplazar elimina lo que no está en la copia; combinar lo conserva', async () => {
    await put('notes', { id: 'a', text: 'A', targetTitle: 'A', createdAt: 1, updatedAt: 1 });
    const b = await exportBackup('1');
    await put('notes', { id: 'b', text: 'B', targetTitle: 'B', createdAt: 1, updatedAt: 1 });
    await importBackup(b, 'merge');
    expect(await getAll('notes')).toHaveLength(2);
    await importBackup(b, 'replace');
    expect((await getAll('notes')).map((n) => n.id)).toEqual(['a']);
  });
  it('rechaza archivos ajenos o mal formados', () => {
    expect(() => validateBackup(null)).toThrow();
    expect(() => validateBackup({ app: 'otra' })).toThrow(/NeuroLab/);
    expect(() => validateBackup({ app: 'neurolab', schema: 99, data: {} })).toThrow(/compatible/);
    expect(() => validateBackup({ app: 'neurolab', schema: 1, data: { notes: [{ text: 'sin id' }] } })).toThrow(/identificador/);
    expect(() => validateBackup({ app: 'neurolab', schema: 1, data: { notes: 'x' } })).toThrow(/lista/);
  });
});
