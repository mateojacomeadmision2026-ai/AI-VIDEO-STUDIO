import { beforeEach, describe, expect, it } from 'vitest';
import { getCase } from '@/data/cases';
import { createSession } from '@/engine/session';
import { exportAll, parseBundle, resetDbConnection, storage } from '@/storage/db';
import { useProgress } from '@/store/progress';
import { replay } from '@/engine/session';

describe('persistencia local', () => {
  beforeEach(async () => {
    await storage.clearAll();
    await resetDbConnection();
    useProgress.setState({ results: [], quiz: [], srs: [], loaded: false });
  });

  it('guarda y recupera una sesión en curso', async () => {
    const def = getCase('tutorial-neumonia')!;
    const state = createSession(def, 0);
    await storage.putSession({ caseId: def.id, mode: 'libre', state, realStartedAt: 0, updatedAt: 0 });
    await resetDbConnection();
    const back = await storage.getSession(def.id);
    expect(back?.state.caseId).toBe(def.id);
  });

  it('registra un resultado, lo recarga y lo exporta', async () => {
    const def = getCase('tutorial-neumonia')!;
    const s = replay(def, [
      { type: 'START', now: 0 },
      { type: 'GO_TO_DIAGNOSIS' },
      { type: 'SUBMIT_DIAGNOSIS', submission: { primary: 'nac', differentials: [], confidence: 'moderada' } },
      { type: 'FINISH', now: 10 },
    ]);
    await useProgress.getState().recordCase(def, s, 'libre', 12);
    useProgress.setState({ results: [] });
    await resetDbConnection();
    await useProgress.getState().load();
    expect(useProgress.getState().results).toHaveLength(1);
    const bundle = await exportAll();
    expect(parseBundle(JSON.parse(JSON.stringify(bundle))).results).toHaveLength(1);
  });

  it('rechaza archivos de importación ajenos', () => {
    expect(() => parseBundle({ app: 'otra' })).toThrow();
    expect(() => parseBundle(null)).toThrow();
  });
});
