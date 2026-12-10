/**
 * Tipos del motor clínico de PROJECT DIAGNOSIS.
 *
 * Todo el contenido clínico es ficticio y educativo. Los casos son datos declarativos:
 * el motor nunca inventa hallazgos; solo revela lo que cada caso define.
 */

export type SpecialtyId =
  | 'cardiologia'
  | 'neurologia'
  | 'neumologia'
  | 'gastroenterologia'
  | 'endocrinologia'
  | 'nefrologia'
  | 'hematologia'
  | 'oncologia'
  | 'infectologia'
  | 'dermatologia'
  | 'traumatologia'
  | 'pediatria'
  | 'ginecologia'
  | 'psiquiatria'
  | 'emergencias'
  | 'medicina-interna';

export type Difficulty = 1 | 2 | 3 | 4 | 5;

/** Área del hospital virtual donde transcurre el caso. */
export type Setting = 'consulta' | 'urgencias' | 'uci';

/** Prioridad didáctica de 1 (inmediata) a 5 (no urgente), inspirada en escalas de triaje de cinco niveles. */
export type TriagePriority = 1 | 2 | 3 | 4 | 5;

export type ClueKind = 'sintoma' | 'antecedente' | 'signo' | 'resultado' | 'imagen';

/** Pista: unidad mínima de información que el jugador puede descubrir y conectar en la pizarra. */
export interface Clue {
  id: string;
  label: string;
  kind: ClueKind;
}

export interface Vitals {
  /** Frecuencia cardíaca (lpm). */
  hr: number;
  /** Frecuencia respiratoria (rpm). */
  rr: number;
  /** Presión arterial sistólica (mmHg). */
  sbp: number;
  /** Presión arterial diastólica (mmHg). */
  dbp: number;
  /** Temperatura (°C). */
  temp: number;
  /** Saturación periférica de oxígeno (%). */
  spo2: number;
  /** Escala de coma de Glasgow (3–15). */
  gcs: number;
}

export type VitalKey = keyof Vitals;

export interface HistoryItem {
  id: string;
  /** Pregunta que formula el jugador. */
  question: string;
  /** Respuesta del paciente o acompañante. */
  answer: string;
  category: 'enfermedad-actual' | 'antecedentes' | 'medicacion' | 'habitos' | 'familia' | 'revision-sistemas' | 'social';
  clues?: string[];
  /** Minutos simulados que consume la pregunta. */
  minutes?: number;
}

export type ExamSystem =
  | 'general'
  | 'cardiaca'
  | 'pulmonar'
  | 'abdominal'
  | 'neurologica'
  | 'musculoesqueletica'
  | 'piel'
  | 'cabeza-cuello'
  | 'ginecologica';

/** Sonidos sintetizados didácticos disponibles para la auscultación. */
export type SoundId =
  | 'corazon-normal'
  | 'corazon-taquicardia'
  | 'corazon-s3'
  | 'corazon-roce'
  | 'corazon-irregular'
  | 'pulmon-normal'
  | 'pulmon-crepitantes'
  | 'pulmon-sibilancias'
  | 'pulmon-disminuido';

export interface ExamManeuver {
  id: string;
  system: ExamSystem;
  label: string;
  finding: string;
  clues?: string[];
  sound?: SoundId;
  minutes?: number;
}

/* ------------------------------------------------------------------ */
/* Pruebas complementarias                                             */
/* ------------------------------------------------------------------ */

export type TestCategory = 'hematologia' | 'bioquimica' | 'microbiologia' | 'inmunologia' | 'gasometria' | 'imagen' | 'cardiologia' | 'otros';

export interface ReferenceRange {
  low?: number;
  high?: number;
  /** Texto libre cuando el rango depende del contexto (edad, sexo, embarazo, laboratorio). */
  note?: string;
}

export interface AnalyteDef {
  id: string;
  label: string;
  unit: string;
  /** Rango orientativo en adultos. Varía entre laboratorios y métodos. */
  ref: ReferenceRange;
  /** Valor normal típico que se muestra si el caso no define otro. */
  normal: number | string;
  decimals?: number;
}

export interface TestDef {
  id: string;
  label: string;
  short: string;
  category: TestCategory;
  /** Minutos simulados hasta obtener el resultado. */
  minutes: number;
  /** Coste en puntos de recursos (abstracto, no monetario). */
  cost: number;
  /** Para paneles con analitos. Si no hay, el resultado es un informe. */
  analytes?: AnalyteDef[];
  /** Informe normal por defecto para pruebas descriptivas. */
  normalReport?: string;
  description: string;
}

export type TestRelevance = 'clave' | 'util' | 'baja' | 'inapropiada';

/** Representación visual didáctica opcional de una imagen o trazado. */
export type Visual =
  | { kind: 'rx-torax'; findings: RxFinding[] }
  | { kind: 'ecg'; ecg: EcgSpec }
  | { kind: 'tc-craneo'; findings: CtFinding[] }
  | { kind: 'eco'; findings: EcoFinding[] }
  | { kind: 'rx-cadera'; findings: ('fractura-cuello-izq' | 'normal')[] }
  | { kind: 'microscopia'; organism: MicroscopyId }
  | { kind: 'frotis'; finding: SmearId };

export type RxFinding =
  | 'normal'
  | 'consolidacion-lid'
  | 'consolidacion-lii'
  | 'cardiomegalia'
  | 'edema-intersticial'
  | 'derrame-bilateral'
  | 'hiperinsuflacion'
  | 'atrapamiento-aereo'
  | 'neumoperitoneo';
export type CtFinding = 'normal' | 'hipodensidad-acm-izq' | 'hemorragia';
export type EcoFinding = 'normal' | 'apendice-engrosado' | 'liquido-libre-pelvis' | 'utero-vacio' | 'masa-anexial-der' | 'riñon-normal';
export type MicroscopyId = 'cocos-gram-pos-racimos' | 'cocos-gram-pos-cadenas' | 'diplococos-gram-pos' | 'bacilos-gram-neg' | 'diplococos-gram-neg' | 'levaduras';
export type SmearId = 'normal' | 'microcitosis-hipocromia' | 'blastos' | 'esquistocitos';

export interface EcgSpec {
  rhythm: 'sinusal' | 'fa' | 'taquicardia-sinusal' | 'bradicardia-sinusal';
  rate: number;
  /** Elevación del ST en mm por derivación (positivo eleva, negativo deprime). */
  st?: Partial<Record<EcgLead, number>>;
  /** Ondas T picudas (p. ej. hiperpotasemia). */
  peakedT?: boolean;
  prMs?: number;
  qrsMs?: number;
  qtMs?: number;
  /** Infradesnivel difuso del PR (pericarditis). */
  prDepression?: boolean;
}

export type EcgLead = 'I' | 'II' | 'III' | 'aVR' | 'aVL' | 'aVF' | 'V1' | 'V2' | 'V3' | 'V4' | 'V5' | 'V6';

export interface CaseTest {
  test: string;
  relevance: TestRelevance;
  /** Valores que se apartan de la normalidad (id de analito → valor). El resto se muestra con el valor normal del catálogo. */
  values?: Record<string, number | string>;
  /** Informe textual (pruebas descriptivas o comentario del laboratorio). */
  report?: string;
  visual?: Visual;
  clues?: string[];
  /** Por qué la prueba es o no pertinente en este caso. */
  rationale: string;
}

/* ------------------------------------------------------------------ */
/* Diagnóstico, decisiones y evolución                                 */
/* ------------------------------------------------------------------ */

export interface DiagnosisOption {
  id: string;
  label: string;
  /** Pistas que apoyan este diagnóstico. */
  supports: string[];
  /** Pistas que lo hacen menos probable. */
  against: string[];
  explanation: string;
}

export type ActionCategory = 'estabilizacion' | 'monitorizacion' | 'tratamiento' | 'interconsulta' | 'disposicion' | 'educacion';
export type ActionRating = 'esencial' | 'apropiada' | 'neutral' | 'innecesaria' | 'perjudicial';

/** Efecto fisiológico simulado de una acción en escenarios de urgencias. */
export interface VitalEffect {
  vital: VitalKey;
  /** Cambio absoluto aplicado tras `delay` minutos. */
  delta: number;
  delay?: number;
}

export interface ClinicalAction {
  id: string;
  label: string;
  category: ActionCategory;
  rating: ActionRating;
  feedback: string;
  minutes?: number;
  effects?: VitalEffect[];
  /** Pistas que se revelan al observar la respuesta a la acción (p. ej. respuesta a un tratamiento). */
  clues?: string[];
  /** Si la acción resuelve una regla de deterioro. */
  resolves?: string[];
}

/** Regla de deterioro: si en `atMinute` no se ha realizado alguna acción de `unlessActions`, se aplican los efectos. */
export interface DeteriorationRule {
  id: string;
  atMinute: number;
  unlessActions: string[];
  effects: VitalEffect[];
  message: string;
}

export type EmergencyKind =
  | 'dificultad-respiratoria'
  | 'sepsis'
  | 'dolor-toracico'
  | 'alteracion-conciencia'
  | 'anafilaxia'
  | 'cetoacidosis'
  | 'ictus'
  | 'infeccion-snc'
  | 'hemorragia';

export interface EmergencyScenario {
  /** Tipo de escenario (para catálogos y filtros). */
  scenario: EmergencyKind;
  /** Variables monitorizadas en pantalla. */
  monitored: VitalKey[];
  /** Acciones que deben hacerse antes de 'criticalWindow' minutos. */
  criticalActions: string[];
  criticalWindow: number;
  deterioration: DeteriorationRule[];
  /** Fracaso: si se cumple alguna condición, el escenario termina con desenlace desfavorable simulado. */
  failure: { vital: VitalKey; op: '<' | '>'; value: number; message: string }[];
  /** Éxito: todas las acciones críticas realizadas y constantes dentro de los límites. */
  successMessage: string;
  timeLimit: number;
}

export interface Reference {
  id: string;
  citation: string;
  /** Tipo de fuente. */
  type: 'guia' | 'articulo' | 'libro' | 'criterio';
  url?: string;
}

export interface EditorialReview {
  status: 'borrador' | 'revision-pendiente' | 'revisado';
  note: string;
  lastUpdated: string;
}

export interface ClinicalCase {
  id: string;
  title: string;
  /** Título que no revela el diagnóstico (lo que ve el jugador antes de terminar). */
  teaser: string;
  specialty: SpecialtyId;
  secondarySpecialties?: SpecialtyId[];
  difficulty: Difficulty;
  setting: Setting;
  triage: TriagePriority;
  tags: ('tutorial' | 'ambiguo' | 'investigador' | 'emergencia' | 'pediatrico')[];
  patient: {
    alias: string;
    age: number;
    ageUnit?: 'años' | 'meses';
    sex: 'F' | 'M';
    context: string;
  };
  chiefComplaint: string;
  hpi: string;
  background: string[];
  initialVitals: Vitals;
  clues: Clue[];
  /** Pistas visibles desde el inicio (motivo de consulta y constantes). */
  initialClues: string[];
  history: HistoryItem[];
  exam: ExamManeuver[];
  tests: CaseTest[];
  diagnoses: DiagnosisOption[];
  correctDiagnosis: string;
  /** Diagnósticos aceptables con crédito parcial (p. ej. categoría correcta pero menos específica). */
  acceptableDiagnoses?: string[];
  /** Diagnósticos alternativos que el jugador debería mantener en el diferencial. */
  keyDifferentials: string[];
  actions: ClinicalAction[];
  emergency?: EmergencyScenario;
  /** Mensajes de evolución temporal no ligados a deterioro (p. ej. resultados que cambian la situación). */
  timeline?: { atMinute: number; message: string }[];
  outcome: string;
  pathophysiology: string;
  teachingPoints: string[];
  objectives: string[];
  /** Si el caso enseña a reconocer incertidumbre (no hay una pista decisiva única). */
  uncertaintyNote?: string;
  references: string[];
  relatedLessons: string[];
  relatedOrgans: string[];
  review: EditorialReview;
}

/* ------------------------------------------------------------------ */
/* Estado de una sesión de juego                                       */
/* ------------------------------------------------------------------ */

export type Phase = 'briefing' | 'investigacion' | 'diagnostico' | 'manejo' | 'informe';

export type LogEntry =
  | { t: number; type: 'inicio' }
  | { t: number; type: 'pregunta'; id: string }
  | { t: number; type: 'exploracion'; id: string }
  | { t: number; type: 'prueba'; id: string }
  | { t: number; type: 'accion'; id: string }
  | { t: number; type: 'hipotesis-anadida'; id: string }
  | { t: number; type: 'hipotesis-descartada'; id: string; reason?: string }
  | { t: number; type: 'vinculo'; clue: string; dx: string; relation: LinkRelation | null }
  | { t: number; type: 'evento'; message: string }
  | { t: number; type: 'fase'; phase: Phase }
  | { t: number; type: 'esperar'; minutes: number };

export type LinkRelation = 'apoya' | 'contradice';

export interface Hypothesis {
  dx: string;
  status: 'activa' | 'descartada';
  /** Pista → relación declarada por el jugador. */
  links: Record<string, LinkRelation>;
}

export interface DiagnosisSubmission {
  primary: string;
  differentials: string[];
  /** Confianza declarada: 'alta' | 'moderada' | 'baja'. */
  confidence: 'alta' | 'moderada' | 'baja';
}

export interface SessionState {
  caseId: string;
  phase: Phase;
  /** Minutos simulados transcurridos. */
  clock: number;
  resourcesUsed: number;
  askedHistory: string[];
  performedExam: string[];
  /** Pruebas solicitadas y minuto en que se pidieron. El resultado está disponible en at + minutos de la prueba. */
  orderedTests: { id: string; at: number }[];
  performedActions: string[];
  discoveredClues: string[];
  hypotheses: Hypothesis[];
  vitals: Vitals;
  vitalsHistory: { t: number; vitals: Vitals }[];
  appliedRules: string[];
  pendingEffects: { at: number; vital: VitalKey; delta: number }[];
  log: LogEntry[];
  submission?: DiagnosisSubmission;
  /** Desenlace en escenarios de urgencias. */
  emergencyOutcome?: 'en-curso' | 'estabilizado' | 'deterioro';
  emergencyMessage?: string;
  startedAt: number;
  finishedAt?: number;
}

export type SessionEvent =
  | { type: 'START'; now: number }
  | { type: 'ASK'; id: string }
  | { type: 'EXAMINE'; id: string }
  | { type: 'ORDER_TEST'; id: string }
  | { type: 'ACTION'; id: string }
  | { type: 'WAIT'; minutes: number }
  | { type: 'ADD_HYPOTHESIS'; dx: string }
  | { type: 'DISCARD_HYPOTHESIS'; dx: string; reason?: string }
  | { type: 'RESTORE_HYPOTHESIS'; dx: string }
  | { type: 'LINK'; clue: string; dx: string; relation: LinkRelation | null }
  | { type: 'GO_TO_DIAGNOSIS' }
  | { type: 'BACK_TO_INVESTIGATION' }
  | { type: 'SUBMIT_DIAGNOSIS'; submission: DiagnosisSubmission }
  | { type: 'FINISH'; now: number };

/* ------------------------------------------------------------------ */
/* Evaluación                                                          */
/* ------------------------------------------------------------------ */

export interface ScoreBreakdown {
  diagnostico: number;
  diferencial: number;
  investigacion: number;
  seguridad: number;
  razonamiento: number;
}

export interface FeedbackItem {
  tone: 'bien' | 'mejorable' | 'riesgo' | 'info';
  title: string;
  detail: string;
  lesson?: string;
}

export interface CaseEvaluation {
  caseId: string;
  total: number;
  breakdown: ScoreBreakdown;
  maxBreakdown: ScoreBreakdown;
  grade: 'Excelente' | 'Sólido' | 'Aceptable' | 'En desarrollo';
  diagnosisCorrect: boolean;
  diagnosisPartial: boolean;
  safetyIssues: number;
  feedback: FeedbackItem[];
  missedKeyTests: string[];
  unnecessaryTests: string[];
  missedEssentialActions: string[];
  harmfulActions: string[];
  clueReview: { clue: string; supportsCorrect: boolean; pointsTo: string[] }[];
  linkAccuracy: { correct: number; incorrect: number };
  recommendedLessons: string[];
  xp: number;
}
