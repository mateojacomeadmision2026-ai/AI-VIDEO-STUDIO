import { describe, expect, it } from 'vitest';
import { getCase } from '@/data/cases';
import { createSession, isResultReady, replay, sessionReducer } from '@/engine/session';
import type { SessionEvent } from '@/engine/types';

const neumonia = getCase('tutorial-neumonia')!;
const asma = getCase('crisis-asmatica')!;

describe('motor de sesión', () => {
  it('empieza en briefing con las constantes iniciales y las pistas iniciales al iniciar', () => {
    const s0 = createSession(neumonia, 0);
    expect(s0.phase).toBe('briefing');
    expect(s0.vitals).toEqual(neumonia.initialVitals);
    const s1 = sessionReducer(neumonia, s0, { type: 'START', now: 0 });
    expect(s1.phase).toBe('investigacion');
    for (const c of neumonia.initialClues) expect(s1.discoveredClues).toContain(c);
  });

  it('preguntar consume tiempo y revela pistas; repetir no duplica', () => {
    let s = replay(neumonia, [{ type: 'START', now: 0 }, { type: 'ASK', id: 'h-tos' }]);
    expect(s.askedHistory).toEqual(['h-tos']);
    expect(s.discoveredClues).toContain('tos-productiva');
    const clock = s.clock;
    s = sessionReducer(neumonia, s, { type: 'ASK', id: 'h-tos' });
    expect(s.askedHistory).toEqual(['h-tos']);
    expect(s.clock).toBe(clock);
  });

  it('los resultados solo están disponibles tras su tiempo de proceso', () => {
    let s = replay(neumonia, [{ type: 'START', now: 0 }, { type: 'ORDER_TEST', id: 'rx-torax' }]);
    expect(isResultReady(s, 'rx-torax')).toBe(false);
    expect(s.discoveredClues).not.toContain('consolidacion');
    s = sessionReducer(neumonia, s, { type: 'WAIT', minutes: 60 });
    expect(isResultReady(s, 'rx-torax')).toBe(true);
    expect(s.discoveredClues).toContain('consolidacion');
  });

  it('el flujo completo llega al informe y bloquea nuevas acciones', () => {
    const events: SessionEvent[] = [
      { type: 'START', now: 0 },
      { type: 'ASK', id: 'h-tos' },
      { type: 'GO_TO_DIAGNOSIS' },
      { type: 'SUBMIT_DIAGNOSIS', submission: { primary: 'nac', differentials: ['tep'], confidence: 'alta' } },
      { type: 'FINISH', now: 1000 },
    ];
    const s = replay(neumonia, events);
    expect(s.phase).toBe('informe');
    expect(s.finishedAt).toBe(1000);
    const after = sessionReducer(neumonia, s, { type: 'ASK', id: 'h-inicio' });
    expect(after.askedHistory).not.toContain('h-inicio');
  });

  it('en urgencias, no tratar a tiempo aplica el deterioro definido por el caso', () => {
    const s = replay(asma, [{ type: 'START', now: 0 }, { type: 'WAIT', minutes: 13 }]);
    const d1 = asma.emergency!.deterioration.find((r) => r.id === 'd1')!;
    expect(s.log.some((l) => l.type === 'evento' && l.message === d1.message)).toBe(true);
    expect(s.vitals.spo2).toBeLessThan(asma.initialVitals.spo2);
  });

  it('tratar a tiempo evita el deterioro y mejora las constantes', () => {
    const s = replay(asma, [{ type: 'START', now: 0 }, { type: 'ACTION', id: 'saba' }, { type: 'ACTION', id: 'oxigeno' }, { type: 'WAIT', minutes: 30 }]);
    // appliedRules registra las reglas ya evaluadas; el deterioro solo se produce si aparece su mensaje en el registro.
    const d1 = asma.emergency!.deterioration.find((r) => r.id === 'd1')!;
    expect(s.log.some((l) => l.type === 'evento' && l.message === d1.message)).toBe(false);
    expect(s.vitals.spo2).toBeGreaterThan(asma.initialVitals.spo2);
  });

  it('las hipótesis se pueden añadir, vincular, descartar y restaurar', () => {
    let s = replay(neumonia, [{ type: 'START', now: 0 }, { type: 'ADD_HYPOTHESIS', dx: 'nac' }, { type: 'LINK', clue: 'fiebre', dx: 'nac', relation: 'apoya' }]);
    expect(s.hypotheses[0]?.links.fiebre).toBe('apoya');
    s = sessionReducer(neumonia, s, { type: 'DISCARD_HYPOTHESIS', dx: 'nac', reason: 'prueba' });
    expect(s.hypotheses[0]?.status).toBe('descartada');
    s = sessionReducer(neumonia, s, { type: 'RESTORE_HYPOTHESIS', dx: 'nac' });
    expect(s.hypotheses[0]?.status).toBe('activa');
  });
});
