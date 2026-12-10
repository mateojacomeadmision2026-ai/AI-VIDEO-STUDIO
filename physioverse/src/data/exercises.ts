import type { V3 } from '@/simulation-engine/rig';
import type { Region } from '@/types/content';

/**
 * Biblioteca de ejercicio terapéutico.
 * - Las dosificaciones son EJEMPLOS EDUCATIVOS habituales en la literatura general (p. ej., ACSM),
 *   no prescripciones: la dosis real la define un profesional tras valorar a la persona.
 * - Las animaciones son demostraciones del modelo (rig simplificado), no capturas de movimiento.
 */

export type ExerciseType =
  | 'movilidad' | 'fortalecimiento' | 'isometrico' | 'isotonico' | 'control-motor' | 'propiocepcion' | 'equilibrio'
  | 'coordinacion' | 'flexibilidad' | 'estabilidad' | 'funcional' | 'marcha' | 'respiratorio' | 'aerobico' | 'postural' | 'mano' | 'cadena-cinetica';

export const TYPE_LABEL: Record<ExerciseType, string> = {
  movilidad: 'Movilidad', fortalecimiento: 'Fortalecimiento', isometrico: 'Isométrico', isotonico: 'Isotónico', 'control-motor': 'Control motor',
  propiocepcion: 'Propiocepción', equilibrio: 'Equilibrio', coordinacion: 'Coordinación', flexibilidad: 'Flexibilidad', estabilidad: 'Estabilidad',
  funcional: 'Entrenamiento funcional', marcha: 'Marcha', respiratorio: 'Respiratorio', aerobico: 'Resistencia aeróbica', postural: 'Reeducación postural',
  mano: 'Mano', 'cadena-cinetica': 'Cadenas cinéticas',
};

export type Position = 'bipedestacion' | 'sedestacion' | 'supino' | 'prono' | 'decubito-lateral' | 'cuadrupedia' | 'rodillas';
export const POSITION_LABEL: Record<Position, string> = {
  bipedestacion: 'De pie', sedestacion: 'Sentado', supino: 'Boca arriba (supino)', prono: 'Boca abajo (prono)', 'decubito-lateral': 'De lado', cuadrupedia: 'Cuadrupedia', rodillas: 'De rodillas',
};

export interface Keyframe {
  t: number;
  a: Record<string, number>;
}

/** Bloqueo de apoyo: qué pie(s) permanecen en el suelo (o sobre un escalón de altura h). */
export type GroundLock = 'both' | 'l' | 'r' | 'auto-y' | 'none' | { foot: 'l' | 'r'; h: number };

export interface ExerciseAnimation {
  durationSec: number;
  base: { angles?: Record<string, number>; root?: V3; bodyRot?: V3 };
  frames: Keyframe[];
  ground?: GroundLock;
  /** Punto cuya trayectoria se dibuja (segmento + punto de reposo). */
  track?: { seg: string; p: V3; label: string };
  camera: { target: [number, number, number]; distance: number; view: 'anterior' | 'posterior' | 'lateral' | 'superior' | 'lateral-der' };
}

export interface Exercise {
  id: string;
  name: string;
  regions: Region[];
  goals: string[];
  types: ExerciseType[];
  specialties: string[];
  level: 1 | 2 | 3;
  equipment: string[];
  position: Position;
  summary: string;
  steps: string[];
  cues: string[];
  errors: string[];
  progressions: string[];
  regressions: string[];
  precautions: string[];
  /** Situaciones en las que conviene una valoración profesional antes de realizarlo. */
  consult: string[];
  primary: string[];
  secondary: string[];
  joints: string[];
  structures?: string[];
  dosageExample: string;
  refs: string[];
  animation: ExerciseAnimation;
}

const SUPINE = { root: [0, -0.85, 0.11] as V3, bodyRot: [-90, 0, 0] as V3 };
export const PRONE = { root: [0, -0.85, -0.12] as V3, bodyRot: [90, 0, 0] as V3 };
const SIDE = { root: [0.19, -0.85, 0] as V3, bodyRot: [0, 0, 90] as V3 };
const QUAD = { root: [0, -0.8, -0.47] as V3, bodyRot: [78, 0, 0] as V3, angles: { 'hip_l.flex': 78, 'hip_r.flex': 78, 'knee_l.flex': 92, 'knee_r.flex': 92, 'shoulder_l.flex': 100, 'shoulder_r.flex': 100, 'ankle_l.df': -40, 'ankle_r.df': -40, 'wrist_l.flex': -70, 'wrist_r.flex': -70, 'neck.flex': -15 } };
const SIT = { root: [0, -0.44, 0.0] as V3, angles: { 'hip_l.flex': 90, 'hip_r.flex': 90, 'knee_l.flex': 90, 'knee_r.flex': 90, 'shoulder_l.abd': 8, 'shoulder_r.abd': 8 } };
const STAND_ARMS = { 'shoulder_l.abd': 6, 'shoulder_r.abd': 6 };

const CAM_FULL = { target: [0, 0.9, 0] as [number, number, number], distance: 3.0, view: 'lateral' as const };
const CAM_FLOOR = { target: [0, 0.2, 0] as [number, number, number], distance: 2.6, view: 'lateral' as const };

/** Atajo: ejercicio que alterna entre dos posturas (ida y vuelta). */
function swing(a0: Record<string, number>, a1: Record<string, number>, hold = 0.12): Keyframe[] {
  return [
    { t: 0, a: a0 },
    { t: 0.5 - hold / 2, a: a1 },
    { t: 0.5 + hold / 2, a: a1 },
    { t: 1, a: a0 },
  ];
}

const G = {
  acsm: ['garber-acsm-2011', 'acsm-guidelines'],
};

export const EXERCISES: Exercise[] = [
  // ─────────────────────────── Miembro inferior ───────────────────────────
  {
    id: 'sentadilla', name: 'Sentadilla', regions: ['muslo-rodilla', 'pelvis-cadera'], goals: ['Fuerza de cuádriceps y glúteos', 'Función para sentarse y levantarse'], types: ['fortalecimiento', 'funcional', 'cadena-cinetica'],
    specialties: ['musculoesqueletica', 'deportiva', 'geriatrica', 'traumatologica'], level: 2, equipment: ['Ninguno', 'Silla (opcional)'], position: 'bipedestacion',
    summary: 'Ejercicio en cadena cinética cerrada que flexiona cadera, rodilla y tobillo de forma coordinada.',
    steps: ['Pies a la anchura de las caderas, peso repartido en todo el pie.', 'Lleva la cadera hacia atrás y abajo, como para sentarte.', 'Desciende hasta donde mantengas el control y sin dolor que aumente.', 'Empuja el suelo para volver a la posición inicial.'],
    cues: ['Rodillas en la dirección de los pies', 'Tronco inclinado de forma natural, sin bloquear la respiración'],
    errors: ['Rodillas que se van hacia dentro de forma marcada', 'Despegar los talones', 'Descender más rápido de lo que se controla'],
    progressions: ['Añadir carga externa', 'Sentadilla a una pierna asistida', 'Aumentar el rango de forma progresiva'], regressions: ['Sentarse y levantarse de una silla alta', 'Sentadilla parcial con apoyo de manos'],
    precautions: ['Ajustar el rango si aumenta el dolor de rodilla durante o después del ejercicio'], consult: ['Cirugía reciente de rodilla o cadera con restricciones', 'Dolor intenso o inflamación aguda'],
    primary: ['vasto_lateral', 'vasto_medial', 'vasto_intermedio', 'recto_femoral', 'gluteo_mayor'], secondary: ['aductor_mayor', 'soleo', 'erector_espinal', 'biceps_femoral'], joints: ['cadera', 'rodilla', 'tobillo'], structures: ['lca', 'rotula'],
    dosageExample: 'Ejemplo educativo para adultos sanos: 2–3 series de 8–12 repeticiones (ACSM). La dosis en rehabilitación la define un profesional.', refs: [...G.acsm, 'logerstedt-knee-2017'],
    animation: { durationSec: 3.2, base: { angles: { ...STAND_ARMS } }, frames: swing({}, { 'hip_l.flex': 80, 'hip_r.flex': 80, 'knee_l.flex': 95, 'knee_r.flex': 95, 'ankle_l.df': 22, 'ankle_r.df': 22, 'lumbar.flex': 18, 'shoulder_l.flex': 80, 'shoulder_r.flex': 80 }, 0.08), track: { seg: 'pelvis', p: [0, 0.96, 0], label: 'Pelvis' }, camera: CAM_FULL },
  },
  {
    id: 'sentarse-levantarse', name: 'Sentarse y levantarse de una silla', regions: ['muslo-rodilla', 'pelvis-cadera'], goals: ['Independencia en transferencias', 'Fuerza funcional de miembros inferiores'], types: ['funcional', 'fortalecimiento'],
    specialties: ['geriatrica', 'neurologica', 'cardiovascular', 'oncologica'], level: 1, equipment: ['Silla estable sin ruedas'], position: 'sedestacion',
    summary: 'Tarea funcional esencial que combina fuerza, equilibrio y control del tronco.',
    steps: ['Siéntate en el borde de la silla con los pies apoyados ligeramente atrás.', 'Inclina el tronco hacia delante ("nariz sobre los dedos").', 'Empuja con las piernas hasta ponerte de pie.', 'Desciende de forma controlada hasta sentarte.'],
    cues: ['Peso sobre ambos pies', 'Bajada lenta y controlada'], errors: ['Dejarse caer al sentarse', 'Usar impulso excesivo del tronco'],
    progressions: ['Silla más baja', 'Sin apoyo de manos', 'Con chaleco lastrado'], regressions: ['Usar los reposabrazos', 'Silla más alta'],
    precautions: ['Tener un apoyo estable cerca si hay riesgo de caída'], consult: ['Mareo al levantarse (posible hipotensión ortostática)', 'Caídas recientes'],
    primary: ['vasto_lateral', 'vasto_medial', 'gluteo_mayor'], secondary: ['recto_femoral', 'soleo', 'erector_espinal'], joints: ['cadera', 'rodilla', 'tobillo'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 5–10 repeticiones a ritmo controlado.', refs: ['sherrington-falls-2019', 'montero-falls-2022'],
    animation: { durationSec: 4, base: { ...SIT, angles: { ...SIT.angles } }, frames: [
      { t: 0, a: {} },
      { t: 0.2, a: { 'lumbar.flex': 25, 'thorax.flex': 10, 'hip_l.flex': 110, 'hip_r.flex': 110 } },
      { t: 0.5, a: { 'hip_l.flex': 0, 'hip_r.flex': 0, 'knee_l.flex': 0, 'knee_r.flex': 0, 'lumbar.flex': 0, 'thorax.flex': 0 } },
      { t: 0.62, a: { 'hip_l.flex': 0, 'hip_r.flex': 0, 'knee_l.flex': 0, 'knee_r.flex': 0 } },
      { t: 0.85, a: { 'lumbar.flex': 25, 'hip_l.flex': 105, 'hip_r.flex': 105, 'knee_l.flex': 90, 'knee_r.flex': 90 } },
      { t: 1, a: {} },
    ], track: { seg: 'pelvis', p: [0, 0.96, 0], label: 'Pelvis' }, camera: CAM_FULL },
  },
  {
    id: 'puente-gluteo', name: 'Puente de glúteos', regions: ['pelvis-cadera', 'columna'], goals: ['Fuerza de extensores de cadera', 'Control lumbopélvico'], types: ['fortalecimiento', 'control-motor', 'estabilidad'],
    specialties: ['musculoesqueletica', 'columna', 'obstetrica', 'deportiva'], level: 1, equipment: ['Colchoneta'], position: 'supino',
    summary: 'Extensión de cadera en decúbito supino con rodillas flexionadas.',
    steps: ['Túmbate boca arriba con rodillas flexionadas y pies apoyados.', 'Eleva la pelvis empujando con los talones hasta alinear hombros, cadera y rodillas.', 'Mantén 1–2 segundos y desciende vértebra a vértebra.'],
    cues: ['Empuja con los talones', 'Evita arquear en exceso la zona lumbar'], errors: ['Hiperextender la columna lumbar', 'Separar las rodillas en exceso'],
    progressions: ['Puente a una pierna', 'Con banda elástica en las rodillas', 'Pies elevados'], regressions: ['Menor altura', 'Mantener isométrico con menos rango'],
    precautions: ['En el embarazo avanzado, evitar periodos prolongados boca arriba si producen mareo'], consult: ['Dolor lumbar con irradiación a la pierna que empeora con el ejercicio'],
    primary: ['gluteo_mayor', 'biceps_femoral', 'semitendinoso'], secondary: ['erector_espinal', 'multifido', 'aductor_mayor'], joints: ['cadera', 'columna-lumbar'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 10–15 repeticiones.', refs: [...G.acsm, 'george-lbp-2021'],
    animation: { durationSec: 3, base: { ...SUPINE, angles: { 'hip_l.flex': 50, 'hip_r.flex': 50, 'knee_l.flex': 95, 'knee_r.flex': 95, 'ankle_l.df': 5, 'ankle_r.df': 5, 'shoulder_l.abd': 15, 'shoulder_r.abd': 15 } }, frames: [
      { t: 0, a: {} }, { t: 0.4, a: { 'hip_l.flex': 0, 'hip_r.flex': 0, 'knee_l.flex': 80, 'knee_r.flex': 80, 'thorax.flex': 25, 'neck.flex': 25 } }, { t: 0.6, a: { 'hip_l.flex': 0, 'hip_r.flex': 0, 'knee_l.flex': 80, 'knee_r.flex': 80, 'thorax.flex': 25, 'neck.flex': 25 } }, { t: 1, a: {} },
    ], track: { seg: 'pelvis', p: [0, 0.96, 0], label: 'Pelvis' }, camera: CAM_FLOOR },
  },
  {
    id: 'extension-rodilla-sentado', name: 'Extensión de rodilla sentado', regions: ['muslo-rodilla'], goals: ['Fuerza de cuádriceps', 'Rango de extensión de rodilla'], types: ['fortalecimiento', 'isotonico'],
    specialties: ['musculoesqueletica', 'traumatologica', 'geriatrica'], level: 1, equipment: ['Silla', 'Tobillera lastrada (opcional)'], position: 'sedestacion',
    summary: 'Ejercicio en cadena cinética abierta para el cuádriceps.',
    steps: ['Siéntate con la espalda apoyada y los pies en el suelo.', 'Extiende una rodilla hasta que la pierna quede recta.', 'Mantén 1–2 segundos y baja lentamente.'],
    cues: ['Movimiento lento, sin balanceo', 'Muslo apoyado en el asiento'], errors: ['Impulsarse con el tronco', 'Bajar sin control'],
    progressions: ['Añadir carga en el tobillo', 'Excéntricos lentos'], regressions: ['Rango parcial', 'Sin carga'],
    precautions: ['Tras reconstrucción del LCA, el rango y la carga en cadena abierta siguen el protocolo del equipo tratante'], consult: ['Cirugía reciente de rodilla'],
    primary: ['recto_femoral', 'vasto_lateral', 'vasto_medial', 'vasto_intermedio'], secondary: [], joints: ['rodilla'], structures: ['lca', 'ligamento_rotuliano', 'rotula'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 10–12 repeticiones.', refs: [...G.acsm, 'logerstedt-knee-2017'],
    animation: { durationSec: 3, base: { ...SIT }, frames: swing({}, { 'knee_l.flex': 0 }, 0.1), track: { seg: 'foot_l', p: [0.09, 0.07, 0.02], label: 'Tobillo' }, camera: { target: [0.05, 0.45, 0.2], distance: 1.6, view: 'lateral' } },
  },
  {
    id: 'cuadriceps-isometrico', name: 'Contracción isométrica de cuádriceps', regions: ['muslo-rodilla'], goals: ['Activación del cuádriceps', 'Control de la extensión de rodilla'], types: ['isometrico', 'control-motor'],
    specialties: ['traumatologica', 'musculoesqueletica', 'cuidados-criticos'], level: 1, equipment: ['Toalla enrollada'], position: 'supino',
    summary: 'Contracción del cuádriceps sin movimiento articular visible, empujando la parte posterior de la rodilla contra una toalla.',
    steps: ['Túmbate o siéntate con la pierna extendida y una toalla bajo la rodilla.', 'Contrae el muslo empujando la rodilla contra la toalla.', 'Mantén 5 segundos y relaja.'],
    cues: ['Observa cómo la rótula sube ligeramente', 'Respira con normalidad'], errors: ['Contener la respiración', 'Contraer los glúteos en lugar del muslo'],
    progressions: ['Elevación de pierna recta', 'Extensión de rodilla en rango terminal'], regressions: ['Contracciones submáximas más breves'],
    precautions: ['Respiración continua durante la contracción'], consult: ['Posoperatorio inmediato: seguir las indicaciones del equipo tratante'],
    primary: ['vasto_medial', 'vasto_lateral', 'vasto_intermedio', 'recto_femoral'], secondary: [], joints: ['rodilla'],
    dosageExample: 'Ejemplo educativo: 10 contracciones de 5 segundos varias veces al día en fases iniciales, según indicación profesional.', refs: ['logerstedt-knee-2017'],
    animation: { durationSec: 3, base: { ...SUPINE, angles: { 'knee_l.flex': 8, 'knee_r.flex': 0 } }, frames: swing({ 'knee_l.flex': 8 }, { 'knee_l.flex': 0, 'ankle_l.df': 10 }, 0.3), camera: { target: [0.05, 0.12, 0.3], distance: 1.4, view: 'lateral' } },
  },
  {
    id: 'elevacion-pierna-recta', name: 'Elevación de pierna recta', regions: ['pelvis-cadera', 'muslo-rodilla'], goals: ['Fuerza de flexores de cadera y cuádriceps', 'Control de la extensión de rodilla'], types: ['fortalecimiento', 'isotonico'],
    specialties: ['traumatologica', 'musculoesqueletica'], level: 1, equipment: ['Colchoneta'], position: 'supino',
    summary: 'Elevación de la pierna con la rodilla extendida en decúbito supino.',
    steps: ['Túmbate boca arriba con una rodilla flexionada y la otra extendida.', 'Contrae el cuádriceps de la pierna extendida.', 'Eleva la pierna hasta la altura de la rodilla opuesta y baja lentamente.'],
    cues: ['Rodilla completamente extendida durante todo el movimiento'], errors: ['Flexionar la rodilla al elevar', 'Arquear la zona lumbar'],
    progressions: ['Tobillera lastrada'], regressions: ['Contracción isométrica de cuádriceps'],
    precautions: ['Si la rodilla "cae" en flexión al elevar, volver al ejercicio isométrico'], consult: ['Dolor lumbar que se reproduce con el ejercicio'],
    primary: ['iliopsoas', 'recto_femoral'], secondary: ['vasto_medial', 'vasto_lateral', 'sartorio', 'recto_abdominal'], joints: ['cadera', 'rodilla'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 10 repeticiones.', refs: ['logerstedt-knee-2017'],
    animation: { durationSec: 3, base: { ...SUPINE, angles: { 'hip_r.flex': 50, 'knee_r.flex': 95 } }, frames: swing({}, { 'hip_l.flex': 45 }, 0.1), track: { seg: 'foot_l', p: [0.09, 0.07, 0.0], label: 'Tobillo' }, camera: CAM_FLOOR },
  },
  {
    id: 'abduccion-cadera-lateral', name: 'Abducción de cadera en decúbito lateral', regions: ['pelvis-cadera'], goals: ['Fuerza de abductores (glúteo medio)'], types: ['fortalecimiento', 'isotonico'],
    specialties: ['musculoesqueletica', 'geriatrica', 'deportiva'], level: 1, equipment: ['Colchoneta'], position: 'decubito-lateral',
    summary: 'Elevación de la pierna superior en decúbito lateral, con ligera extensión de cadera.',
    steps: ['Túmbate de lado con la pierna inferior flexionada para estabilizar.', 'Eleva la pierna superior manteniéndola alineada con el tronco o ligeramente por detrás.', 'Baja lentamente.'],
    cues: ['Punta del pie hacia delante, no hacia el techo', 'Pelvis estable, sin rodar hacia atrás'], errors: ['Llevar la pierna hacia delante (flexión de cadera)', 'Rotar la pelvis'],
    progressions: ['Banda elástica', 'Tobillera lastrada', 'Plancha lateral'], regressions: ['Menor rango'],
    precautions: ['Puede provocar dolor en tendinopatía glútea si se comprime el trocánter; ajustar posición'], consult: ['Dolor lateral de cadera intenso o nocturno'],
    primary: ['gluteo_medio', 'gluteo_menor'], secondary: ['tensor_fascia_lata', 'cuadrado_lumbar'], joints: ['cadera'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 10–15 repeticiones.', refs: [...G.acsm],
    animation: { durationSec: 3, base: { ...SIDE, angles: { 'hip_r.flex': 30, 'knee_r.flex': 60, 'shoulder_r.flex': 150 } }, frames: swing({}, { 'hip_l.abd': 35, 'hip_l.flex': -5 }, 0.1), track: { seg: 'foot_l', p: [0.09, 0.07, 0.0], label: 'Tobillo' }, camera: { target: [0, 0.25, 0], distance: 2.4, view: 'anterior' } },
  },
  {
    id: 'almeja', name: 'Almeja (clamshell)', regions: ['pelvis-cadera'], goals: ['Fuerza de rotadores laterales y abductores'], types: ['fortalecimiento', 'control-motor'],
    specialties: ['musculoesqueletica', 'deportiva'], level: 1, equipment: ['Colchoneta', 'Banda elástica (opcional)'], position: 'decubito-lateral',
    summary: 'Rotación lateral de cadera en decúbito lateral con caderas y rodillas flexionadas.',
    steps: ['Túmbate de lado con caderas a unos 45° y rodillas flexionadas.', 'Con los pies juntos, separa la rodilla superior.', 'Vuelve lentamente.'],
    cues: ['La pelvis no rueda hacia atrás'], errors: ['Rotar el tronco para ganar rango'], progressions: ['Banda elástica sobre las rodillas'], regressions: ['Menor rango'],
    precautions: [], consult: ['Dolor de cadera que aumenta con el ejercicio'],
    primary: ['gluteo_medio', 'gluteo_mayor'], secondary: ['gluteo_menor'], joints: ['cadera'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 12–15 repeticiones.', refs: [...G.acsm],
    animation: { durationSec: 2.8, base: { ...SIDE, angles: { 'hip_l.flex': 45, 'hip_r.flex': 45, 'knee_l.flex': 80, 'knee_r.flex': 80, 'shoulder_r.flex': 150 } }, frames: swing({}, { 'hip_l.abd': 30, 'hip_l.rot': -30 }, 0.1), track: { seg: 'shank_l', p: [0.09, 0.49, 0.0], label: 'Rodilla' }, camera: { target: [0, 0.25, 0.15], distance: 2.2, view: 'anterior' } },
  },
  {
    id: 'step-up', name: 'Subida al escalón (step-up)', regions: ['muslo-rodilla', 'pelvis-cadera'], goals: ['Fuerza unilateral', 'Subir escaleras'], types: ['funcional', 'fortalecimiento', 'cadena-cinetica'],
    specialties: ['musculoesqueletica', 'deportiva', 'geriatrica', 'traumatologica'], level: 2, equipment: ['Escalón estable'], position: 'bipedestacion',
    summary: 'Subida y bajada controlada de un escalón con una pierna.',
    steps: ['Coloca un pie completo sobre el escalón.', 'Empuja con esa pierna para subir hasta extender la rodilla.', 'Baja lentamente con la otra pierna.'],
    cues: ['Rodilla alineada con el segundo dedo del pie', 'Pelvis nivelada'], errors: ['Impulsarse con la pierna de abajo', 'Rodilla que cae hacia dentro'],
    progressions: ['Escalón más alto', 'Bajada lateral (step-down) controlada', 'Carga externa'], regressions: ['Escalón bajo', 'Apoyo con la mano en una barandilla'],
    precautions: ['Usar barandilla si el equilibrio es limitado'], consult: ['Inestabilidad de rodilla ("fallos")'],
    primary: ['vasto_lateral', 'vasto_medial', 'gluteo_mayor', 'gluteo_medio'], secondary: ['soleo', 'gastrocnemio'], joints: ['cadera', 'rodilla', 'tobillo'], structures: ['lca'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 8–12 repeticiones por pierna.', refs: [...G.acsm, 'willy-pfp-2019'],
    animation: { durationSec: 3.4, base: { angles: { ...STAND_ARMS } }, frames: [
      { t: 0, a: { 'hip_l.flex': 70, 'knee_l.flex': 85, 'ankle_l.df': 15 } },
      { t: 0.45, a: { 'hip_r.flex': -10, 'knee_r.flex': 20, 'ankle_r.df': -20 } },
      { t: 0.6, a: { 'hip_r.flex': -10, 'knee_r.flex': 20, 'ankle_r.df': -20 } },
      { t: 1, a: { 'hip_l.flex': 70, 'knee_l.flex': 85, 'ankle_l.df': 15 } },
    ], track: { seg: 'pelvis', p: [0, 0.96, 0], label: 'Pelvis' }, camera: CAM_FULL },
  },
  {
    id: 'zancada', name: 'Zancada (lunge)', regions: ['muslo-rodilla', 'pelvis-cadera'], goals: ['Fuerza y control en apoyo dividido'], types: ['funcional', 'fortalecimiento', 'equilibrio'],
    specialties: ['deportiva', 'musculoesqueletica'], level: 2, equipment: ['Ninguno'], position: 'bipedestacion',
    summary: 'Paso adelante con descenso controlado de la cadera.',
    steps: ['Da un paso amplio hacia delante.', 'Desciende flexionando ambas rodillas.', 'Empuja con la pierna delantera para volver.'],
    cues: ['Tronco erguido', 'Rodilla delantera alineada con el pie'], errors: ['Rodilla delantera hacia dentro', 'Paso demasiado corto'],
    progressions: ['Carga externa', 'Zancada caminando', 'Zancada lateral'], regressions: ['Zancada estática con apoyo de mano'],
    precautions: [], consult: ['Dolor de rodilla anterior intenso'],
    primary: ['vasto_lateral', 'vasto_medial', 'gluteo_mayor'], secondary: ['aductor_largo', 'iliopsoas', 'gluteo_medio'], joints: ['cadera', 'rodilla', 'tobillo'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 8–10 repeticiones por pierna.', refs: [...G.acsm],
    animation: { durationSec: 3.2, base: { angles: { ...STAND_ARMS, 'hip_l.flex': 30, 'hip_r.flex': -20, 'ankle_r.df': -10 } }, frames: swing({}, { 'hip_l.flex': 80, 'knee_l.flex': 90, 'ankle_l.df': 15, 'hip_r.flex': -15, 'knee_r.flex': 95, 'ankle_r.df': -30 }, 0.08), track: { seg: 'pelvis', p: [0, 0.96, 0], label: 'Pelvis' }, camera: CAM_FULL },
  },
  {
    id: 'elevacion-talones', name: 'Elevación de talones', regions: ['pierna-pie'], goals: ['Fuerza del tríceps sural', 'Tolerancia del tendón de Aquiles a la carga'], types: ['fortalecimiento', 'isotonico'],
    specialties: ['deportiva', 'musculoesqueletica', 'geriatrica', 'cardiovascular'], level: 1, equipment: ['Pared o apoyo', 'Escalón (variante)'], position: 'bipedestacion',
    summary: 'Flexión plantar en bipedestación para fortalecer gastrocnemio y sóleo.',
    steps: ['De pie, con apoyo ligero de las manos.', 'Eleva los talones lo más alto posible.', 'Baja de forma controlada.'],
    cues: ['Peso sobre el primer y segundo dedo', 'Subida y bajada lentas'], errors: ['Rodar hacia el borde externo del pie', 'Rebotar'],
    progressions: ['A una pierna', 'Desde un escalón', 'Con carga', 'Rodilla flexionada (más sóleo)'], regressions: ['Bilateral con más apoyo', 'Sentado con carga sobre las rodillas'],
    precautions: [], consult: ['Dolor súbito en la pantorrilla con sensación de golpe (posible rotura)'],
    primary: ['gastrocnemio', 'soleo'], secondary: ['tibial_posterior', 'fibular_largo'], joints: ['tobillo'], structures: ['tendon_calcaneo'],
    dosageExample: 'Ejemplo educativo: 3 series de 10–15 repeticiones lentas.', refs: ['martin-achilles-2018', ...G.acsm],
    animation: { durationSec: 2.8, base: { angles: { ...STAND_ARMS } }, frames: swing({}, { 'ankle_l.df': -35, 'ankle_r.df': -35, 'toes_l.ext': 40, 'toes_r.ext': 40 }, 0.12), track: { seg: 'foot_l', p: [0.098, 0.04, -0.058], label: 'Talón' }, camera: { target: [0, 0.3, 0], distance: 1.8, view: 'lateral' } },
  },
  {
    id: 'elevacion-talones-excentrica', name: 'Descenso excéntrico de talón en escalón', regions: ['pierna-pie'], goals: ['Carga progresiva del tendón de Aquiles'], types: ['fortalecimiento', 'isotonico'],
    specialties: ['deportiva', 'musculoesqueletica'], level: 2, equipment: ['Escalón'], position: 'bipedestacion',
    summary: 'Descenso lento del talón por debajo del nivel del escalón; se usa en programas de carga para la tendinopatía aquílea de porción media.',
    steps: ['Coloca el antepié en el borde de un escalón.', 'Sube con ambas piernas.', 'Desciende lentamente con la pierna afectada hasta llevar el talón por debajo del escalón.'],
    cues: ['Descenso en unos 3 segundos', 'Rodilla extendida y luego flexionada (dos variantes)'], errors: ['Bajar demasiado rápido'],
    progressions: ['Añadir carga en una mochila'], regressions: ['Elevación de talones bilateral en suelo plano'],
    precautions: ['Cierto dolor tolerable puede ser aceptable en programas de carga tendinosa; la tolerancia debe valorarla un profesional'], consult: ['Tendinopatía insercional (el descenso por debajo del escalón puede no estar indicado)', 'Sospecha de rotura'],
    primary: ['gastrocnemio', 'soleo'], secondary: [], joints: ['tobillo'], structures: ['tendon_calcaneo'],
    dosageExample: 'Ejemplo educativo de la literatura: 3 series de 15 repeticiones; la progresión depende de la respuesta del tendón y la indica un profesional.', refs: ['martin-achilles-2018'],
    animation: { durationSec: 4, base: { angles: { ...STAND_ARMS } }, frames: [
      { t: 0, a: { 'ankle_l.df': -30, 'ankle_r.df': -30 } }, { t: 0.15, a: { 'ankle_l.df': -30, 'ankle_r.df': -30, 'knee_r.flex': 40, 'hip_r.flex': 20 } }, { t: 0.75, a: { 'ankle_l.df': 15, 'knee_r.flex': 40, 'hip_r.flex': 20, 'ankle_r.df': -10 } }, { t: 1, a: { 'ankle_l.df': -30, 'ankle_r.df': -30 } },
    ], track: { seg: 'foot_l', p: [0.098, 0.04, -0.058], label: 'Talón' }, camera: { target: [0, 0.3, 0], distance: 1.8, view: 'lateral' } },
  },
  {
    id: 'flexion-dorsal-tobillo-banda', name: 'Flexión dorsal de tobillo con banda', regions: ['pierna-pie'], goals: ['Fuerza de flexores dorsales'], types: ['fortalecimiento', 'isotonico'],
    specialties: ['neurologica', 'musculoesqueletica', 'deportiva'], level: 1, equipment: ['Banda elástica'], position: 'sedestacion',
    summary: 'Flexión dorsal contra la resistencia de una banda elástica.',
    steps: ['Sentado con la pierna extendida y la banda sujeta por delante al dorso del pie.', 'Lleva la punta del pie hacia ti.', 'Vuelve lentamente.'],
    cues: ['Movimiento solo en el tobillo'], errors: ['Mover toda la pierna'], progressions: ['Banda de mayor resistencia'], regressions: ['Sin banda, solo movilidad activa'],
    precautions: [], consult: ['Pie caído de aparición reciente (requiere valoración médica)'],
    primary: ['tibial_anterior', 'extensor_largo_dedos'], secondary: [], joints: ['tobillo'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 12–15 repeticiones.', refs: [...G.acsm],
    animation: { durationSec: 2.6, base: { ...SIT, angles: { ...SIT.angles, 'knee_l.flex': 10, 'hip_l.flex': 85 } }, frames: swing({ 'ankle_l.df': -30 }, { 'ankle_l.df': 15 }, 0.1), track: { seg: 'toes_l', p: [0.1, 0.02, 0.19], label: 'Punta del pie' }, camera: { target: [0.05, 0.45, 0.35], distance: 1.3, view: 'lateral' } },
  },
  {
    id: 'movilidad-tobillo', name: 'Movilidad activa de tobillo', regions: ['pierna-pie'], goals: ['Rango de movimiento del tobillo', 'Favorecer el retorno venoso'], types: ['movilidad'],
    specialties: ['musculoesqueletica', 'cuidados-criticos', 'cardiovascular', 'linfatica'], level: 1, equipment: ['Ninguno'], position: 'supino',
    summary: 'Flexiones dorsales y plantares activas ("bombeo de tobillo"), útiles también en encamamiento.',
    steps: ['Con la pierna extendida, lleva el pie hacia ti.', 'Luego empuja la punta hacia abajo.', 'Repite de forma rítmica.'],
    cues: ['Amplitud cómoda'], errors: ['Movimiento brusco'], progressions: ['Círculos de tobillo', 'Bipedestación'], regressions: ['Movilidad asistida'],
    precautions: [], consult: ['Dolor, enrojecimiento e hinchazón de la pantorrilla (posible trombosis): requiere atención médica'],
    primary: ['tibial_anterior', 'gastrocnemio', 'soleo'], secondary: ['extensor_largo_dedos'], joints: ['tobillo'],
    dosageExample: 'Ejemplo educativo: series de 10–20 movimientos varias veces al día.', refs: ['hodgson-icu-2014'],
    animation: { durationSec: 2.4, base: { ...SUPINE }, frames: swing({ 'ankle_l.df': -40, 'ankle_r.df': -40 }, { 'ankle_l.df': 18, 'ankle_r.df': 18 }, 0.06), track: { seg: 'toes_l', p: [0.1, 0.02, 0.19], label: 'Punta del pie' }, camera: { target: [0, 0.12, 0.7], distance: 1.4, view: 'lateral' } },
  },
  {
    id: 'equilibrio-monopodal', name: 'Equilibrio sobre una pierna', regions: ['pierna-pie', 'pelvis-cadera'], goals: ['Control postural', 'Propiocepción de tobillo'], types: ['equilibrio', 'propiocepcion'],
    specialties: ['deportiva', 'geriatrica', 'vestibular', 'musculoesqueletica'], level: 1, equipment: ['Superficie firme', 'Apoyo cercano'], position: 'bipedestacion',
    summary: 'Mantener el apoyo monopodal con pequeñas correcciones del tobillo y la cadera.',
    steps: ['De pie junto a un apoyo, eleva un pie.', 'Mantén la posición entre 20 y 30 segundos.', 'Cambia de pierna.'],
    cues: ['Mirada al frente', 'Rodilla de apoyo ligeramente desbloqueada'], errors: ['Inclinar el tronco hacia el lado de apoyo'],
    progressions: ['Ojos cerrados', 'Superficie inestable', 'Mover los brazos o la cabeza', 'Lanzar y recibir una pelota'], regressions: ['Apoyo de los dedos de una mano', 'Tándem'],
    precautions: ['Realizar cerca de un apoyo si hay riesgo de caída'], consult: ['Caídas recurrentes o vértigo'],
    primary: ['gluteo_medio', 'fibular_largo', 'tibial_anterior', 'soleo'], secondary: ['fibular_corto', 'tibial_posterior', 'transverso_abdominal'], joints: ['tobillo', 'cadera'], structures: ['ataa', 'lca'],
    dosageExample: 'Ejemplo educativo: 3–5 repeticiones de 20–30 segundos por pierna.', refs: ['martin-ankle-2021', 'sherrington-falls-2019'],
    animation: { durationSec: 4, base: { angles: { 'hip_r.flex': 35, 'knee_r.flex': 70, 'shoulder_l.abd': 25, 'shoulder_r.abd': 25, 'knee_l.flex': 5 } }, frames: [
      { t: 0, a: { 'ankle_l.inv': 0, 'hip_l.abd': 0, 'pelvis.obliq': 0 } }, { t: 0.25, a: { 'ankle_l.inv': 5, 'hip_l.abd': 2, 'pelvis.obliq': 2 } }, { t: 0.5, a: { 'ankle_l.inv': -4, 'hip_l.abd': -2, 'pelvis.obliq': -2 } }, { t: 0.75, a: { 'ankle_l.inv': 3, 'hip_l.abd': 1 } }, { t: 1, a: {} },
    ], track: { seg: 'thorax', p: [0, 1.3, 0], label: 'Tronco' }, camera: { target: [0, 0.9, 0], distance: 3, view: 'anterior' } },
  },
  {
    id: 'curl-nordico', name: 'Curl nórdico de isquiotibiales', regions: ['muslo-rodilla'], goals: ['Fuerza excéntrica de isquiotibiales'], types: ['fortalecimiento', 'isotonico'],
    specialties: ['deportiva'], level: 3, equipment: ['Colchoneta', 'Compañero o anclaje para los tobillos'], position: 'rodillas',
    summary: 'Descenso controlado del tronco desde la posición de rodillas con los tobillos fijados.',
    steps: ['De rodillas con los tobillos sujetos.', 'Desciende el tronco hacia delante manteniendo cadera extendida.', 'Frena con los isquiotibiales tanto como puedas y apóyate con las manos.', 'Vuelve con ayuda de las manos.'],
    cues: ['Cadera alineada con el tronco'], errors: ['Flexionar la cadera para acortar la palanca'], progressions: ['Mayor rango controlado'], regressions: ['Rango parcial', 'Banda elástica de asistencia'],
    precautions: ['Ejercicio intenso: genera agujetas marcadas al inicio'], consult: ['Lesión aguda de isquiotibiales'],
    primary: ['biceps_femoral', 'semitendinoso', 'semimembranoso'], secondary: ['gastrocnemio', 'gluteo_mayor'], joints: ['rodilla'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 3–6 repeticiones, con progresión gradual.', refs: ['munich-muscle'],
    animation: { durationSec: 4, base: { root: [0, -0.42, -0.06], angles: { 'knee_l.flex': 90, 'knee_r.flex': 90, 'ankle_l.df': -45, 'ankle_r.df': -45, 'shoulder_l.flex': 40, 'shoulder_r.flex': 40, 'elbow_l.flex': 60, 'elbow_r.flex': 60 } }, frames: swing({}, { 'knee_l.flex': 35, 'knee_r.flex': 35, 'shoulder_l.flex': 80, 'shoulder_r.flex': 80 }, 0.04), track: { seg: 'head', p: [0, 1.66, 0], label: 'Cabeza' }, camera: CAM_FULL },
  },
  {
    id: 'deslizamiento-talon', name: 'Deslizamiento de talón', regions: ['muslo-rodilla'], goals: ['Rango de flexión de rodilla'], types: ['movilidad'],
    specialties: ['traumatologica', 'musculoesqueletica'], level: 1, equipment: ['Colchoneta', 'Toalla'], position: 'supino',
    summary: 'Flexión activa o asistida de rodilla deslizando el talón sobre la superficie.',
    steps: ['Boca arriba con las piernas extendidas.', 'Desliza el talón hacia la cadera flexionando la rodilla.', 'Vuelve a extender.'],
    cues: ['Movimiento lento hasta una tensión tolerable'], errors: ['Rotar la cadera'], progressions: ['Mantener 5–10 segundos en flexión'], regressions: ['Ayuda con una toalla'],
    precautions: [], consult: ['Posoperatorio: respetar los rangos indicados'],
    primary: ['biceps_femoral', 'semitendinoso'], secondary: ['iliopsoas'], joints: ['rodilla', 'cadera'],
    dosageExample: 'Ejemplo educativo: 10–15 repeticiones, 2–3 veces al día en fases iniciales.', refs: ['logerstedt-knee-2017'],
    animation: { durationSec: 3.2, base: { ...SUPINE }, frames: swing({}, { 'hip_l.flex': 70, 'knee_l.flex': 110, 'ankle_l.df': -10 }, 0.08), track: { seg: 'foot_l', p: [0.098, 0.04, -0.058], label: 'Talón' }, camera: CAM_FLOOR },
  },
  {
    id: 'estiramiento-isquiotibiales', name: 'Estiramiento de isquiotibiales en supino', regions: ['muslo-rodilla'], goals: ['Flexibilidad de isquiotibiales'], types: ['flexibilidad'],
    specialties: ['musculoesqueletica', 'deportiva'], level: 1, equipment: ['Cinta o toalla'], position: 'supino',
    summary: 'Flexión de cadera con rodilla extendida asistida con una cinta.',
    steps: ['Boca arriba, coloca una cinta en la planta del pie.', 'Eleva la pierna con la rodilla extendida hasta notar tensión en la parte posterior del muslo.', 'Mantén 30 segundos.'],
    cues: ['Tensión moderada, sin dolor punzante'], errors: ['Flexionar la rodilla', 'Despegar la pelvis'], progressions: ['Añadir flexión dorsal del tobillo'], regressions: ['Rodilla ligeramente flexionada'],
    precautions: ['Hormigueo o dolor irradiado indica tensión neural: reducir el rango'], consult: ['Ciática con déficit neurológico'],
    primary: ['biceps_femoral', 'semitendinoso', 'semimembranoso'], secondary: ['gastrocnemio'], joints: ['cadera', 'rodilla'], structures: ['nervio_ciatico'],
    dosageExample: 'Ejemplo educativo (ACSM): 2–4 repeticiones de 10–30 segundos.', refs: [...G.acsm],
    animation: { durationSec: 4, base: { ...SUPINE, angles: { 'shoulder_l.flex': 60, 'shoulder_r.flex': 60, 'elbow_l.flex': 40, 'elbow_r.flex': 40 } }, frames: swing({ 'hip_l.flex': 20 }, { 'hip_l.flex': 75 }, 0.35), track: { seg: 'foot_l', p: [0.09, 0.07, 0.0], label: 'Tobillo' }, camera: CAM_FLOOR },
  },

  // ─────────────────────────── Miembro superior ───────────────────────────
  {
    id: 'pendulo-codman', name: 'Péndulo de Codman', regions: ['hombro'], goals: ['Movilidad suave del hombro', 'Alivio del dolor por movimiento'], types: ['movilidad'],
    specialties: ['traumatologica', 'musculoesqueletica'], level: 1, equipment: ['Mesa de apoyo'], position: 'bipedestacion',
    summary: 'Movimientos pendulares del brazo con el tronco inclinado y apoyado.',
    steps: ['Apoya la mano sana en una mesa e inclina el tronco.', 'Deja colgar el brazo afectado relajado.', 'Balancea el cuerpo para que el brazo describa pequeños círculos.'],
    cues: ['El brazo cuelga, no lo muevas con los músculos del hombro'], errors: ['Contraer el hombro activamente'], progressions: ['Movilidad activa asistida'], regressions: ['Menor amplitud'],
    precautions: [], consult: ['Posoperatorio: seguir el protocolo de inmovilización'],
    primary: [], secondary: ['deltoides'], joints: ['hombro'], structures: ['capsula_glenohumeral'],
    dosageExample: 'Ejemplo educativo: 1–2 minutos varias veces al día.', refs: ['lewis-rcrsp'],
    animation: { durationSec: 3, base: { angles: { 'lumbar.flex': 40, 'thorax.flex': 25, 'hip_l.flex': 20, 'hip_r.flex': 20, 'shoulder_r.flex': 60, 'neck.flex': -20 } }, frames: [
      { t: 0, a: { 'shoulder_l.flex': 65, 'shoulder_l.abd': 0 } }, { t: 0.25, a: { 'shoulder_l.flex': 75, 'shoulder_l.abd': 10 } }, { t: 0.5, a: { 'shoulder_l.flex': 65, 'shoulder_l.abd': 18 } }, { t: 0.75, a: { 'shoulder_l.flex': 55, 'shoulder_l.abd': 10 } }, { t: 1, a: { 'shoulder_l.flex': 65, 'shoulder_l.abd': 0 } },
    ], track: { seg: 'hand_l', p: [0.232, 0.78, 0], label: 'Mano' }, camera: CAM_FULL },
  },
  {
    id: 'flexion-hombro', name: 'Elevación del brazo en flexión', regions: ['hombro'], goals: ['Rango y fuerza de elevación'], types: ['movilidad', 'fortalecimiento'],
    specialties: ['musculoesqueletica', 'traumatologica', 'neurologica'], level: 1, equipment: ['Ninguno', 'Bastón (variante asistida)'], position: 'bipedestacion',
    summary: 'Elevación del brazo hacia delante y arriba con participación coordinada de la escápula.',
    steps: ['De pie, brazo al costado.', 'Eleva el brazo por delante hasta donde sea cómodo.', 'Baja lentamente.'],
    cues: ['Sin encoger el hombro al inicio'], errors: ['Arquear la espalda para ganar altura'], progressions: ['Con peso ligero', 'En plano de la escápula'], regressions: ['Asistida con bastón o la otra mano', 'En supino'],
    precautions: [], consult: ['Dolor nocturno intenso o pérdida brusca de fuerza tras un traumatismo'],
    primary: ['deltoides', 'serrato_anterior', 'trapecio'], secondary: ['supraespinoso', 'pectoral_mayor', 'biceps_braquial'], joints: ['hombro', 'escapulotoracica'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 10–12 repeticiones.', refs: ['lewis-rcrsp', 'inman-1944'],
    animation: { durationSec: 3.2, base: { angles: { 'shoulder_r.abd': 6 } }, frames: swing({ 'shoulder_l.flex': 0 }, { 'shoulder_l.flex': 165 }, 0.08), track: { seg: 'hand_l', p: [0.232, 0.78, 0], label: 'Mano' }, camera: { target: [0, 1.25, 0], distance: 2.4, view: 'lateral' } },
  },
  {
    id: 'rotacion-externa-banda', name: 'Rotación externa con banda', regions: ['hombro'], goals: ['Fuerza de rotadores laterales (manguito rotador)'], types: ['fortalecimiento', 'isotonico'],
    specialties: ['musculoesqueletica', 'deportiva'], level: 1, equipment: ['Banda elástica', 'Toalla bajo el brazo'], position: 'bipedestacion',
    summary: 'Rotación lateral del hombro con el codo a 90° pegado al cuerpo.',
    steps: ['Codo flexionado a 90° y pegado al costado con una toalla.', 'Gira el antebrazo hacia fuera contra la banda.', 'Vuelve lentamente.'],
    cues: ['El codo no se separa del cuerpo', 'Escápula estable'], errors: ['Extender el codo', 'Rotar el tronco'], progressions: ['Banda más resistente', 'A 90° de abducción'], regressions: ['Isométrico contra la pared'],
    precautions: [], consult: ['Dolor que aumenta durante y después del ejercicio de forma persistente'],
    primary: ['infraespinoso', 'redondo_menor'], secondary: ['deltoides', 'supraespinoso'], joints: ['hombro'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 12–15 repeticiones.', refs: ['lewis-rcrsp', ...G.acsm],
    animation: { durationSec: 2.8, base: { angles: { 'elbow_l.flex': 90, 'shoulder_l.abd': 5, 'forearm_l.pron': 80, 'shoulder_r.abd': 6 } }, frames: swing({ 'shoulder_l.rot': 40 }, { 'shoulder_l.rot': -50 }, 0.1), track: { seg: 'hand_l', p: [0.232, 0.78, 0], label: 'Mano' }, camera: { target: [0.15, 1.1, 0], distance: 1.6, view: 'superior' } },
  },
  {
    id: 'remo-banda', name: 'Remo con banda', regions: ['hombro', 'columna'], goals: ['Fuerza de retractores escapulares y extensores del hombro'], types: ['fortalecimiento', 'postural'],
    specialties: ['musculoesqueletica', 'ergonomia', 'columna'], level: 1, equipment: ['Banda elástica anclada'], position: 'bipedestacion',
    summary: 'Tracción horizontal con retracción escapular.',
    steps: ['De pie frente al anclaje con la banda tensa y los brazos al frente.', 'Lleva los codos hacia atrás juntando las escápulas.', 'Vuelve lentamente.'],
    cues: ['Hombros lejos de las orejas'], errors: ['Encoger los hombros', 'Extender el cuello'], progressions: ['Mayor resistencia', 'A una mano con rotación del tronco'], regressions: ['Menor resistencia'],
    precautions: [], consult: [],
    primary: ['romboides', 'trapecio', 'dorsal_ancho'], secondary: ['deltoides', 'biceps_braquial', 'redondo_mayor'], joints: ['hombro', 'escapulotoracica', 'codo'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 10–15 repeticiones.', refs: [...G.acsm],
    animation: { durationSec: 2.8, base: { angles: {} }, frames: swing({ 'shoulder_l.flex': 80, 'shoulder_r.flex': 80, 'forearm_l.pron': 80, 'forearm_r.pron': 80 }, { 'shoulder_l.flex': -15, 'shoulder_r.flex': -15, 'elbow_l.flex': 100, 'elbow_r.flex': 100, 'forearm_l.pron': 80, 'forearm_r.pron': 80 }, 0.1), track: { seg: 'hand_l', p: [0.232, 0.78, 0], label: 'Mano' }, camera: { target: [0, 1.15, 0], distance: 2.2, view: 'lateral' } },
  },
  {
    id: 'flexion-codo', name: 'Flexión de codo con carga', regions: ['brazo-codo'], goals: ['Fuerza de flexores del codo'], types: ['fortalecimiento', 'isotonico'],
    specialties: ['musculoesqueletica', 'traumatologica'], level: 1, equipment: ['Mancuerna o banda'], position: 'bipedestacion',
    summary: 'Flexión del codo en supinación ("curl").',
    steps: ['Brazo al costado con la palma hacia delante.', 'Flexiona el codo llevando la mano al hombro.', 'Baja lentamente.'],
    cues: ['Codo quieto junto al cuerpo'], errors: ['Balancear el tronco'], progressions: ['Más carga', 'Variante en semipronación (martillo)'], regressions: ['Sin carga'],
    precautions: [], consult: ['Dolor súbito en la cara anterior del codo con deformidad del bíceps'],
    primary: ['biceps_braquial', 'braquial'], secondary: ['braquiorradial'], joints: ['codo'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 8–12 repeticiones.', refs: [...G.acsm],
    animation: { durationSec: 2.6, base: { angles: { 'shoulder_l.abd': 4, 'shoulder_r.abd': 6 } }, frames: swing({ 'elbow_l.flex': 0 }, { 'elbow_l.flex': 135 }, 0.08), track: { seg: 'hand_l', p: [0.232, 0.78, 0], label: 'Mano' }, camera: { target: [0.15, 1.15, 0], distance: 1.6, view: 'lateral' } },
  },
  {
    id: 'extension-triceps', name: 'Extensión de codo por encima de la cabeza', regions: ['brazo-codo'], goals: ['Fuerza del tríceps'], types: ['fortalecimiento'],
    specialties: ['musculoesqueletica', 'neurologica'], level: 1, equipment: ['Mancuerna ligera'], position: 'bipedestacion',
    summary: 'Extensión del codo con el hombro en flexión.',
    steps: ['Eleva el brazo con el codo flexionado detrás de la cabeza.', 'Extiende el codo hacia el techo.', 'Vuelve lentamente.'],
    cues: ['El codo apunta al techo'], errors: ['Separar el codo'], progressions: ['Más carga'], regressions: ['Extensión de codo tumbado'],
    precautions: [], consult: [],
    primary: ['triceps_braquial'], secondary: [], joints: ['codo', 'hombro'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 10–12 repeticiones.', refs: [...G.acsm],
    animation: { durationSec: 2.6, base: { angles: { 'shoulder_l.flex': 165, 'shoulder_r.abd': 6 } }, frames: swing({ 'elbow_l.flex': 135 }, { 'elbow_l.flex': 5 }, 0.08), track: { seg: 'hand_l', p: [0.232, 0.78, 0], label: 'Mano' }, camera: { target: [0, 1.5, 0], distance: 2, view: 'lateral' } },
  },
  {
    id: 'flexion-pared', name: 'Flexión de brazos en la pared', regions: ['hombro', 'torax'], goals: ['Fuerza de empuje', 'Control del serrato anterior'], types: ['fortalecimiento', 'cadena-cinetica'],
    specialties: ['musculoesqueletica', 'geriatrica', 'oncologica'], level: 1, equipment: ['Pared'], position: 'bipedestacion',
    summary: 'Empuje en cadena cerrada contra la pared; al final se puede añadir protracción escapular ("plus").',
    steps: ['De pie frente a la pared con las manos a la altura de los hombros.', 'Flexiona los codos acercando el pecho.', 'Empuja hasta extender los codos y separa ligeramente las escápulas.'],
    cues: ['Cuerpo alineado'], errors: ['Hundir la zona lumbar'], progressions: ['En una mesa', 'En el suelo de rodillas'], regressions: ['Más cerca de la pared'],
    precautions: [], consult: [],
    primary: ['pectoral_mayor', 'triceps_braquial', 'serrato_anterior'], secondary: ['deltoides', 'recto_abdominal'], joints: ['hombro', 'codo', 'escapulotoracica'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 10–15 repeticiones.', refs: [...G.acsm],
    animation: { durationSec: 3, base: { root: [0, 0, -0.18], angles: { 'shoulder_l.flex': 85, 'shoulder_r.flex': 85, 'ankle_l.df': 15, 'ankle_r.df': 15, 'wrist_l.flex': -75, 'wrist_r.flex': -75, 'forearm_l.pron': 150, 'forearm_r.pron': 150, 'hip_l.flex': -10, 'hip_r.flex': -10 } }, frames: swing({}, { 'elbow_l.flex': 90, 'elbow_r.flex': 90, 'shoulder_l.abd': 30, 'shoulder_r.abd': 30, 'shoulder_l.flex': 60, 'shoulder_r.flex': 60 }, 0.08), camera: CAM_FULL },
  },
  {
    id: 'flexion-extension-muneca', name: 'Flexión y extensión de muñeca con carga', regions: ['antebrazo-mano'], goals: ['Fuerza de flexores y extensores de muñeca'], types: ['fortalecimiento', 'mano'],
    specialties: ['mano', 'musculoesqueletica', 'ergonomia'], level: 1, equipment: ['Mancuerna ligera', 'Mesa'], position: 'sedestacion',
    summary: 'Movimientos de muñeca con el antebrazo apoyado.',
    steps: ['Apoya el antebrazo en la mesa con la mano fuera del borde.', 'Eleva y baja la mano lentamente.', 'Repite con la palma hacia arriba y hacia abajo.'],
    cues: ['Antebrazo inmóvil'], errors: ['Usar el codo'], progressions: ['Más carga', 'Fase excéntrica lenta'], regressions: ['Sin carga'],
    precautions: [], consult: ['Hormigueo nocturno en los dedos'],
    primary: ['extensor_radial_largo_carpo', 'flexor_radial_carpo', 'flexor_cubital_carpo'], secondary: ['extensor_dedos'], joints: ['muneca'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 12–15 repeticiones.', refs: [...G.acsm],
    animation: { durationSec: 2.6, base: { ...SIT, angles: { ...SIT.angles, 'shoulder_l.flex': 30, 'elbow_l.flex': 75, 'forearm_l.pron': 160 } }, frames: swing({ 'wrist_l.flex': 50 }, { 'wrist_l.flex': -55 }, 0.08), track: { seg: 'hand_l', p: [0.232, 0.76, 0], label: 'Mano' }, camera: { target: [0.2, 0.75, 0.3], distance: 1.2, view: 'lateral' } },
  },
  {
    id: 'pronosupinacion', name: 'Pronosupinación del antebrazo', regions: ['antebrazo-mano', 'brazo-codo'], goals: ['Rango y fuerza de pronación y supinación'], types: ['movilidad', 'fortalecimiento', 'mano'],
    specialties: ['mano', 'traumatologica'], level: 1, equipment: ['Martillo ligero o mancuerna (variante)'], position: 'sedestacion',
    summary: 'Giro del antebrazo con el codo a 90° pegado al cuerpo.',
    steps: ['Codo a 90° junto al cuerpo, pulgar hacia arriba.', 'Gira la palma hacia arriba y luego hacia abajo.'],
    cues: ['El codo no se separa del cuerpo (evita compensar con el hombro)'], errors: ['Mover el hombro'], progressions: ['Sujetando un martillo por el mango (más palanca)'], regressions: ['Sin carga'],
    precautions: ['Tras fractura de radio distal, el inicio lo marca el equipo tratante'], consult: [],
    primary: ['pronador_redondo', 'biceps_braquial'], secondary: ['braquiorradial'], joints: ['radiocubital'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 10–15 repeticiones.', refs: ['norkin-goniometry'],
    animation: { durationSec: 2.6, base: { ...SIT, angles: { ...SIT.angles, 'elbow_l.flex': 90, 'shoulder_l.abd': 4 } }, frames: swing({ 'forearm_l.pron': 0 }, { 'forearm_l.pron': 160 }, 0.08), camera: { target: [0.2, 0.75, 0.2], distance: 1.1, view: 'anterior' } },
  },
  {
    id: 'deslizamientos-tendinosos', name: 'Deslizamientos tendinosos de los dedos', regions: ['antebrazo-mano'], goals: ['Deslizamiento diferencial de los tendones flexores', 'Movilidad de los dedos'], types: ['movilidad', 'mano'],
    specialties: ['mano', 'traumatologica'], level: 1, equipment: ['Ninguno'], position: 'sedestacion',
    summary: 'Secuencia de posiciones de la mano (recta, gancho, puño completo, mesa, puño recto) que favorece el deslizamiento de los flexores.',
    steps: ['Mano abierta con los dedos extendidos.', 'Gancho: flexiona las interfalángicas con las metacarpofalángicas extendidas.', 'Puño completo.', 'Vuelve a abrir la mano.'],
    cues: ['Movimientos lentos y completos dentro de lo cómodo'], errors: ['Hacerlo con prisa'], progressions: ['Mantener cada posición 5 segundos'], regressions: ['Asistir con la otra mano'],
    precautions: ['Tras reparación de tendones flexores se siguen protocolos específicos: no realizar sin indicación'], consult: ['Lesión o cirugía reciente de tendones'],
    primary: ['flexor_superficial_dedos', 'flexor_profundo_dedos'], secondary: ['extensor_dedos'], joints: ['mano'],
    dosageExample: 'Ejemplo educativo: 5–10 repeticiones de la secuencia, varias veces al día.', refs: ['moore-anatomy'],
    animation: { durationSec: 5, base: { ...SIT, angles: { ...SIT.angles, 'shoulder_l.flex': 40, 'elbow_l.flex': 80, 'forearm_l.pron': 80 } }, frames: [
      { t: 0, a: {} }, { t: 0.3, a: { 'digit2_l.flex': 60, 'digit3_l.flex': 60, 'digit4_l.flex': 60, 'digit5_l.flex': 60 } }, { t: 0.6, a: { 'digit2_l.flex': 90, 'digit3_l.flex': 90, 'digit4_l.flex': 90, 'digit5_l.flex': 90, 'digit1_l.flex': 50 } }, { t: 1, a: {} },
    ], camera: { target: [0.2, 0.85, 0.25], distance: 0.8, view: 'anterior' } },
  },
  {
    id: 'oposicion-pulgar', name: 'Oposición del pulgar', regions: ['antebrazo-mano'], goals: ['Coordinación fina', 'Pinza'], types: ['coordinacion', 'mano'],
    specialties: ['mano', 'neurologica', 'reumatologica'], level: 1, equipment: ['Ninguno', 'Pinza o plastilina (variante)'], position: 'sedestacion',
    summary: 'Tocar con la punta del pulgar la punta de cada dedo.',
    steps: ['Mano relajada con la palma hacia ti.', 'Toca la punta del índice con la del pulgar formando una "O".', 'Repite con cada dedo.'],
    cues: ['Forma una "O" redonda, no plana'], errors: ['Colapsar la articulación del pulgar'], progressions: ['Con plastilina o pinzas de ropa', 'Con los ojos cerrados'], regressions: ['Menos dedos'],
    precautions: ['En artrosis de la base del pulgar, evitar pinzas fuertes dolorosas'], consult: [],
    primary: ['oponente_pulgar'], secondary: ['primer_interoseo_dorsal', 'flexor_profundo_dedos'], joints: ['mano'],
    dosageExample: 'Ejemplo educativo: 2–3 rondas por todos los dedos.', refs: ['moore-anatomy'],
    animation: { durationSec: 3, base: { ...SIT, angles: { ...SIT.angles, 'shoulder_l.flex': 40, 'elbow_l.flex': 85, 'forearm_l.pron': 60 } }, frames: swing({}, { 'digit1_l.opp': 55, 'digit1_l.flex': 45, 'digit2_l.flex': 45 }, 0.15), camera: { target: [0.2, 0.85, 0.25], distance: 0.7, view: 'anterior' } },
  },
  {
    id: 'prension-cilindrica', name: 'Prensión de fuerza (apretar una pelota)', regions: ['antebrazo-mano'], goals: ['Fuerza de agarre'], types: ['fortalecimiento', 'mano'],
    specialties: ['mano', 'geriatrica', 'reumatologica'], level: 1, equipment: ['Pelota blanda'], position: 'sedestacion',
    summary: 'Cierre del puño contra la resistencia de un objeto blando.',
    steps: ['Sujeta la pelota en la palma.', 'Apriétala con toda la mano.', 'Mantén 3–5 segundos y relaja.'],
    cues: ['Muñeca en ligera extensión'], errors: ['Flexionar la muñeca'], progressions: ['Pelota más firme'], regressions: ['Esponja muy blanda'],
    precautions: ['En articulaciones inflamadas, adaptar la intensidad'], consult: [],
    primary: ['flexor_superficial_dedos', 'flexor_profundo_dedos'], secondary: ['extensor_radial_largo_carpo', 'oponente_pulgar'], joints: ['mano', 'muneca'],
    dosageExample: 'Ejemplo educativo: 10 repeticiones de 3–5 segundos.', refs: ['rausch-eular-2018'],
    animation: { durationSec: 2.6, base: { ...SIT, angles: { ...SIT.angles, 'shoulder_l.flex': 40, 'elbow_l.flex': 85, 'forearm_l.pron': 80, 'wrist_l.flex': -20 } }, frames: swing({ 'digit2_l.flex': 20, 'digit3_l.flex': 20, 'digit4_l.flex': 20, 'digit5_l.flex': 20 }, { 'digit2_l.flex': 80, 'digit3_l.flex': 80, 'digit4_l.flex': 80, 'digit5_l.flex': 80, 'digit1_l.flex': 50, 'digit1_l.opp': 30 }, 0.25), camera: { target: [0.2, 0.85, 0.25], distance: 0.8, view: 'anterior' } },
  },

  // ─────────────────────────── Tronco, columna y respiración ───────────────────────────
  {
    id: 'retraccion-cervical', name: 'Retracción cervical (doble mentón)', regions: ['cabeza-cuello', 'columna'], goals: ['Control de flexores profundos del cuello', 'Postura cervical'], types: ['control-motor', 'postural'],
    specialties: ['columna', 'ergonomia', 'musculoesqueletica'], level: 1, equipment: ['Ninguno'], position: 'sedestacion',
    summary: 'Deslizamiento posterior de la cabeza manteniendo la mirada horizontal.',
    steps: ['Sentado erguido, mirada al frente.', 'Lleva la cabeza hacia atrás como formando una "papada".', 'Mantén unos segundos y relaja.'],
    cues: ['Mirada horizontal, sin inclinar la cabeza'], errors: ['Flexionar o extender el cuello'], progressions: ['En supino contra la gravedad'], regressions: ['Menor amplitud'],
    precautions: ['Detener si aparece mareo, visión doble o síntomas neurológicos'], consult: ['Dolor cervical tras traumatismo, debilidad o hormigueo en los brazos'],
    primary: ['esternocleidomastoideo'], secondary: ['trapecio'], joints: ['columna-cervical'],
    dosageExample: 'Ejemplo educativo: 10 repeticiones de 5 segundos.', refs: ['blanpied-neck-2017'],
    animation: { durationSec: 3, base: { ...SIT }, frames: swing({ 'neck.flex': 0 }, { 'neck.flex': 12 }, 0.25), camera: { target: [0, 1.15, 0], distance: 0.9, view: 'lateral' } },
  },
  {
    id: 'bird-dog', name: 'Cuadrupedia con extensión de brazo y pierna (bird-dog)', regions: ['columna', 'pelvis-cadera'], goals: ['Control lumbopélvico', 'Coordinación'], types: ['control-motor', 'estabilidad', 'coordinacion'],
    specialties: ['columna', 'musculoesqueletica', 'deportiva'], level: 2, equipment: ['Colchoneta'], position: 'cuadrupedia',
    summary: 'Extensión simultánea del brazo y la pierna contralaterales manteniendo la columna neutra.',
    steps: ['En cuadrupedia, manos bajo los hombros y rodillas bajo las caderas.', 'Extiende un brazo y la pierna opuesta.', 'Mantén 3–5 segundos sin rotar la pelvis y vuelve.'],
    cues: ['Imagina un vaso de agua sobre la zona lumbar'], errors: ['Arquear la espalda', 'Rotar la pelvis'], progressions: ['Más tiempo', 'Con carga ligera'], regressions: ['Solo brazo o solo pierna'],
    precautions: ['Molestias en muñecas: apoyar sobre los puños o antebrazos'], consult: [],
    primary: ['erector_espinal', 'multifido', 'gluteo_mayor'], secondary: ['oblicuo_externo', 'transverso_abdominal', 'deltoides'], joints: ['columna-lumbar', 'cadera', 'hombro'],
    dosageExample: 'Ejemplo educativo: 2–3 series de 6–10 repeticiones por lado.', refs: ['george-lbp-2021'],
    animation: { durationSec: 3.6, base: QUAD, frames: swing({}, { 'shoulder_r.flex': 175, 'hip_l.flex': -5, 'knee_l.flex': 5, 'ankle_l.df': -20 }, 0.2), track: { seg: 'foot_l', p: [0.09, 0.07, 0], label: 'Tobillo' }, camera: { target: [0, 0.45, 0.05], distance: 2.6, view: 'lateral' } },
  },
  {
    id: 'plancha-frontal', name: 'Plancha frontal', regions: ['abdomen', 'columna'], goals: ['Resistencia de la musculatura del tronco'], types: ['estabilidad', 'isometrico'],
    specialties: ['columna', 'deportiva'], level: 2, equipment: ['Colchoneta'], position: 'prono',
    summary: 'Mantener el cuerpo alineado apoyado en antebrazos y pies.',
    steps: ['Apoya antebrazos bajo los hombros y las puntas de los pies.', 'Eleva la pelvis hasta alinear hombros, cadera y tobillos.', 'Mantén respirando con normalidad.'],
    cues: ['Glúteos activos', 'Cuello neutro'], errors: ['Hundir la cadera', 'Elevarla en exceso'], progressions: ['Más tiempo', 'Elevar un pie'], regressions: ['Apoyando las rodillas'],
    precautions: ['Personas con hipertensión no controlada deben evitar contener la respiración'], consult: ['Diástasis abdominal posparto: adaptar la progresión con un profesional'],
    primary: ['recto_abdominal', 'transverso_abdominal', 'oblicuo_externo'], secondary: ['serrato_anterior', 'cuadrado_lumbar', 'gluteo_mayor'], joints: ['columna-lumbar'],
    dosageExample: 'Ejemplo educativo: 3–5 repeticiones de 10–30 segundos.', refs: ['george-lbp-2021'],
    animation: { durationSec: 4, base: { root: [0, -0.87, -0.32], bodyRot: [76, 0, 0], angles: { 'shoulder_l.flex': 80, 'shoulder_r.flex': 80, 'elbow_l.flex': 95, 'elbow_r.flex': 95, 'ankle_l.df': 20, 'ankle_r.df': 20, 'forearm_l.pron': 120, 'forearm_r.pron': 120, 'neck.flex': -10 } }, frames: swing({}, { 'lumbar.flex': 2 }, 0.4), camera: { target: [0, 0.3, 0.1], distance: 2.6, view: 'lateral' } },
  },
  {
    id: 'gato-camello', name: 'Movilidad de columna gato-camello', regions: ['columna'], goals: ['Movilidad segmentaria de la columna'], types: ['movilidad'],
    specialties: ['columna', 'obstetrica'], level: 1, equipment: ['Colchoneta'], position: 'cuadrupedia',
    summary: 'Flexión y extensión alternas de toda la columna en cuadrupedia.',
    steps: ['En cuadrupedia, redondea la espalda hacia el techo.', 'Luego lleva el ombligo hacia el suelo extendiendo la columna.', 'Alterna lentamente.'],
    cues: ['Movimiento lento y dentro de lo cómodo'], errors: ['Forzar el final del rango'], progressions: ['Sincronizar con la respiración'], regressions: ['Menor amplitud'],
    precautions: [], consult: [],
    primary: ['erector_espinal', 'recto_abdominal'], secondary: ['multifido'], joints: ['columna-lumbar', 'columna-toracica'],
    dosageExample: 'Ejemplo educativo: 8–10 ciclos lentos.', refs: ['george-lbp-2021'],
    animation: { durationSec: 4, base: QUAD, frames: [{ t: 0, a: {} }, { t: 0.3, a: { 'lumbar.flex': 25, 'thorax.flex': 20, 'neck.flex': 30 } }, { t: 0.7, a: { 'lumbar.flex': -20, 'thorax.flex': -12, 'neck.flex': -25 } }, { t: 1, a: {} }], camera: { target: [0, 0.45, 0.05], distance: 2.6, view: 'lateral' } },
  },
  {
    id: 'activacion-transverso', name: 'Activación del transverso del abdomen', regions: ['abdomen'], goals: ['Control de la musculatura abdominal profunda'], types: ['control-motor'],
    specialties: ['columna', 'salud-pelvica', 'obstetrica'], level: 1, equipment: ['Colchoneta'], position: 'supino',
    summary: 'Contracción suave de la pared abdominal profunda acercando el ombligo a la columna sin mover la pelvis.',
    steps: ['Boca arriba con rodillas flexionadas.', 'Respira con normalidad y, al espirar, contrae suavemente la parte baja del abdomen.', 'Mantén 5–10 segundos sin contener la respiración.'],
    cues: ['Contracción suave (aprox. 20–30 % del esfuerzo máximo)'], errors: ['Contener la respiración', 'Retroversión pélvica marcada'], progressions: ['Añadir movimiento de piernas'], regressions: ['Palpar con los dedos para retroalimentación'],
    precautions: ['La evidencia no muestra superioridad de este enfoque frente a otros ejercicios para el dolor lumbar'], consult: [],
    primary: ['transverso_abdominal'], secondary: ['elevador_ano', 'multifido'], joints: ['columna-lumbar'],
    dosageExample: 'Ejemplo educativo: 10 repeticiones de 5–10 segundos.', refs: ['george-lbp-2021'],
    animation: { durationSec: 4, base: { ...SUPINE, angles: { 'hip_l.flex': 50, 'hip_r.flex': 50, 'knee_l.flex': 95, 'knee_r.flex': 95 } }, frames: swing({}, { 'pelvis.tilt': -4 }, 0.3), camera: CAM_FLOOR },
  },
  {
    id: 'respiracion-diafragmatica', name: 'Respiración diafragmática', regions: ['torax', 'abdomen'], goals: ['Patrón respiratorio eficiente', 'Relajación'], types: ['respiratorio'],
    specialties: ['respiratoria', 'cuidados-criticos', 'cardiovascular', 'dolor-persistente', 'paliativos'], level: 1, equipment: ['Ninguno'], position: 'supino',
    summary: 'Inspiración lenta por la nariz desplazando el abdomen hacia fuera, con mínima elevación del tórax superior.',
    steps: ['Una mano en el pecho y otra en el abdomen.', 'Inspira lentamente por la nariz notando cómo sube la mano del abdomen.', 'Espira lentamente.'],
    cues: ['Hombros relajados'], errors: ['Elevar los hombros', 'Respirar demasiado rápido'], progressions: ['Sentado', 'De pie', 'Durante la marcha'], regressions: ['Semisentado'],
    precautions: ['Si aparece mareo, volver a la respiración habitual'], consult: ['Disnea de aparición brusca o dolor torácico: atención urgente'],
    primary: ['diafragma'], secondary: ['transverso_abdominal'], joints: [],
    dosageExample: 'Ejemplo educativo: 5–10 respiraciones lentas, varias veces al día.', refs: ['spruit-pr-2013', 'west-respiratory'],
    animation: { durationSec: 5, base: { ...SUPINE, angles: { 'hip_l.flex': 45, 'hip_r.flex': 45, 'knee_l.flex': 90, 'knee_r.flex': 90, 'shoulder_l.flex': 30, 'shoulder_r.flex': 30, 'elbow_l.flex': 100, 'elbow_r.flex': 100 } }, frames: swing({}, { 'lumbar.flex': -3, 'thorax.flex': -2 }, 0.1), camera: CAM_FLOOR },
  },
  {
    id: 'labios-fruncidos', name: 'Respiración con labios fruncidos', regions: ['torax'], goals: ['Control de la disnea', 'Prolongar la espiración'], types: ['respiratorio'],
    specialties: ['respiratoria', 'cardiovascular'], level: 1, equipment: ['Ninguno'], position: 'sedestacion',
    summary: 'Inspiración por la nariz y espiración lenta a través de los labios entrecerrados.',
    steps: ['Inspira por la nariz durante unos 2 segundos.', 'Espira suavemente con los labios fruncidos durante el doble o el triple de tiempo.'],
    cues: ['Espiración suave, no forzada'], errors: ['Soplar con fuerza'], progressions: ['Usarla al subir escaleras o caminar'], regressions: [],
    precautions: [], consult: ['Empeoramiento de la disnea habitual'],
    primary: ['diafragma'], secondary: ['oblicuo_externo', 'transverso_abdominal'], joints: [],
    dosageExample: 'Ejemplo educativo: durante actividades que generan disnea.', refs: ['spruit-pr-2013'],
    animation: { durationSec: 5, base: { ...SIT }, frames: swing({}, { 'thorax.flex': -3, 'neck.flex': -3 }, 0.1), camera: { target: [0, 1.0, 0], distance: 1.6, view: 'lateral' } },
  },
  {
    id: 'suelo-pelvico', name: 'Contracción del suelo pélvico', regions: ['abdomen', 'pelvis-cadera'], goals: ['Fuerza y control del suelo pélvico', 'Continencia'], types: ['control-motor', 'fortalecimiento'],
    specialties: ['salud-pelvica', 'obstetrica', 'oncologica'], level: 1, equipment: ['Ninguno'], position: 'supino',
    summary: 'Contracción voluntaria de la musculatura del suelo pélvico ("cerrar y elevar").',
    steps: ['En una posición cómoda, contrae como si quisieras retener la orina y los gases.', 'Mantén unos segundos y relaja por completo.', 'Añade contracciones rápidas.'],
    cues: ['Relajar por completo entre contracciones', 'No contraer glúteos ni contener la respiración'], errors: ['Empujar hacia abajo', 'Contener la respiración'], progressions: ['De pie', 'Durante esfuerzos (tos)'], regressions: ['Contracciones más breves'],
    precautions: ['No practicar interrumpiendo la micción'], consult: ['Dolor pélvico, incontinencia o prolapso: valoración por un profesional especializado'],
    primary: ['elevador_ano'], secondary: ['transverso_abdominal'], joints: [],
    dosageExample: 'Ejemplo educativo de ensayos: series diarias de contracciones mantenidas y rápidas durante al menos 12 semanas, supervisadas.', refs: ['dumoulin-pfmt-2018'],
    animation: { durationSec: 4, base: { ...SUPINE, angles: { 'hip_l.flex': 50, 'hip_r.flex': 50, 'knee_l.flex': 95, 'knee_r.flex': 95 } }, frames: swing({}, { 'pelvis.tilt': -2 }, 0.3), camera: CAM_FLOOR },
  },

  // ─────────────────────────── Equilibrio, marcha y vestibular ───────────────────────────
  {
    id: 'marcha-tandem', name: 'Marcha en tándem', regions: ['pierna-pie'], goals: ['Equilibrio dinámico'], types: ['equilibrio', 'marcha', 'coordinacion'],
    specialties: ['vestibular', 'geriatrica', 'neurologica'], level: 2, equipment: ['Pasillo con apoyo'], position: 'bipedestacion',
    summary: 'Caminar colocando el talón de un pie justo delante de los dedos del otro.',
    steps: ['Junto a una pared, coloca un pie delante del otro en línea.', 'Avanza paso a paso manteniendo la línea.', 'Mira al frente.'],
    cues: ['Pasos lentos'], errors: ['Mirar los pies continuamente'], progressions: ['Girar la cabeza', 'Ojos cerrados con supervisión'], regressions: ['Pasos con base algo más amplia'],
    precautions: ['Siempre con apoyo cercano o supervisión si hay riesgo de caída'], consult: ['Vértigo nuevo, caídas o síntomas neurológicos'],
    primary: ['gluteo_medio', 'tibial_anterior', 'fibular_largo'], secondary: ['soleo', 'tibial_posterior'], joints: ['tobillo', 'cadera'],
    dosageExample: 'Ejemplo educativo: 3–4 recorridos de 3–5 metros.', refs: ['hall-vestibular-2022', 'sherrington-falls-2019'],
    animation: { durationSec: 2.4, base: { angles: { 'shoulder_l.abd': 20, 'shoulder_r.abd': 20, 'hip_l.abd': -4, 'hip_r.abd': -4 } }, frames: [
      { t: 0, a: { 'hip_l.flex': 15, 'hip_r.flex': -10, 'knee_r.flex': 10 } }, { t: 0.25, a: { 'hip_l.flex': 0, 'hip_r.flex': 25, 'knee_r.flex': 50 } }, { t: 0.5, a: { 'hip_l.flex': -10, 'hip_r.flex': 15, 'knee_l.flex': 10 } }, { t: 0.75, a: { 'hip_l.flex': 25, 'knee_l.flex': 50, 'hip_r.flex': 0 } }, { t: 1, a: { 'hip_l.flex': 15, 'hip_r.flex': -10, 'knee_r.flex': 10 } },
    ], camera: { target: [0, 0.9, 0], distance: 3, view: 'anterior' } },
  },
  {
    id: 'estabilizacion-mirada', name: 'Estabilización de la mirada (VOR ×1)', regions: ['cabeza-cuello'], goals: ['Adaptación del reflejo vestíbulo-ocular'], types: ['coordinacion'],
    specialties: ['vestibular'], level: 1, equipment: ['Tarjeta con una letra'], position: 'sedestacion',
    summary: 'Mover la cabeza de lado a lado manteniendo enfocada una letra inmóvil.',
    steps: ['Sujeta una tarjeta con una letra a la altura de los ojos.', 'Gira la cabeza de lado a lado manteniendo la letra nítida.', 'Aumenta la velocidad mientras la letra siga nítida.'],
    cues: ['La letra debe permanecer enfocada'], errors: ['Mover la tarjeta con la cabeza'], progressions: ['De pie', 'Fondo con patrones', 'Movimiento vertical'], regressions: ['Más lento'],
    precautions: ['Puede provocar síntomas transitorios; se dosifica según la tolerancia y la indicación profesional'], consult: ['Vértigo de inicio súbito con otros síntomas neurológicos: atención urgente'],
    primary: ['esternocleidomastoideo'], secondary: ['trapecio'], joints: ['columna-cervical'],
    dosageExample: 'Ejemplo descrito en la guía: varias sesiones al día de 1–2 minutos, dosificadas por un profesional.', refs: ['hall-vestibular-2022'],
    animation: { durationSec: 1.6, base: { ...SIT, angles: { ...SIT.angles, 'shoulder_l.flex': 70, 'elbow_l.flex': 40 } }, frames: [{ t: 0, a: { 'neck.rot': -25 } }, { t: 0.5, a: { 'neck.rot': 25 } }, { t: 1, a: { 'neck.rot': -25 } }], camera: { target: [0, 1.15, 0], distance: 1.2, view: 'superior' } },
  },
  {
    id: 'caminata-aerobica', name: 'Caminata aeróbica', regions: ['pierna-pie', 'pelvis-cadera'], goals: ['Capacidad aeróbica', 'Salud cardiovascular'], types: ['aerobico', 'marcha'],
    specialties: ['cardiovascular', 'respiratoria', 'oncologica', 'geriatrica', 'dolor-persistente', 'comunitaria'], level: 1, equipment: ['Calzado cómodo'], position: 'bipedestacion',
    summary: 'Marcha continua a intensidad moderada controlada por el esfuerzo percibido o la capacidad de hablar.',
    steps: ['Calienta 5 minutos a ritmo suave.', 'Camina a un ritmo que permita hablar pero no cantar.', 'Termina con 5 minutos a ritmo suave.'],
    cues: ['Intensidad moderada'], errors: ['Empezar demasiado rápido'], progressions: ['Más tiempo', 'Pendientes', 'Intervalos'], regressions: ['Sesiones más cortas'],
    precautions: ['Detener ante dolor torácico, mareo o disnea desproporcionada'], consult: ['Enfermedad cardiovascular conocida o síntomas con el esfuerzo: valoración previa'],
    primary: ['gluteo_mayor', 'iliopsoas', 'gastrocnemio', 'soleo', 'tibial_anterior'], secondary: ['vasto_lateral', 'gluteo_medio'], joints: ['cadera', 'rodilla', 'tobillo'],
    dosageExample: 'Referencia poblacional (OMS 2020): 150–300 minutos semanales de actividad aeróbica moderada en adultos; adaptar a la condición de cada persona.', refs: ['bull-who-2020', 'garber-acsm-2011'],
    animation: { durationSec: 1.2, base: { angles: {} }, frames: [], camera: CAM_FULL },
  },
  {
    id: 'apertura-boca-controlada', name: 'Apertura bucal controlada', regions: ['cabeza-cuello'], goals: ['Control del movimiento de la ATM'], types: ['control-motor', 'movilidad'],
    specialties: ['maxilofacial'], level: 1, equipment: ['Espejo'], position: 'sedestacion',
    summary: 'Abrir la boca lentamente frente a un espejo manteniendo la línea media de la mandíbula.',
    steps: ['Coloca la punta de la lengua en el paladar.', 'Abre la boca lentamente sin desviar la mandíbula.', 'Cierra despacio.'],
    cues: ['Movimiento simétrico'], errors: ['Abrir hasta el dolor'], progressions: ['Sin la lengua en el paladar'], regressions: ['Menor apertura'],
    precautions: [], consult: ['Bloqueo mandibular o dolor facial persistente'],
    primary: ['masetero', 'temporal'], secondary: [], joints: ['atm'],
    dosageExample: 'Ejemplo educativo: 10 repeticiones lentas.', refs: ['schiffman-dctmd'],
    animation: { durationSec: 3, base: { ...SIT }, frames: swing({ 'jaw.open': 0 }, { 'jaw.open': 22 }, 0.15), camera: { target: [0, 1.15, 0.05], distance: 0.6, view: 'lateral' } },
  },
];

const GROUND: Record<string, GroundLock> = {
  'extension-rodilla-sentado': 'r', 'flexion-dorsal-tobillo-banda': 'r', 'equilibrio-monopodal': 'l', 'elevacion-talones-excentrica': 'l',
  'step-up': { foot: 'l', h: 0.18 }, 'marcha-tandem': 'auto-y', 'caminata-aerobica': 'auto-y', 'curl-nordico': 'none',
};
for (const e of EXERCISES) {
  if (e.animation.ground) continue;
  e.animation.ground = GROUND[e.id] ?? (e.position === 'bipedestacion' || e.position === 'sedestacion' ? 'both' : 'none');
}

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
