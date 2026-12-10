import { getTest, hasTest } from '@/data/testCatalog';
import type { ClinicalCase, LogEntry, Phase, SessionEvent, SessionState, VitalKey, Vitals } from './types';

/**
 * Máquina de estados de una sesión clínica.
 *
 * Fases: briefing → investigacion ⇄ diagnostico → manejo → informe.
 * Todas las transiciones son funciones puras y deterministas: dado el mismo caso y la misma
 * secuencia de eventos, el estado resultante es siempre idéntico. Esto permite reproducir,
 * guardar y probar sesiones.
 */

export const DEFAULT_MINUTES = { ask: 2, exam: 3, order: 2, action: 2 } as const;

const VITAL_LIMITS: Record<VitalKey, [number, number]> = {
  hr: [0, 250],
  rr: [0, 70],
  sbp: [0, 260],
  dbp: [0, 160],
  temp: [32, 43],
  spo2: [40, 100],
  gcs: [3, 15],
};

export function clampVitals(v: Vitals): Vitals {
  const out = { ...v };
  for (const key of Object.keys(VITAL_LIMITS) as VitalKey[]) {
    const [lo, hi] = VITAL_LIMITS[key];
    const val = Math.min(hi, Math.max(lo, out[key]));
    out[key] = key === 'temp' ? Math.round(val * 10) / 10 : Math.round(val);
  }
  return out;
}

export function createSession(def: ClinicalCase, now = Date.now()): SessionState {
  return {
    caseId: def.id,
    phase: 'briefing',
    clock: 0,
    resourcesUsed: 0,
    askedHistory: [],
    performedExam: [],
    orderedTests: [],
    performedActions: [],
    discoveredClues: [],
    hypotheses: [],
    vitals: { ...def.initialVitals },
    vitalsHistory: [{ t: 0, vitals: { ...def.initialVitals } }],
    appliedRules: [],
    pendingEffects: [],
    log: [],
    emergencyOutcome: def.emergency ? 'en-curso' : undefined,
    startedAt: now,
  };
}

/** Momento (minuto simulado) en el que el resultado de una prueba estará disponible. */
export function resultReadyAt(state: SessionState, testId: string): number | null {
  const order = state.orderedTests.find((o) => o.id === testId);
  if (!order || !hasTest(testId)) return null;
  return order.at + getTest(testId).minutes;
}

export function isResultReady(state: SessionState, testId: string): boolean {
  const at = resultReadyAt(state, testId);
  return at !== null && state.clock >= at;
}

/** Minuto del próximo resultado pendiente, si lo hay. */
export function nextPendingResult(state: SessionState): number | null {
  let next: number | null = null;
  for (const o of state.orderedTests) {
    const at = o.at + getTest(o.id).minutes;
    if (at > state.clock && (next === null || at < next)) next = at;
  }
  return next;
}

function addClues(state: SessionState, clues: string[] | undefined): string[] {
  if (!clues?.length) return state.discoveredClues;
  const set = new Set(state.discoveredClues);
  let changed = false;
  for (const c of clues) {
    if (!set.has(c)) {
      set.add(c);
      changed = true;
    }
  }
  return changed ? [...set] : state.discoveredClues;
}

function log(state: SessionState, entry: LogEntry): LogEntry[] {
  return [...state.log, entry];
}

/** Revela las pistas de las pruebas cuyos resultados ya están disponibles. */
function revealResults(def: ClinicalCase, state: SessionState): SessionState {
  let clues = state.discoveredClues;
  for (const o of state.orderedTests) {
    if (state.clock >= o.at + getTest(o.id).minutes) {
      const ct = def.tests.find((t) => t.test === o.id);
      clues = addClues({ ...state, discoveredClues: clues }, ct?.clues);
    }
  }
  return clues === state.discoveredClues ? state : { ...state, discoveredClues: clues };
}

/** Avanza el reloj simulado, aplica efectos programados, reglas de deterioro y condiciones de fracaso. */
export function advanceTime(def: ClinicalCase, state: SessionState, minutes: number): SessionState {
  if (minutes <= 0) return revealResults(def, state);
  const newClock = state.clock + minutes;
  let vitals = { ...state.vitals };
  let logEntries = state.log;

  const due = state.pendingEffects.filter((e) => e.at <= newClock).sort((a, b) => a.at - b.at);
  const pending = state.pendingEffects.filter((e) => e.at > newClock);
  for (const e of due) vitals[e.vital] += e.delta;

  const applied = [...state.appliedRules];
  for (const rule of def.emergency?.deterioration ?? []) {
    if (applied.includes(rule.id) || rule.atMinute > newClock) continue;
    const prevented = rule.unlessActions.some((a) => {
      const done = state.log.find((l) => (l.type === 'accion' || l.type === 'prueba') && l.id === a);
      return done !== undefined && done.t <= rule.atMinute;
    });
    applied.push(rule.id);
    if (prevented) continue;
    for (const e of rule.effects) vitals[e.vital] += e.delta;
    logEntries = [...logEntries, { t: rule.atMinute, type: 'evento', message: rule.message }];
  }

  for (const ev of def.timeline ?? []) {
    if (ev.atMinute > state.clock && ev.atMinute <= newClock) {
      logEntries = [...logEntries, { t: ev.atMinute, type: 'evento', message: ev.message }];
    }
  }

  vitals = clampVitals(vitals);
  let next: SessionState = {
    ...state,
    clock: newClock,
    vitals,
    pendingEffects: pending,
    appliedRules: applied,
    log: logEntries,
    vitalsHistory: [...state.vitalsHistory, { t: newClock, vitals }],
  };

  if (def.emergency && next.emergencyOutcome === 'en-curso') {
    const fail = def.emergency.failure.find((f) => (f.op === '<' ? vitals[f.vital] < f.value : vitals[f.vital] > f.value));
    if (fail) {
      next = {
        ...next,
        emergencyOutcome: 'deterioro',
        emergencyMessage: fail.message,
        log: [...next.log, { t: newClock, type: 'evento', message: fail.message }],
      };
    } else if (newClock >= def.emergency.timeLimit) {
      const missing = def.emergency.criticalActions.filter((a) => !isStepDone(next, a));
      if (missing.length) {
        const message = 'Se agotó el tiempo del escenario sin completar las medidas críticas.';
        next = { ...next, emergencyOutcome: 'deterioro', emergencyMessage: message, log: [...next.log, { t: newClock, type: 'evento', message }] };
      }
    }
  }
  return revealResults(def, next);
}

/** Si el escenario de urgencias ha terminado en deterioro, se bloquean nuevas intervenciones. */
export function isLocked(state: SessionState): boolean {
  return state.emergencyOutcome === 'deterioro' || state.phase === 'informe';
}

function setPhase(state: SessionState, phase: Phase): SessionState {
  return { ...state, phase, log: log(state, { t: state.clock, type: 'fase', phase }) };
}

export function sessionReducer(def: ClinicalCase, state: SessionState, event: SessionEvent): SessionState {
  switch (event.type) {
    case 'START': {
      if (state.phase !== 'briefing') return state;
      return {
        ...state,
        phase: 'investigacion',
        startedAt: event.now,
        discoveredClues: [...def.initialClues],
        log: [{ t: 0, type: 'inicio' }],
      };
    }
    case 'ASK': {
      if (isLocked(state) || state.askedHistory.includes(event.id)) return state;
      const item = def.history.find((h) => h.id === event.id);
      if (!item) return state;
      const s: SessionState = {
        ...state,
        askedHistory: [...state.askedHistory, item.id],
        discoveredClues: addClues(state, item.clues),
        log: log(state, { t: state.clock, type: 'pregunta', id: item.id }),
      };
      return advanceTime(def, s, item.minutes ?? DEFAULT_MINUTES.ask);
    }
    case 'EXAMINE': {
      if (isLocked(state) || state.performedExam.includes(event.id)) return state;
      const item = def.exam.find((e) => e.id === event.id);
      if (!item) return state;
      const s: SessionState = {
        ...state,
        performedExam: [...state.performedExam, item.id],
        discoveredClues: addClues(state, item.clues),
        log: log(state, { t: state.clock, type: 'exploracion', id: item.id }),
      };
      return advanceTime(def, s, item.minutes ?? DEFAULT_MINUTES.exam);
    }
    case 'ORDER_TEST': {
      if (isLocked(state) || !hasTest(event.id) || state.orderedTests.some((o) => o.id === event.id)) return state;
      const test = getTest(event.id);
      const s: SessionState = {
        ...state,
        orderedTests: [...state.orderedTests, { id: test.id, at: state.clock }],
        resourcesUsed: state.resourcesUsed + test.cost,
        log: log(state, { t: state.clock, type: 'prueba', id: test.id }),
      };
      return advanceTime(def, s, DEFAULT_MINUTES.order);
    }
    case 'ACTION': {
      if (isLocked(state) || state.performedActions.includes(event.id)) return state;
      const action = def.actions.find((a) => a.id === event.id);
      if (!action) return state;
      const effects = (action.effects ?? []).map((e) => ({ at: state.clock + (e.delay ?? 0), vital: e.vital, delta: e.delta }));
      const s: SessionState = {
        ...state,
        performedActions: [...state.performedActions, action.id],
        discoveredClues: addClues(state, action.clues),
        pendingEffects: [...state.pendingEffects, ...effects],
        log: log(state, { t: state.clock, type: 'accion', id: action.id }),
      };
      return advanceTime(def, s, action.minutes ?? DEFAULT_MINUTES.action);
    }
    case 'WAIT': {
      if (isLocked(state) || event.minutes <= 0) return state;
      const s = { ...state, log: log(state, { t: state.clock, type: 'esperar', minutes: event.minutes }) };
      return advanceTime(def, s, event.minutes);
    }
    case 'ADD_HYPOTHESIS': {
      if (!def.diagnoses.some((d) => d.id === event.dx)) return state;
      const existing = state.hypotheses.find((h) => h.dx === event.dx);
      if (existing?.status === 'activa') return state;
      const hypotheses = existing
        ? state.hypotheses.map((h) => (h.dx === event.dx ? { ...h, status: 'activa' as const } : h))
        : [...state.hypotheses, { dx: event.dx, status: 'activa' as const, links: {} }];
      return { ...state, hypotheses, log: log(state, { t: state.clock, type: 'hipotesis-anadida', id: event.dx }) };
    }
    case 'DISCARD_HYPOTHESIS': {
      const h = state.hypotheses.find((x) => x.dx === event.dx);
      if (!h || h.status === 'descartada') return state;
      return {
        ...state,
        hypotheses: state.hypotheses.map((x) => (x.dx === event.dx ? { ...x, status: 'descartada' as const } : x)),
        log: log(state, { t: state.clock, type: 'hipotesis-descartada', id: event.dx, reason: event.reason }),
      };
    }
    case 'RESTORE_HYPOTHESIS':
      return sessionReducer(def, state, { type: 'ADD_HYPOTHESIS', dx: event.dx });
    case 'LINK': {
      const h = state.hypotheses.find((x) => x.dx === event.dx);
      if (!h || !state.discoveredClues.includes(event.clue)) return state;
      const links = { ...h.links };
      if (event.relation === null) delete links[event.clue];
      else links[event.clue] = event.relation;
      return {
        ...state,
        hypotheses: state.hypotheses.map((x) => (x.dx === event.dx ? { ...x, links } : x)),
        log: log(state, { t: state.clock, type: 'vinculo', clue: event.clue, dx: event.dx, relation: event.relation }),
      };
    }
    case 'GO_TO_DIAGNOSIS':
      return state.phase === 'investigacion' ? setPhase(state, 'diagnostico') : state;
    case 'BACK_TO_INVESTIGATION':
      return state.phase === 'diagnostico' || state.phase === 'manejo' ? setPhase(state, 'investigacion') : state;
    case 'SUBMIT_DIAGNOSIS': {
      if (state.phase !== 'diagnostico') return state;
      const valid = def.diagnoses.some((d) => d.id === event.submission.primary);
      if (!valid) return state;
      const differentials = [...new Set(event.submission.differentials)].filter(
        (d) => d !== event.submission.primary && def.diagnoses.some((x) => x.id === d),
      );
      return setPhase({ ...state, submission: { ...event.submission, differentials } }, 'manejo');
    }
    case 'FINISH': {
      if (state.phase === 'informe' || state.phase === 'briefing' || !state.submission) return state;
      let s = state;
      if (def.emergency && s.emergencyOutcome === 'en-curso') {
        const missing = def.emergency.criticalActions.filter((a) => !isStepDone(s, a));
        s = missing.length
          ? { ...s, emergencyOutcome: 'deterioro', emergencyMessage: 'El escenario terminó sin completar todas las medidas críticas de estabilización.' }
          : { ...s, emergencyOutcome: 'estabilizado', emergencyMessage: def.emergency.successMessage };
      }
      return { ...setPhase(s, 'informe'), finishedAt: event.now };
    }
    default:
      return state;
  }
}

/** Reproduce una secuencia de eventos desde cero (útil para pruebas y para restaurar sesiones). */
export function replay(def: ClinicalCase, events: SessionEvent[], now = 0): SessionState {
  return events.reduce((s, e) => sessionReducer(def, s, e), createSession(def, now));
}

/** Minuto en que se realizó una acción o se solicitó una prueba (las medidas críticas pueden ser ambas). */
export function minuteOfAction(state: SessionState, id: string): number | null {
  const entry = state.log.find((l) => (l.type === 'accion' || l.type === 'prueba') && l.id === id);
  return entry ? entry.t : null;
}

export function isStepDone(state: SessionState, id: string): boolean {
  return state.performedActions.includes(id) || state.orderedTests.some((o) => o.id === id);
}
