import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import * as db from '../../src/lib/db';
import { createBackup, restoreBackup, validateBackup, BackupError } from '../../src/lib/backup';

beforeEach(async () => {
  for (const s of db.STORES) await db.clear(s);
});

describe('IndexedDB', () => {
  it('guarda, lee y borra', async () => {
    await db.put('notes', 'ficha:traquea', 'mi nota');
    expect(await db.get('notes', 'ficha:traquea')).toBe('mi nota');
    await db.del('notes', 'ficha:traquea');
    expect(await db.get('notes', 'ficha:traquea')).toBeUndefined();
  });
});

describe('Copia de seguridad', () => {
  it('exporta e importa (ida y vuelta) progreso, notas, favoritos y tarjetas', async () => {
    await db.put('notes', 'ficha:diafragma', 'C3–C5');
    await db.put('favorites', 'ficha:lingula', 123);
    await db.put('progress', 'l-volumenes', { done: true, at: 1 });
    await db.put('srs', 'g:g-vr', { ease: 2.5, interval: 1, reps: 1, due: 2, lapses: 0 });
    const b = await createBackup('1.0.0');
    const json = JSON.parse(JSON.stringify(b));
    for (const s of db.STORES) await db.clear(s);
    const r = await restoreBackup(json);
    expect(r.counts.notes).toBe(1);
    expect(await db.get('notes', 'ficha:diafragma')).toBe('C3–C5');
    expect(await db.get('favorites', 'ficha:lingula')).toBe(123);
    expect(await db.get('progress', 'l-volumenes')).toEqual({ done: true, at: 1 });
  });
  it('rechaza archivos ajenos o corruptos sin tocar los datos', async () => {
    await db.put('notes', 'x', 'conservar');
    await expect(restoreBackup({ format: 'otra-app' })).rejects.toBeInstanceOf(BackupError);
    await expect(restoreBackup({ format: 'pulmolab-backup', version: 1, data: { notes: [['a', 5]] } })).rejects.toBeInstanceOf(BackupError);
    await expect(restoreBackup({ format: 'pulmolab-backup', version: 99, data: {} })).rejects.toBeInstanceOf(BackupError);
    expect(await db.get('notes', 'x')).toBe('conservar');
  });
  it('valida estructura mínima', () => {
    const v = validateBackup({ format: 'pulmolab-backup', version: 1, data: {} });
    expect(v.data.notes).toEqual([]);
  });
});
