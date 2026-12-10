/**
 * Motor simplificado de la práctica de aproximación de bordes (sutura de puntos simples)
 * sobre una almohadilla sintética virtual.
 *
 * MODELO GEOMÉTRICO — NO FÍSICO:
 *  - La almohadilla es un plano XZ (unidades: cm de simulación). La incisión recorre el eje X en z = 0.
 *  - La aguja curva se modela como un arco de radio fijo: el trayecto entre entrada y salida
 *    no puede superar la cuerda máxima del arco (2r).
 *  - La "tensión" del nudo es una magnitud adimensional derivada de la distancia de arrastre;
 *    no representa fuerzas reales ni propiedades mecánicas de tejido.
 *  - No hay retroalimentación háptica. Los resultados describen el desempeño dentro de esta
 *    simulación y no constituyen una evaluación de competencia quirúrgica.
 */
import { clamp, dist2, len2, sub2, v2, type Vec2 } from '../geometry/vec';
import { crossesLineZ, insideRect, projectOnSegment } from '../collisions/primitives';

export type Tool = 'needleHolder' | 'forceps' | 'scissors';
export type StepKind = 'stabilize' | 'pass' | 'tie' | 'cut';

export const STEP_ORDER: readonly StepKind[] = ['stabilize', 'pass', 'tie', 'cut'];

export const STEP_TOOL: Record<StepKind, Tool> = {
  stabilize: 'forceps',
  pass: 'needleHolder',
  tie: 'needleHolder',
  cut: 'scissors',
};

export const TOOL_LABEL: Record<Tool, string> = {
  needleHolder: 'Portaagujas',
  forceps: 'Pinza de disección',
  scissors: 'Tijeras de hilo',
};

export const STEP_LABEL: Record<StepKind, string> = {
  stabilize: 'Presentar el borde con la pinza',
  pass: 'Pasar la aguja de un borde al otro',
  tie: 'Anudar y asentar el nudo',
  cut: 'Cortar los cabos',
};

export interface SutureConfig {
  padHalfWidth: number;
  padHalfDepth: number;
  incisionHalfLength: number;
  /** Semiancho inicial de la separación entre bordes. */
  initialGap: number;
  stitchXs: number[];
  /** Distancia del punto de entrada/salida a la línea de incisión. */
  bite: number;
  /** Radio de tolerancia de los objetivos. */
  tolerance: number;
  needleRadius: number;
  /** Distancia de arrastre que equivale a tensión 1. */
  tieScale: number;
  tensionRange: [number, number];
  tailRange: [number, number];
  tailMaxLength: number;
  maxObliquityDeg: number;
}

export const DEFAULT_CONFIG: SutureConfig = {
  padHalfWidth: 6,
  padHalfDepth: 4,
  incisionHalfLength: 3.6,
  initialGap: 0.32,
  stitchXs: [-2.4, -0.8, 0.8, 2.4],
  bite: 0.7,
  tolerance: 0.35,
  needleRadius: 0.95,
  tieScale: 2.2,
  tensionRange: [0.75, 1.25],
  tailRange: [0.4, 1.0],
  tailMaxLength: 2.6,
  maxObliquityDeg: 18,
};

export interface StitchRecord {
  x: number;
  entry?: Vec2;
  exit?: Vec2;
  deviation?: number;
  obliquityDeg?: number;
  tension?: number;
  tail?: number;
  passAttempts: number;
}

export type Phase = 'idle' | 'needleIn' | 'tying' | 'finished';

export interface SimEvent {
  t: number;
  kind: 'success' | 'error' | 'info';
  message: string;
}

export interface SutureState {
  config: SutureConfig;
  tool: Tool;
  stitchIndex: number;
  step: StepKind;
  phase: Phase;
  pointer: Vec2;
  pointerDown: boolean;
  needleEntry: Vec2 | null;
  tieStart: Vec2 | null;
  liveTension: number;
  stitches: StitchRecord[];
  attempts: number;
  unwantedContacts: number;
  wrongToolUses: number;
  events: SimEvent[];
  startTime: number | null;
  endTime: number | null;
}

export function createSutureState(config: SutureConfig = DEFAULT_CONFIG): SutureState {
  return {
    config,
    tool: 'forceps',
    stitchIndex: 0,
    step: 'stabilize',
    phase: 'idle',
    pointer: v2(0, 2),
    pointerDown: false,
    needleEntry: null,
    tieStart: null,
    liveTension: 0,
    stitches: config.stitchXs.map((x) => ({ x, passAttempts: 0 })),
    attempts: 0,
    unwantedContacts: 0,
    wrongToolUses: 0,
    events: [],
    startTime: null,
    endTime: null,
  };
}

// ---------- Geometría de objetivos ----------

export const entryTarget = (c: SutureConfig, x: number): Vec2 => v2(x, -c.bite);
export const exitTarget = (c: SutureConfig, x: number): Vec2 => v2(x, c.bite);
export const stabilizeTarget = (c: SutureConfig, x: number): Vec2 => v2(x, -c.initialGap - 0.15);
export const knotPoint = (_c: SutureConfig, x: number): Vec2 => v2(x, 0);
/** El cabo libre tras anudar se extiende desde el nudo hacia +Z y algo hacia +X. */
export const tailDirection: Vec2 = (() => {
  const d = v2(0.35, 1);
  const l = len2(d);
  return v2(d.x / l, d.z / l);
})();
export const tailEnd = (c: SutureConfig, x: number): Vec2 =>
  v2(x + tailDirection.x * c.tailMaxLength, tailDirection.z * c.tailMaxLength);

export function currentStitch(s: SutureState): StitchRecord | undefined {
  return s.stitches[s.stitchIndex];
}

export function requiredTool(s: SutureState): Tool {
  return STEP_TOOL[s.step];
}

export function stepsTotal(s: SutureState): number {
  return s.stitches.length * STEP_ORDER.length;
}

export function stepsCompleted(s: SutureState): number {
  if (s.phase === 'finished') return stepsTotal(s);
  return s.stitchIndex * STEP_ORDER.length + STEP_ORDER.indexOf(s.step);
}

// ---------- Deformación de la almohadilla ----------

/** Factor de cierre de la herida en x: 0 = abierta, 1 = bordes aproximados. */
export function closureAt(s: SutureState, x: number): number {
  let open = 1;
  for (const st of s.stitches) {
    const tension = st.tension ?? (s.phase === 'tying' && st === currentStitch(s) ? s.liveTension : undefined);
    if (tension === undefined) continue;
    const local = Math.exp(-((x - st.x) ** 2) / (2 * 0.95 ** 2));
    open *= 1 - Math.min(tension, 1) * local;
  }
  return clamp(1 - open, 0, 1);
}

/** Semiancho de la separación entre bordes en x. */
export function gapAt(s: SutureState, x: number): number {
  const c = s.config;
  if (Math.abs(x) > c.incisionHalfLength) return 0;
  // Herida elíptica: más abierta en el centro.
  const profile = Math.sqrt(Math.max(0, 1 - (x / c.incisionHalfLength) ** 2));
  return c.initialGap * profile * (1 - closureAt(s, x));
}

/**
 * Desplazamiento vertical de la superficie (cm). Incluye el surco de la herida,
 * el fruncido por tensión excesiva y la depresión bajo el instrumento presionado.
 */
export function surfaceOffset(s: SutureState, x: number, z: number): number {
  const c = s.config;
  let y = 0;
  const g = gapAt(s, x);
  if (g > 0.001 && Math.abs(z) < g) y -= 0.35 * (1 - (Math.abs(z) / g) ** 2);
  for (const st of s.stitches) {
    const tension = st.tension ?? (s.phase === 'tying' && st === currentStitch(s) ? s.liveTension : undefined);
    if (tension === undefined) continue;
    const excess = Math.max(0, tension - c.tensionRange[1]);
    const r2 = (x - st.x) ** 2 + z * z;
    // Bordes evertidos levemente al aproximar; fruncido si hay exceso de tensión.
    y += 0.05 * Math.min(tension, 1) * Math.exp(-r2 / 0.25) + 0.22 * excess * Math.exp(-r2 / 0.6);
  }
  if (s.pointerDown && s.phase !== 'finished') {
    const r2 = (x - s.pointer.x) ** 2 + (z - s.pointer.z) ** 2;
    y -= 0.12 * Math.exp(-r2 / 0.18);
  }
  return y;
}

// ---------- Reductor de acciones ----------

export type SutureAction =
  | { type: 'selectTool'; tool: Tool; t: number }
  | { type: 'pointerDown'; p: Vec2; t: number }
  | { type: 'pointerMove'; p: Vec2; t: number }
  | { type: 'pointerUp'; p: Vec2; t: number }
  | { type: 'reset' };

function log(s: SutureState, t: number, kind: SimEvent['kind'], message: string): SutureState {
  return { ...s, events: [...s.events, { t, kind, message }].slice(-200) };
}

function patchStitch(s: SutureState, patch: Partial<StitchRecord>): StitchRecord[] {
  return s.stitches.map((st, i) => (i === s.stitchIndex ? { ...st, ...patch } : st));
}

function advance(s: SutureState, t: number): SutureState {
  const idx = STEP_ORDER.indexOf(s.step);
  if (idx < STEP_ORDER.length - 1) return { ...s, step: STEP_ORDER[idx + 1] as StepKind, phase: 'idle' };
  const nextIndex = s.stitchIndex + 1;
  if (nextIndex >= s.stitches.length) {
    return log({ ...s, phase: 'finished', endTime: t, pointerDown: false }, t, 'success', 'Ejercicio completado.');
  }
  return { ...s, stitchIndex: nextIndex, step: 'stabilize', phase: 'idle' };
}

function unwanted(s: SutureState, t: number, message: string): SutureState {
  return log({ ...s, unwantedContacts: s.unwantedContacts + 1 }, t, 'error', message);
}

export function sutureReducer(s: SutureState, a: SutureAction): SutureState {
  if (a.type === 'reset') return createSutureState(s.config);
  if (s.phase === 'finished') return a.type === 'selectTool' ? { ...s, tool: a.tool } : s;
  const c = s.config;

  switch (a.type) {
    case 'selectTool': {
      if (s.phase === 'needleIn' || s.phase === 'tying') return s; // no se cambia de instrumento a mitad de una maniobra
      return { ...s, tool: a.tool };
    }

    case 'pointerDown': {
      let n: SutureState = { ...s, pointer: a.p, pointerDown: true, startTime: s.startTime ?? a.t };
      const st = currentStitch(n);
      if (!st) return n;
      const onPad = insideRect(a.p, c.padHalfWidth, c.padHalfDepth);
      if (!onPad) return n;

      const needed = requiredTool(n);
      if (n.tool !== needed) {
        n = { ...n, wrongToolUses: n.wrongToolUses + 1 };
        return log(n, a.t, 'error', `Instrumento incorrecto: este paso requiere ${TOOL_LABEL[needed].toLowerCase()}.`);
      }

      switch (n.step) {
        case 'stabilize': {
          if (dist2(a.p, stabilizeTarget(c, st.x)) <= c.tolerance * 1.4) {
            return advance(log(n, a.t, 'success', `Borde presentado (punto ${n.stitchIndex + 1}).`), a.t);
          }
          return unwanted(n, a.t, 'Contacto de la pinza fuera de la zona del borde.');
        }
        case 'pass': {
          n = { ...n, attempts: n.attempts + 1, stitches: patchStitch(n, { passAttempts: st.passAttempts + 1 }) };
          if (dist2(a.p, entryTarget(c, st.x)) <= c.tolerance) {
            return log({ ...n, phase: 'needleIn', needleEntry: a.p }, a.t, 'info', 'Aguja introducida: arrastra hasta el punto de salida.');
          }
          return unwanted(n, a.t, 'Punción fuera del punto de entrada objetivo.');
        }
        case 'tie': {
          if (dist2(a.p, knotPoint(c, st.x)) <= c.tolerance * 1.6) {
            return { ...n, phase: 'tying', tieStart: a.p, liveTension: 0 };
          }
          return unwanted(n, a.t, 'Toma del hilo fuera del punto de anudado.');
        }
        case 'cut': {
          const pr = projectOnSegment(a.p, knotPoint(c, st.x), tailEnd(c, st.x));
          if (pr.distance <= 0.35) {
            const tail = pr.t * c.tailMaxLength;
            const [lo, hi] = c.tailRange;
            n = { ...n, stitches: patchStitch(n, { tail }) };
            if (tail < lo) n = log(n, a.t, 'error', `Cabo demasiado corto (${tail.toFixed(2)} cm): riesgo de que el nudo se suelte en la simulación.`);
            else if (tail > hi) n = log(n, a.t, 'error', `Cabo demasiado largo (${tail.toFixed(2)} cm).`);
            else n = log(n, a.t, 'success', `Corte correcto (${tail.toFixed(2)} cm).`);
            return advance(n, a.t);
          }
          return unwanted(n, a.t, 'Corte fuera del hilo.');
        }
      }
      return n;
    }

    case 'pointerMove': {
      let n: SutureState = { ...s, pointer: a.p };
      if (n.phase === 'needleIn' && n.needleEntry) {
        const chord = dist2(a.p, n.needleEntry);
        if (chord > 2 * c.needleRadius * 0.98) {
          n = { ...n, phase: 'idle', needleEntry: null, pointerDown: false };
          return unwanted(n, a.t, 'El trayecto excede el arco de la aguja: desgarro simulado del material.');
        }
      }
      if (n.phase === 'tying' && n.tieStart) {
        n = { ...n, liveTension: clamp(dist2(a.p, n.tieStart) / c.tieScale, 0, 2) };
      }
      return n;
    }

    case 'pointerUp': {
      let n: SutureState = { ...s, pointer: a.p, pointerDown: false };
      const st = currentStitch(n);
      if (!st) return n;

      if (n.phase === 'needleIn' && n.needleEntry) {
        const entry = n.needleEntry;
        const exitT = exitTarget(c, st.x);
        const crosses = crossesLineZ(entry, a.p, 0, c.incisionHalfLength);
        if (!crosses) {
          n = { ...n, phase: 'idle', needleEntry: null };
          return log(n, a.t, 'error', 'El trayecto no atraviesa la herida: no hay aproximación de bordes.');
        }
        if (dist2(a.p, exitT) > c.tolerance) {
          n = { ...n, phase: 'idle', needleEntry: null };
          return log(n, a.t, 'error', `Salida fuera del objetivo (${dist2(a.p, exitT).toFixed(2)} cm). Retira y repite.`);
        }
        const chordVec = sub2(a.p, entry);
        const obliquityDeg = (Math.atan2(Math.abs(chordVec.x), Math.abs(chordVec.z)) * 180) / Math.PI;
        const deviation = (dist2(entry, entryTarget(c, st.x)) + dist2(a.p, exitT)) / 2;
        n = { ...n, needleEntry: null, stitches: patchStitch(n, { entry, exit: a.p, deviation, obliquityDeg }) };
        if (obliquityDeg > c.maxObliquityDeg) {
          n = log(n, a.t, 'error', `Trayecto oblicuo (${obliquityDeg.toFixed(0)}°): los bordes quedarán desalineados.`);
        } else {
          n = log(n, a.t, 'success', `Pase correcto. Desviación media ${deviation.toFixed(2)} cm.`);
        }
        return advance(n, a.t);
      }

      if (n.phase === 'tying') {
        const tension = n.liveTension;
        const [lo, hi] = c.tensionRange;
        n = { ...n, tieStart: null };
        if (tension < 0.3) {
          return log({ ...n, phase: 'idle', liveTension: 0 }, a.t, 'error', 'Nudo no asentado: arrastra más para tensar el hilo.');
        }
        n = { ...n, stitches: patchStitch(n, { tension }), liveTension: 0 };
        if (tension < lo) n = log(n, a.t, 'error', `Tensión insuficiente (${tension.toFixed(2)}): los bordes quedan separados.`);
        else if (tension > hi) n = log(n, a.t, 'error', `Tensión excesiva (${tension.toFixed(2)}): fruncido y estrangulamiento simulado.`);
        else n = log(n, a.t, 'success', `Nudo asentado con tensión adecuada (${tension.toFixed(2)}).`);
        return advance(n, a.t);
      }
      return n;
    }
  }
}

// ---------- Métricas ----------

export interface SutureMetrics {
  durationMs: number;
  meanDeviationCm: number;
  attempts: number;
  unwantedContacts: number;
  wrongToolUses: number;
  precision: number;
  stepsCompleted: number;
  stepsTotal: number;
  tensionInRange: number;
  tailsInRange: number;
  score: number;
  errors: string[];
}

export function computeSutureMetrics(s: SutureState, now: number): SutureMetrics {
  const c = s.config;
  const passed = s.stitches.filter((st) => st.deviation !== undefined);
  const meanDeviationCm = passed.length ? passed.reduce((a, st) => a + (st.deviation ?? 0), 0) / passed.length : 0;
  const precision = passed.length
    ? (passed.reduce((a, st) => {
        const spatial = clamp(1 - (st.deviation ?? 0) / c.tolerance, 0, 1);
        const angular = clamp(1 - (st.obliquityDeg ?? 0) / 45, 0, 1);
        return a + 0.75 * spatial + 0.25 * angular;
      }, 0) /
        passed.length) *
      100
    : 0;
  const tensionInRange = s.stitches.filter((st) => st.tension !== undefined && st.tension >= c.tensionRange[0] && st.tension <= c.tensionRange[1]).length;
  const tailsInRange = s.stitches.filter((st) => st.tail !== undefined && st.tail >= c.tailRange[0] && st.tail <= c.tailRange[1]).length;
  const total = stepsTotal(s);
  const done = stepsCompleted(s);
  const n = s.stitches.length;
  const extraAttempts = Math.max(0, s.attempts - passed.length);
  const raw =
    40 * (done / total) +
    30 * (precision / 100) * (passed.length / n) +
    15 * (tensionInRange / n) +
    15 * (tailsInRange / n) -
    3 * s.unwantedContacts -
    2 * extraAttempts -
    1 * s.wrongToolUses;
  const end = s.endTime ?? now;
  return {
    durationMs: s.startTime === null ? 0 : Math.max(0, end - s.startTime),
    meanDeviationCm,
    attempts: s.attempts,
    unwantedContacts: s.unwantedContacts,
    wrongToolUses: s.wrongToolUses,
    precision: Math.round(precision * 10) / 10,
    stepsCompleted: done,
    stepsTotal: total,
    tensionInRange,
    tailsInRange,
    score: Math.round(clamp(raw, 0, 100)),
    errors: s.events.filter((e) => e.kind === 'error').map((e) => e.message),
  };
}

/**
 * Trayecto de la aguja curva entre la entrada y un punto (x,z) actual, como arco
 * bajo la superficie. Devuelve puntos 3D [x, y, z] (y negativo = dentro del material).
 */
export function needleArc(entry: Vec2, current: Vec2, radius: number, segments = 16): [number, number, number][] {
  const chord = dist2(entry, current);
  const half = Math.min(chord / 2, radius * 0.999);
  // Profundidad del arco (sagita) para un círculo de radio r y semicuerda "half".
  const sagitta = radius - Math.sqrt(Math.max(0, radius * radius - half * half));
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = entry.x + (current.x - entry.x) * t;
    const z = entry.z + (current.z - entry.z) * t;
    const u = 2 * t - 1; // -1..1
    const y = -sagitta * (1 - u * u);
    pts.push([x, y, z]);
  }
  return pts;
}
