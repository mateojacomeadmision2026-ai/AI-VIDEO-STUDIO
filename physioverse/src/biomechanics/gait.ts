/**
 * Laboratorio de marcha.
 *
 * FUENTE Y NATURALEZA DE LOS DATOS
 * Las curvas son CURVAS DIDÁCTICAS: se construyeron interpolando (spline cúbica monótona) valores
 * angulares aproximados que Perry y Burnfield (2010) describen para cada fase en adultos sin
 * patología que caminan a velocidad libre. No son un conjunto de datos experimental, no tienen
 * media ni desviación estándar y no deben usarse como norma clínica.
 * Unidades: grados; eje X: % del ciclo de marcha (contacto inicial a contacto inicial del mismo pie).
 * Convención: cadera + flexión / − extensión; rodilla + flexión; tobillo + flexión dorsal / − plantar.
 */

export interface GaitPhase {
  id: string;
  name: string;
  start: number;
  end: number;
  period: 'apoyo' | 'oscilacion';
  description: string;
  keyEvents: string;
}

export const GAIT_PHASES: GaitPhase[] = [
  { id: 'ci', name: 'Contacto inicial', start: 0, end: 2, period: 'apoyo', description: 'El talón contacta con el suelo. La cadera está flexionada, la rodilla casi extendida y el tobillo en posición neutra.', keyEvents: 'Inicio del doble apoyo; el talón actúa como primer "rodillo".' },
  { id: 'rc', name: 'Respuesta a la carga', start: 2, end: 12, period: 'apoyo', description: 'El peso se transfiere al miembro. La rodilla se flexiona para amortiguar y el tobillo baja a flexión plantar de forma controlada.', keyEvents: 'Actividad excéntrica de cuádriceps y flexores dorsales; termina cuando el pie contrario despega.' },
  { id: 'am', name: 'Apoyo medio', start: 12, end: 31, period: 'apoyo', description: 'Apoyo monopodal: la tibia avanza sobre el pie fijo (segundo rodillo) y la rodilla se extiende.', keyEvents: 'El sóleo y el gastrocnemio controlan el avance de la tibia; los abductores de cadera estabilizan la pelvis.' },
  { id: 'at', name: 'Apoyo terminal', start: 31, end: 50, period: 'apoyo', description: 'El talón se eleva y el cuerpo rueda sobre el antepié (tercer rodillo). La cadera alcanza su extensión máxima.', keyEvents: 'Termina con el contacto inicial del pie contrario.' },
  { id: 'po', name: 'Preoscilación', start: 50, end: 62, period: 'apoyo', description: 'Segundo doble apoyo. El peso se transfiere al otro miembro; la rodilla se flexiona y el tobillo alcanza su máxima flexión plantar.', keyEvents: 'Despegue de los dedos al final (≈60–62 % del ciclo).' },
  { id: 'oi', name: 'Oscilación inicial', start: 62, end: 75, period: 'oscilacion', description: 'El pie se eleva del suelo; la flexión de cadera y la de rodilla (máxima, ≈60°) permiten que el pie no roce el suelo.', keyEvents: 'Flexión activa de cadera.' },
  { id: 'om', name: 'Oscilación media', start: 75, end: 87, period: 'oscilacion', description: 'El miembro avanza por delante del cuerpo; la rodilla empieza a extenderse y el tobillo vuelve a neutro gracias a los flexores dorsales.', keyEvents: 'La tibia queda vertical al final de la fase.' },
  { id: 'ot', name: 'Oscilación terminal', start: 87, end: 100, period: 'oscilacion', description: 'La rodilla se extiende para preparar el contacto; los isquiotibiales frenan el avance de la pierna.', keyEvents: 'Actividad excéntrica de isquiotibiales.' },
];

type Curve = [number, number][];

/** Valores aproximados (Perry y Burnfield, 2010) usados como nodos de interpolación. */
export const REFERENCE_NODES: Record<'hip' | 'knee' | 'ankle', Curve> = {
  hip: [[0, 30], [12, 27], [31, 5], [50, -10], [62, 0], [75, 22], [87, 33], [100, 30]],
  knee: [[0, 5], [12, 18], [31, 5], [42, 3], [50, 8], [62, 40], [72, 60], [87, 25], [97, 4], [100, 5]],
  ankle: [[0, 0], [7, -7], [12, -4], [31, 8], [45, 10], [50, 4], [62, -18], [70, -10], [78, 0], [100, 0]],
};

/** Interpolación cúbica monótona (Fritsch–Carlson), sin rebasamientos entre nodos. */
export function monotone(nodes: Curve): (x: number) => number {
  const n = nodes.length;
  const xs = nodes.map((p) => p[0]);
  const ys = nodes.map((p) => p[1]);
  const d: number[] = [];
  const m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1]! - ys[i]!) / (xs[i + 1]! - xs[i]!));
  m[0] = d[0]!;
  m[n - 1] = d[n - 2]!;
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1]! * d[i]! <= 0 ? 0 : (d[i - 1]! + d[i]!) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i]! / d[i]!;
    const b = m[i + 1]! / d[i]!;
    const s = a * a + b * b;
    if (s > 9) { const tau = 3 / Math.sqrt(s); m[i] = tau * a * d[i]!; m[i + 1] = tau * b * d[i]!; }
  }
  return (x: number) => {
    const xx = ((x % 100) + 100) % 100;
    let i = 0;
    while (i < n - 2 && xx > xs[i + 1]!) i++;
    const h = xs[i + 1]! - xs[i]!;
    const t = (xx - xs[i]!) / h;
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i]! + (t3 - 2 * t2 + t) * h * m[i]! + (-2 * t3 + 3 * t2) * ys[i + 1]! + (t3 - t2) * h * m[i + 1]!;
  };
}

export type GaitPattern = 'referencia' | 'rodilla-rigida' | 'estepaje' | 'trendelenburg' | 'flexo-rodilla';

export const PATTERNS: { id: GaitPattern; name: string; description: string; affected: string[] }[] = [
  { id: 'referencia', name: 'Referencia didáctica', description: 'Curvas construidas a partir de valores aproximados de marcha sin patología (Perry y Burnfield, 2010).', affected: [] },
  { id: 'rodilla-rigida', name: 'Rodilla con flexión reducida en oscilación', description: 'Simulación educativa: la flexión máxima de rodilla en oscilación se reduce (aprox. a la mitad). Puede observarse, por ejemplo, con espasticidad del recto femoral o tras algunas cirugías; requiere circunducción o elevación de la pelvis para despejar el pie.', affected: ['recto_femoral', 'vasto_lateral'] },
  { id: 'estepaje', name: 'Estepaje (pie caído)', description: 'Simulación educativa: el tobillo permanece en flexión plantar durante la oscilación y la cadera y la rodilla se flexionan más para que el pie no roce el suelo. Se asocia a debilidad de los flexores dorsales.', affected: ['tibial_anterior', 'extensor_largo_dedos'] },
  { id: 'trendelenburg', name: 'Descenso pélvico (Trendelenburg)', description: 'Simulación educativa: durante el apoyo monopodal izquierdo la pelvis desciende hacia el lado contrario. Se asocia a debilidad o inhibición de los abductores de cadera.', affected: ['gluteo_medio', 'gluteo_menor'] },
  { id: 'flexo-rodilla', name: 'Flexión de rodilla mantenida en apoyo', description: 'Simulación educativa: la rodilla no llega a extenderse en el apoyo (marcha "agachada"), lo que aumenta la demanda del cuádriceps.', affected: ['vasto_lateral', 'vasto_medial', 'soleo'] },
];

const base = { hip: monotone(REFERENCE_NODES.hip), knee: monotone(REFERENCE_NODES.knee), ankle: monotone(REFERENCE_NODES.ankle) };

function bump(x: number, center: number, width: number) {
  const d = (x - center) / width;
  return Math.exp(-d * d);
}

/** Ángulos sagitales (grados) del miembro izquierdo en el % de ciclo x, para un patrón. */
export function gaitAngles(x: number, pattern: GaitPattern): { hip: number; knee: number; ankle: number; obliq: number } {
  let hip = base.hip(x);
  let knee = base.knee(x);
  let ankle = base.ankle(x);
  let obliq = 0;
  switch (pattern) {
    case 'rodilla-rigida':
      knee = knee - 30 * bump(x, 72, 9);
      break;
    case 'estepaje':
      ankle = x > 60 || x < 3 ? Math.min(ankle, -15 + 5 * bump(x, 98, 4)) : ankle;
      hip = hip + 12 * bump(x, 80, 10);
      knee = knee + 18 * bump(x, 76, 9);
      break;
    case 'trendelenburg':
      obliq = -8 * bump(x, 25, 12);
      break;
    case 'flexo-rodilla':
      knee = knee + 22 * (1 - bump(x, 72, 12)) * (x < 62 ? 1 : 0.6);
      ankle = ankle + 8 * (x < 55 ? 1 : 0);
      hip = hip + 8;
      break;
  }
  return { hip, knee, ankle, obliq };
}

/** Pose del rig (ambos miembros desfasados 50 %) y balanceo de brazos ilustrativo. */
export function gaitPoseAngles(x: number, pattern: GaitPattern): Record<string, number> {
  const l = gaitAngles(x, pattern);
  const r = gaitAngles(x + 50, pattern === 'trendelenburg' ? 'referencia' : pattern);
  const arm = (h: number) => -0.6 * (h - 10);
  return {
    'hip_l.flex': l.hip, 'knee_l.flex': l.knee, 'ankle_l.df': l.ankle,
    'hip_r.flex': r.hip, 'knee_r.flex': r.knee, 'ankle_r.df': r.ankle,
    'pelvis.obliq': l.obliq, 'pelvis.rot': 4 * Math.sin(((x - 10) / 100) * Math.PI * 2),
    'shoulder_l.flex': arm(r.hip), 'shoulder_r.flex': arm(l.hip),
    'elbow_l.flex': 18, 'elbow_r.flex': 18, 'shoulder_l.abd': 6, 'shoulder_r.abd': 6,
    'toes_l.ext': x > 40 && x < 62 ? 25 * Math.sin(((x - 40) / 22) * Math.PI) : 0,
    'toes_r.ext': (x + 50) % 100 > 40 && (x + 50) % 100 < 62 ? 25 * Math.sin((((x + 50) % 100 - 40) / 22) * Math.PI) : 0,
  };
}

export function phaseAt(x: number): GaitPhase {
  const xx = ((x % 100) + 100) % 100;
  return GAIT_PHASES.find((p) => xx >= p.start && xx < p.end) ?? GAIT_PHASES[GAIT_PHASES.length - 1]!;
}

/** Serie muestreada para gráficas (101 puntos, 0–100 %). */
export function gaitSeries(joint: 'hip' | 'knee' | 'ankle', pattern: GaitPattern): { x: number; y: number }[] {
  return Array.from({ length: 101 }, (_, i) => ({ x: i, y: gaitAngles(i, pattern)[joint] }));
}

/** Velocidad angular (°/s) por diferencias centrales para una cadencia dada (pasos/min). */
export function angularVelocity(joint: 'hip' | 'knee' | 'ankle', pattern: GaitPattern, cadence = 110): { x: number; y: number }[] {
  const cycleSec = 120 / cadence; // 2 pasos por ciclo
  const s = gaitSeries(joint, pattern);
  return s.map((p, i) => {
    const a = s[(i + 100) % 101]!.y;
    const b = s[(i + 1) % 101]!.y;
    return { x: p.x, y: (b - a) / ((2 / 100) * cycleSec) };
  });
}
