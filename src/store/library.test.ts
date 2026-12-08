import { beforeEach, describe, expect, it } from 'vitest';
import { EMPTY_LIBRARY, parseBackup, useLibrary } from './library';

describe('biblioteca local', () => {
  beforeEach(() => useLibrary.setState({ ...EMPTY_LIBRARY }));

  it('alterna favoritos', () => {
    const ref = { type: 'event' as const, id: 'hegira' };
    expect(useLibrary.getState().toggleFavorite(ref)).toBe(true);
    expect(useLibrary.getState().isFavorite(ref)).toBe(true);
    expect(useLibrary.getState().toggleFavorite(ref)).toBe(false);
    expect(useLibrary.getState().favorites).toHaveLength(0);
  });

  it('gestiona colecciones', () => {
    const id = useLibrary.getState().createCollection('  Andes  ');
    useLibrary.getState().toggleInCollection(id, { type: 'civilization', id: 'inca' });
    expect(useLibrary.getState().collections[0]).toMatchObject({ name: 'Andes', items: [{ type: 'civilization', id: 'inca' }] });
    useLibrary.getState().renameCollection(id, 'Mundo andino');
    expect(useLibrary.getState().collections[0]!.name).toBe('Mundo andino');
    useLibrary.getState().deleteCollection(id);
    expect(useLibrary.getState().collections).toHaveLength(0);
  });

  it('historial sin duplicados y con el más reciente primero', () => {
    const s = useLibrary.getState();
    s.recordVisit({ type: 'person', id: 'sucre' });
    s.recordVisit({ type: 'event', id: 'hegira' });
    s.recordVisit({ type: 'person', id: 'sucre' });
    expect(useLibrary.getState().history.map((h) => h.id)).toEqual(['sucre', 'hegira']);
  });

  it('exporta e importa JSON', () => {
    const s = useLibrary.getState();
    s.toggleFavorite({ type: 'civilization', id: 'maya' });
    s.recordAttempt({ questionId: 'q-roma-117', correct: true, score: 1 });
    const json = s.exportData();
    useLibrary.getState().resetAll();
    expect(useLibrary.getState().favorites).toHaveLength(0);
    expect(useLibrary.getState().importData(json)).toEqual({ ok: true });
    expect(useLibrary.getState().favorites).toEqual([{ type: 'civilization', id: 'maya' }]);
    expect(useLibrary.getState().attempts).toHaveLength(1);
  });

  it('rechaza archivos ajenos', () => {
    expect(useLibrary.getState().importData('{"hola":1}')).toMatchObject({ ok: false });
    expect(useLibrary.getState().importData('no es json')).toMatchObject({ ok: false });
    expect(() => parseBackup('{"format":"otro"}')).toThrow();
  });
});
