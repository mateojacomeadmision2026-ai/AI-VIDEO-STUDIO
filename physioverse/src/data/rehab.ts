/**
 * Centro de rehabilitación: salas temáticas. Cada condición enlaza con contenidos
 * reales de la app (lesiones, ejercicios, estructuras, simulaciones).
 */
export interface RoomCondition {
  id: string;
  name: string;
  summary: string;
  injury?: string;
  structures: string[];
  exercises: string[];
  principles: string[];
  refs: string[];
}

export interface Room {
  id: string;
  letter: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  /** Simulación interactiva propia de la sala. */
  tool: 'condiciones' | 'fitts' | 'aterrizaje' | 'respiracion' | 'equilibrio' | 'mano' | 'acuatica' | 'laboratorio';
  conditions: RoomCondition[];
  refs: string[];
}

const C = (id: string, name: string, summary: string, structures: string[], exercises: string[], principles: string[], refs: string[], injury?: string): RoomCondition => ({ id, name, summary, structures, exercises, principles, refs, ...(injury ? { injury } : {}) });

export const ROOMS: Room[] = [
  {
    id: 'sala-a', letter: 'A', name: 'Rehabilitación musculoesquelética', icon: 'bone', color: '#4cc3ff', tool: 'condiciones',
    description: 'Experiencias guiadas de condiciones musculoesqueléticas frecuentes: anatomía implicada, principios y ejercicios demostrativos.',
    refs: ['george-lbp-2021', 'martin-ankle-2021'],
    conditions: [
      C('esguince-tobillo', 'Esguince de tobillo', 'Lesión de ligamentos laterales por inversión.', ['ataa', 'calcaneofibular', 'fibular_largo'], ['movilidad-tobillo', 'elevacion-talones', 'equilibrio-monopodal'], ['Carga funcional temprana tolerada', 'Recuperar la flexión dorsal', 'Entrenar el equilibrio para prevenir recidivas'], ['martin-ankle-2021'], 'esguince-tobillo'),
      C('rodilla-lca', 'Lesiones de rodilla (LCA)', 'Inestabilidad tras rotura del LCA.', ['lca', 'menisco_medial', 'vasto_medial'], ['cuadriceps-isometrico', 'sentadilla', 'step-up'], ['Extensión completa y activación del cuádriceps', 'Fuerza y control neuromuscular', 'Retorno por criterios'], ['logerstedt-knee-2017'], 'lesion-lca'),
      C('hombro', 'Recuperación funcional de hombro', 'Dolor y limitación de la elevación.', ['supraespinoso', 'infraespinoso', 'deltoides', 'serrato_anterior'], ['pendulo-codman', 'rotacion-externa-banda', 'flexion-hombro', 'remo-banda'], ['Educación sobre la carga', 'Fortalecimiento del manguito y escapular progresivo'], ['lewis-rcrsp'], 'rotura-manguito'),
      C('tendinopatias', 'Tendinopatías', 'Dolor ligado a la carga del tendón.', ['tendon_calcaneo', 'gastrocnemio', 'soleo'], ['elevacion-talones', 'elevacion-talones-excentrica'], ['Gestionar la carga', 'Ejercicio progresivo monitorizando la respuesta en 24 h'], ['martin-achilles-2018'], 'tendinopatia-aquilea'),
      C('lumbar', 'Dolor lumbar', 'Mayoritariamente inespecífico.', ['vertebras_lumbares', 'multifido', 'erector_espinal'], ['bird-dog', 'gato-camello', 'puente-gluteo', 'caminata-aerobica'], ['Educación', 'Mantenerse activo', 'Ejercicio que la persona pueda mantener'], ['george-lbp-2021', 'nice-ng59'], 'dolor-lumbar-persistente'),
      C('cervical', 'Dolor cervical', 'Dolor de cuello con o sin limitación de movilidad.', ['esternocleidomastoideo', 'trapecio', 'vertebras_cervicales'], ['retraccion-cervical', 'remo-banda'], ['Ejercicio y movilidad', 'Descartar señales de alarma (traumatismo, síntomas neurológicos)'], ['blanpied-neck-2017']),
      C('fractura', 'Fracturas consolidadas', 'Rigidez y debilidad tras inmovilización.', ['radio', 'huesos_mano'], ['pronosupinacion', 'flexion-extension-muneca', 'prension-cilindrica'], ['Movilidad progresiva', 'Fuerza y función'], ['gurtner-wound-2008'], 'fractura-radio-distal'),
      C('posquirurgica', 'Recuperación posquirúrgica', 'Restricción del rango tras cirugía de rodilla.', ['cartilago_femoral', 'vasto_medial'], ['deslizamiento-talon', 'cuadriceps-isometrico', 'elevacion-pierna-recta'], ['Respetar indicaciones quirúrgicas', 'Prioridad a la extensión'], ['logerstedt-knee-2017'], 'rigidez-postquirurgica-rodilla'),
      C('debilidad', 'Debilidad muscular', 'Pérdida de fuerza por desuso o enfermedad.', ['vasto_lateral', 'gluteo_mayor'], ['sentarse-levantarse', 'sentadilla', 'puente-gluteo'], ['Sobrecarga progresiva', 'Especificidad de la tarea'], ['garber-acsm-2011', 'dent-sarcopenia-2018']),
      C('rigidez', 'Rigidez y limitación del rango', 'Pérdida de movilidad articular.', ['capsula_glenohumeral'], ['pendulo-codman', 'deslizamiento-talon', 'estiramiento-isquiotibiales'], ['Movilidad frecuente y dentro de la tolerancia'], ['norkin-goniometry']),
    ],
  },
  { id: 'sala-b', letter: 'B', name: 'Rehabilitación neurológica', icon: 'brain', color: '#8b6cff', tool: 'fitts', description: 'Control motor, coordinación, equilibrio y marcha. Incluye una prueba interactiva de la ley de Fitts que mide tus propios movimientos.', refs: ['winstein-stroke-2016', 'schmidt-motor', 'osborne-parkinson-2022'],
    conditions: [
      C('control-motor', 'Control motor y alcance', 'Planificación y precisión del movimiento.', ['deltoides', 'triceps_braquial', 'plexo_braquial'], ['flexion-hombro', 'oposicion-pulgar'], ['Práctica variable y orientada a tareas', 'Retroalimentación decreciente'], ['schmidt-motor']),
      C('ictus', 'Rehabilitación funcional tras ictus', 'Hemiparesia y alteración de la marcha.', ['medula_espinal', 'tibial_anterior', 'recto_femoral'], ['sentarse-levantarse', 'flexion-dorsal-tobillo-banda', 'prension-cilindrica'], ['Práctica intensiva y repetitiva de tareas significativas'], ['winstein-stroke-2016']),
      C('parkinson', 'Alteraciones de la movilidad en Parkinson', 'Bradicinesia y marcha festinante.', ['gluteo_mayor', 'iliopsoas'], ['caminata-aerobica', 'marcha-tandem', 'sentarse-levantarse'], ['Ejercicio aeróbico y de fuerza', 'Señales externas para la marcha'], ['osborne-parkinson-2022']),
      C('propiocepcion', 'Propiocepción y coordinación', 'Integración sensoriomotora.', ['fibular_largo', 'gluteo_medio'], ['equilibrio-monopodal', 'marcha-tandem'], ['Progresión de la dificultad sensorial'], ['hall-vestibular-2022']),
    ] },
  { id: 'sala-c', letter: 'C', name: 'Rehabilitación deportiva', icon: 'run', color: '#3ddc97', tool: 'aterrizaje', description: 'Mecánica de saltos y aterrizajes, cambios de dirección, fuerza y criterios educativos de retorno al deporte.', refs: ['ardern-rts', 'grindem-delaware-oslo'],
    conditions: [
      C('aterrizaje', 'Aterrizaje y valgo dinámico', 'Control de la rodilla al aterrizar.', ['lca', 'gluteo_medio', 'vasto_lateral'], ['sentadilla', 'step-up', 'zancada'], ['Calidad del aterrizaje', 'Fuerza de cadera y rodilla'], ['logerstedt-knee-2017'], 'lesion-lca'),
      C('esprint', 'Carrera y esprint', 'Demanda de isquiotibiales.', ['biceps_femoral', 'semitendinoso'], ['curl-nordico', 'puente-gluteo'], ['Fuerza excéntrica', 'Exposición progresiva a velocidad'], ['munich-muscle'], 'lesion-isquiotibiales'),
      C('tobillo-dep', 'Tobillo del deportista', 'Prevención de esguinces.', ['ataa', 'fibular_corto'], ['equilibrio-monopodal'], ['Equilibrio y control neuromuscular'], ['martin-ankle-2021'], 'esguince-tobillo'),
    ] },
  { id: 'sala-d', letter: 'D', name: 'Rehabilitación cardiorrespiratoria', icon: 'lungs', color: '#5ac8fa', tool: 'respiracion', description: 'Mecánica respiratoria, diafragma, expansión torácica y respuesta fisiológica al ejercicio.', refs: ['west-respiratory', 'spruit-pr-2013', 'dibben-cardiac-2021'],
    conditions: [
      C('epoc', 'Disnea en EPOC', 'Limitación de la tolerancia al esfuerzo.', ['diafragma', 'costillas'], ['labios-fruncidos', 'respiracion-diafragmatica', 'caminata-aerobica'], ['Entrenamiento físico + educación'], ['spruit-pr-2013']),
      C('cardiaca', 'Rehabilitación cardiaca', 'Tras un evento coronario.', ['aorta'], ['caminata-aerobica', 'sentarse-levantarse'], ['Ejercicio aeróbico supervisado según riesgo'], ['dibben-cardiac-2021']),
    ] },
  { id: 'sala-e', letter: 'E', name: 'Equilibrio y sistema vestibular', icon: 'balance', color: '#2dd4bf', tool: 'equilibrio', description: 'Control postural, integración sensorial, transferencia de peso y marcha con desafíos.', refs: ['hall-vestibular-2022', 'sherrington-falls-2019'],
    conditions: [
      C('vestibular', 'Hipofunción vestibular', 'Inestabilidad y visión borrosa con los movimientos de la cabeza.', ['craneo'], ['estabilizacion-mirada', 'marcha-tandem'], ['Adaptación, habituación y equilibrio'], ['hall-vestibular-2022']),
      C('caidas', 'Riesgo de caídas', 'Personas mayores con caídas.', ['gluteo_medio', 'soleo'], ['equilibrio-monopodal', 'sentarse-levantarse', 'marcha-tandem'], ['Ejercicio de equilibrio progresivo y funcional'], ['sherrington-falls-2019']),
    ] },
  { id: 'sala-f', letter: 'F', name: 'Rehabilitación de mano', icon: 'hand', color: '#f472b6', tool: 'mano', description: 'Falanges, metacarpianos, carpo, tendones flexores y extensores; pinzas, prensión y coordinación fina con una mano 3D articulada.', refs: ['moore-anatomy'],
    conditions: [
      C('tunel', 'Túnel carpiano', 'Compresión del nervio mediano.', ['nervio_mediano', 'retinaculo_flexor'], ['deslizamientos-tendinosos', 'oposicion-pulgar'], ['Educación, férula nocturna, deslizamientos'], ['moore-anatomy'], 'sindrome-tunel-carpiano'),
      C('radio', 'Tras fractura de radio distal', 'Rigidez y pérdida de prensión.', ['radio'], ['pronosupinacion', 'flexion-extension-muneca', 'prension-cilindrica'], ['Movilidad y fuerza progresivas'], ['gurtner-wound-2008'], 'fractura-radio-distal'),
      C('nervio-radial', 'Lesión del nervio radial', 'Mano caída.', ['nervio_radial', 'extensor_dedos'], ['deslizamientos-tendinosos'], ['Ortesis y mantenimiento del rango'], ['seddon-1943'], 'lesion-nervio-radial'),
    ] },
  { id: 'sala-g', letter: 'G', name: 'Rehabilitación acuática', icon: 'water', color: '#38bdf8', tool: 'acuatica', description: 'Principios físicos del agua: flotación, empuje, presión hidrostática y resistencia al avance, con calculadoras basadas en ecuaciones físicas.', refs: ['becker-aquatic-2009'], conditions: [] },
  { id: 'sala-h', letter: 'H', name: 'Laboratorio de ejercicio terapéutico', icon: 'exercise', color: '#ff9f43', tool: 'laboratorio', description: 'Elige una región corporal, explora ejercicios, visualiza su ejecución en 3D y estudia las estructuras implicadas.', refs: ['garber-acsm-2011'], conditions: [] },
];

export const ROOM_BY_ID: Record<string, Room> = Object.fromEntries(ROOMS.map((r) => [r.id, r]));
