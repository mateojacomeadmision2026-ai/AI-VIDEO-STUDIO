import { MUSCLES } from './anatomy/muscles';

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  body: string[];
  keyPoints: string[];
  links: { label: string; path: string }[];
  refs: string[];
}

export interface Subject {
  id: string;
  name: string;
  level: 'principiante' | 'intermedio' | 'avanzado';
  icon: string;
  description: string;
  syllabus: string[];
  lessons: Lesson[];
}

export interface Question {
  id: string;
  subject: string;
  difficulty: 1 | 2 | 3;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  refs?: string[];
  structure?: string;
  specialties?: string[];
}

const L = (id: string, title: string, minutes: number, body: string[], keyPoints: string[], links: { label: string; path: string }[] = [], refs: string[] = []): Lesson => ({ id, title, minutes, body, keyPoints, links, refs });

export const SUBJECTS: Subject[] = [
  { id: 'anatomia', name: 'Anatomía humana', level: 'principiante', icon: 'atlas', description: 'Organización del cuerpo, terminología anatómica y sistemas osteomuscular, articular y neurovascular.',
    syllabus: ['Posición anatómica y planos', 'Terminología de dirección', 'Huesos y articulaciones', 'Músculos: origen, inserción, acción', 'Nervios y vasos principales'],
    lessons: [
      L('anat-1', 'Posición anatómica, planos y ejes', 8, ['La posición anatómica es la referencia para describir el cuerpo: de pie, mirada al frente, brazos a los costados con las palmas hacia delante y pies juntos.', 'Los tres planos cardinales son el sagital (divide en derecha e izquierda), el frontal o coronal (anterior y posterior) y el transversal (superior e inferior). Cada movimiento ocurre en un plano alrededor de un eje perpendicular a él: la flexión de rodilla ocurre en el plano sagital alrededor de un eje mediolateral.', 'Términos como medial, lateral, proximal, distal, superficial y profundo describen relaciones entre estructuras y evitan ambigüedades.'], ['Toda descripción parte de la posición anatómica', 'Plano y eje son perpendiculares', 'Sagital–mediolateral, frontal–anteroposterior, transversal–vertical'], [{ label: 'Planos y ejes en el laboratorio', path: '/biomecanica?tab=planos' }], ['moore-anatomy']),
      L('anat-2', 'Origen, inserción y acción muscular', 10, ['Por convención, el origen es la inserción más proximal o más fija y la inserción la más distal o móvil; en cadena cerrada los papeles pueden invertirse.', 'La acción de un músculo depende de la línea de tracción respecto al eje articular: un músculo que pasa por delante del eje de la rodilla (cuádriceps) la extiende; uno que pasa por detrás (isquiotibiales), la flexiona.', 'Los músculos biarticulares, como el recto femoral, actúan sobre dos articulaciones y su eficacia depende de la posición de ambas.'], ['La acción depende de la línea de tracción y del eje', 'En cadena cerrada el "origen" puede moverse', 'Los biarticulares dependen de dos articulaciones'], [{ label: 'Ver el recto femoral en el atlas', path: '/atlas/recto_femoral' }], ['moore-anatomy', 'neumann-kinesiology']),
    ] },
  { id: 'anatomia-palpatoria', name: 'Anatomía palpatoria', level: 'principiante', icon: 'hand', description: 'Localización de relieves óseos, tendones y vientres musculares en la superficie corporal.',
    syllabus: ['Referencias óseas del miembro inferior', 'Referencias del miembro superior', 'Columna y pelvis'],
    lessons: [L('palp-1', 'Relieves óseos clave', 8, ['La palpación se apoya en relieves óseos constantes: espina ilíaca anterosuperior, trocánter mayor, epicóndilos, maléolos, apófisis espinosas.', 'Estos puntos sirven también de referencia para la goniometría: por ejemplo, en la flexión de rodilla el fulcro se sitúa sobre el epicóndilo lateral del fémur.', 'El modelo 3D permite relacionar cada relieve con la estructura profunda; la palpación real requiere práctica supervisada.'], ['Los relieves óseos guían la palpación', 'Son referencias para la goniometría'], [{ label: 'Goniómetro virtual', path: '/evaluacion?tab=goniometro' }], ['norkin-goniometry', 'moore-anatomy'])] },
  { id: 'anatomia-funcional', name: 'Anatomía funcional', level: 'intermedio', icon: 'run', description: 'Relación entre estructura y función en tareas reales: marcha, levantarse, alcanzar, agarrar.',
    syllabus: ['Sinergias musculares', 'Cadenas cinéticas abierta y cerrada', 'Músculos en la marcha'],
    lessons: [L('afun-1', 'Cadena cinética abierta y cerrada', 9, ['En cadena cinética abierta el segmento distal se mueve libremente (extensión de rodilla sentado); en cadena cerrada está fijo y se mueven los segmentos proximales (sentadilla).', 'Ambas modalidades cargan los tejidos de forma distinta. Por ejemplo, la tensión en el LCA es mayor en los últimos grados de extensión en cadena abierta que en una sentadilla.', 'La elección depende del objetivo, de la fase de recuperación y de la tolerancia de la persona.'], ['Abierta: distal libre; cerrada: distal fijo', 'Diferente distribución de cargas'], [{ label: 'Extensión de rodilla sentado', path: '/ejercicios/extension-rodilla-sentado' }, { label: 'Sentadilla', path: '/ejercicios/sentadilla' }], ['neumann-kinesiology'])] },
  { id: 'fisiologia', name: 'Fisiología humana', level: 'principiante', icon: 'heart', description: 'Funcionamiento de los sistemas muscular, cardiovascular, respiratorio y nervioso.',
    syllabus: ['Contracción muscular', 'Sistema cardiovascular', 'Ventilación', 'Homeostasis'],
    lessons: [L('fisio-1', 'Tipos de contracción muscular', 7, ['En la contracción concéntrica el músculo se acorta mientras genera tensión; en la excéntrica se alarga mientras la genera (frenando un movimiento); en la isométrica no cambia su longitud total.', 'Las acciones excéntricas pueden generar más fuerza con menor coste metabólico y son habituales en el control del descenso (bajar escaleras, sentarse).'], ['Concéntrica: acortamiento', 'Excéntrica: alargamiento controlado', 'Isométrica: sin cambio de longitud'], [{ label: 'Curl nórdico (excéntrico)', path: '/ejercicios/curl-nordico' }], ['acsm-guidelines'])] },
  { id: 'neuroanatomia', name: 'Neuroanatomía', level: 'intermedio', icon: 'brain', description: 'Sistema nervioso central y periférico relevante para el movimiento.',
    syllabus: ['Médula espinal y raíces', 'Plexos braquial y lumbosacro', 'Nervios periféricos y territorios'],
    lessons: [L('neuro-1', 'Plexo braquial y nervios del miembro superior', 10, ['El plexo braquial se forma con los ramos anteriores de C5 a T1 y origina, entre otros, los nervios musculocutáneo, axilar, radial, mediano y cubital.', 'Cada nervio tiene un territorio motor y sensitivo característico: el radial extiende la muñeca y los dedos; el mediano participa en la pinza y la oposición; el cubital controla la mayor parte de los músculos intrínsecos de la mano.'], ['C5–T1 forman el plexo braquial', 'Radial: extensión; mediano: oposición; cubital: intrínsecos'], [{ label: 'Nervios en el atlas', path: '/atlas?preset=neurovascular' }], ['moore-anatomy'])] },
  { id: 'neurofisiologia', name: 'Neurofisiología', level: 'avanzado', icon: 'brain', description: 'Bases del control neural del movimiento, reflejos y dolor.',
    syllabus: ['Unidad motora', 'Reflejos', 'Nocicepción y dolor'],
    lessons: [L('nfis-1', 'Unidad motora y reclutamiento', 8, ['Una unidad motora es una motoneurona y las fibras musculares que inerva. La fuerza aumenta reclutando más unidades y aumentando su frecuencia de descarga.', 'Por lo general se reclutan primero las unidades pequeñas (principio del tamaño), lo que permite un control fino a bajas fuerzas.'], ['Unidad motora = motoneurona + fibras', 'Principio del tamaño'], [], ['schmidt-motor'])] },
  { id: 'histologia', name: 'Histología relevante', level: 'intermedio', icon: 'sparkles', description: 'Estructura microscópica de músculo, tendón, ligamento, cartílago y hueso.',
    syllabus: ['Tejido conectivo denso', 'Cartílago hialino y fibrocartílago', 'Músculo esquelético'],
    lessons: [L('histo-1', 'Tendón y ligamento', 8, ['Tendones y ligamentos son tejido conectivo denso regular, formado sobre todo por colágeno tipo I alineado en la dirección de la carga.', 'Su baja vascularización explica una adaptación y reparación más lentas que las del músculo.'], ['Colágeno tipo I alineado', 'Reparación lenta por baja vascularización'], [{ label: 'Reparación tisular', path: '/lesiones?tab=reparacion' }], ['gurtner-wound-2008'])] },
  { id: 'biomecanica', name: 'Biomecánica', level: 'intermedio', icon: 'biomech', description: 'Cinemática, cinética, palancas y momentos articulares.',
    syllabus: ['Cinemática y cinética', 'Palancas', 'Momento de fuerza', 'Centro de masa'],
    lessons: [
      L('bio-1', 'Momento de fuerza y brazo de momento', 10, ['El momento (torque) es la tendencia de una fuerza a producir rotación: M = F × d, donde d es la distancia perpendicular entre la línea de acción de la fuerza y el eje (brazo de momento).', 'Al sostener un peso con el codo a 90°, el brazo de momento del peso es máximo; con el codo extendido hacia abajo, es casi nulo.', 'Los músculos suelen tener brazos de momento pequeños: por eso deben generar fuerzas mucho mayores que la carga externa.'], ['M = F × d⊥', 'El brazo de momento cambia con el ángulo', 'Los músculos trabajan con desventaja mecánica'], [{ label: 'Simulador de fuerzas', path: '/biomecanica?tab=fuerzas' }], ['winter-biomechanics', 'neumann-kinesiology']),
      L('bio-2', 'Centro de masa y base de sustentación', 8, ['Una persona está en equilibrio estático cuando la proyección vertical de su centro de masa cae dentro de la base de sustentación.', 'Ampliar la base (separar los pies, usar un bastón) aumenta la estabilidad; elevar el centro de masa o reducir la base la disminuye.'], ['Proyección del centro de masa dentro de la base', 'Más base = más estabilidad'], [{ label: 'Centro de masa interactivo', path: '/biomecanica?tab=estabilidad' }], ['winter-biomechanics']),
    ] },
  { id: 'kinesiologia', name: 'Kinesiología', level: 'intermedio', icon: 'run', description: 'Estudio del movimiento humano y la función muscular en las articulaciones.',
    syllabus: ['Artrocinemática', 'Ritmo escapulohumeral', 'Mecánica de la rodilla'],
    lessons: [L('kin-1', 'Ritmo escapulohumeral', 7, ['Elevar el brazo combina movimiento glenohumeral y rotación superior de la escápula. Clásicamente se describió una proporción aproximada de 2:1 por encima de los primeros grados.', 'La proporción varía entre personas, planos y rangos; es un modelo útil para entender por qué una disfunción escapular afecta a la elevación del brazo.'], ['Elevación = glenohumeral + escapulotorácica', '≈2:1 como aproximación clásica'], [{ label: 'Simular la elevación del hombro', path: '/biomecanica?tab=articular&joint=hombro' }], ['inman-1944', 'neumann-kinesiology'])] },
  { id: 'patologia-general', name: 'Patología general', level: 'principiante', icon: 'injury', description: 'Inflamación, reparación, degeneración y respuesta del organismo a la lesión.',
    syllabus: ['Inflamación', 'Reparación y regeneración', 'Señales de alarma'],
    lessons: [L('pat-1', 'Inflamación y reparación', 8, ['La reparación tisular sigue fases superpuestas: hemostasia, inflamación, proliferación y remodelación.', 'La inflamación inicial es necesaria. La carga adecuada en las fases posteriores favorece la organización del nuevo tejido.'], ['Fases superpuestas', 'La inflamación es parte normal de la reparación'], [{ label: 'Animación de la reparación tisular', path: '/lesiones?tab=reparacion' }], ['gurtner-wound-2008'])] },
  { id: 'patologia-me', name: 'Patología musculoesquelética', level: 'intermedio', icon: 'bone', description: 'Lesiones y enfermedades frecuentes del aparato locomotor.',
    syllabus: ['Lesiones ligamentosas', 'Tendinopatías', 'Lesiones musculares', 'Fracturas', 'Artrosis'],
    lessons: [L('pme-1', 'Lesiones ligamentosas de rodilla y tobillo', 10, ['El ligamento talofibular anterior es el más afectado en el esguince lateral de tobillo; el LCA se lesiona con frecuencia en mecanismos sin contacto con valgo y rotación.', 'Los ligamentos limitan movimientos específicos; conocer su función permite comprender el mecanismo de lesión y las pruebas clínicas.'], ['LTFA: inversión con flexión plantar', 'LCA: traslación anterior de la tibia y rotación'], [{ label: 'Simulador de lesiones', path: '/lesiones' }], ['martin-ankle-2021', 'logerstedt-knee-2017'])] },
  { id: 'fisiologia-ejercicio', name: 'Fisiología del ejercicio', level: 'intermedio', icon: 'heart', description: 'Respuestas agudas y adaptaciones crónicas al ejercicio.',
    syllabus: ['Sistemas energéticos', 'Respuesta cardiovascular', 'Principios del entrenamiento (FITT)'],
    lessons: [L('fej-1', 'Principios FITT del entrenamiento', 8, ['La prescripción de ejercicio se describe con Frecuencia, Intensidad, Tiempo y Tipo, más volumen y progresión.', 'La intensidad aeróbica puede guiarse por la frecuencia cardiaca, la escala de esfuerzo percibido o la prueba del habla; la de fuerza, por la carga relativa o las repeticiones en reserva.'], ['Frecuencia, Intensidad, Tiempo, Tipo', 'La progresión es gradual'], [{ label: 'Escala de esfuerzo percibido', path: '/evaluacion?tab=borg' }], ['garber-acsm-2011', 'acsm-guidelines'])] },
  { id: 'control-motor', name: 'Control y aprendizaje motor', level: 'avanzado', icon: 'target', description: 'Cómo se planifican, controlan y aprenden los movimientos.',
    syllabus: ['Teorías del control motor', 'Práctica y retroalimentación', 'Ley de Fitts'],
    lessons: [L('cm-1', 'Ley de Fitts: velocidad y precisión', 8, ['La ley de Fitts describe que el tiempo de movimiento aumenta con la dificultad de la tarea: TM = a + b·log₂(2D/W), donde D es la distancia al objetivo y W su anchura.', 'Objetivos más pequeños o lejanos requieren movimientos más lentos para mantener la precisión. La sala neurológica incluye una prueba interactiva para observarlo con tus propios movimientos.'], ['TM crece con log₂(2D/W)', 'Compromiso velocidad–precisión'], [{ label: 'Prueba de Fitts (Sala B)', path: '/rehab/sala-b' }], ['schmidt-motor'])] },
  { id: 'principios-rehab', name: 'Principios de rehabilitación', level: 'principiante', icon: 'rehab', description: 'Razonamiento clínico, CIF, objetivos y progresión basada en criterios.',
    syllabus: ['Modelo CIF', 'Objetivos SMART', 'Progresión basada en criterios'],
    lessons: [L('pr-1', 'El modelo CIF', 8, ['La CIF de la OMS describe el funcionamiento en tres niveles: funciones y estructuras corporales, actividades y participación, influidos por factores ambientales y personales.', 'Organizar un caso con la CIF ayuda a fijar objetivos relevantes para la persona (participación) y no solo para el tejido.'], ['Estructuras/funciones, actividades, participación', 'Contexto: factores ambientales y personales'], [{ label: 'Casos clínicos', path: '/casos' }], ['who-icf'])] },
  { id: 'evaluacion-funcional', name: 'Evaluación funcional', level: 'intermedio', icon: 'assessment', description: 'Goniometría, fuerza, equilibrio, marcha y pruebas funcionales.',
    syllabus: ['Goniometría', 'Valoración muscular manual', 'Pruebas de equilibrio y marcha'],
    lessons: [L('ef-1', 'Goniometría: procedimiento básico', 9, ['Para medir un ángulo articular se alinea el fulcro con el eje aproximado de la articulación, el brazo fijo con el segmento proximal y el brazo móvil con el distal, usando relieves óseos como referencia.', 'La fiabilidad depende de la estandarización (posición, referencias, evaluador). Las mediciones en simulaciones no tienen validez clínica.'], ['Fulcro, brazo fijo y brazo móvil', 'Referencias óseas estandarizadas'], [{ label: 'Goniómetro virtual', path: '/evaluacion?tab=goniometro' }], ['norkin-goniometry'])] },
  { id: 'terapia-ejercicio', name: 'Terapia mediante ejercicio', level: 'intermedio', icon: 'exercise', description: 'Diseño, dosificación y progresión del ejercicio terapéutico.',
    syllabus: ['Fuerza', 'Resistencia', 'Movilidad', 'Control motor', 'Progresión'],
    lessons: [L('te-1', 'Progresión de la carga', 8, ['La carga se progresa aumentando la resistencia, el volumen, la complejidad o la velocidad, de una variable en una variable.', 'En tejidos irritables se usa la respuesta de los síntomas (durante y en las 24 horas siguientes) para decidir la progresión.'], ['Progresar una variable cada vez', 'Monitorizar la respuesta en 24 h'], [{ label: 'Constructor de sesiones', path: '/ejercicios?tab=sesiones' }], ['garber-acsm-2011', 'martin-achilles-2018'])] },
  { id: 'investigacion', name: 'Investigación científica', level: 'avanzado', icon: 'evidence', description: 'Diseños de estudio, sesgos y jerarquía de la evidencia.',
    syllabus: ['Diseños de estudio', 'Sesgos', 'Revisiones sistemáticas', 'GRADE'],
    lessons: [L('inv-1', 'Diseños y certeza de la evidencia', 9, ['Los ensayos clínicos aleatorizados estiman efectos de intervenciones; los estudios de cohortes, asociaciones y pronóstico. Una asociación observacional no demuestra causalidad.', 'GRADE califica la certeza de la evidencia (alta, moderada, baja, muy baja) según riesgo de sesgo, imprecisión, inconsistencia, evidencia indirecta y sesgo de publicación.'], ['Asociación ≠ causalidad', 'GRADE: certeza de la evidencia'], [{ label: 'Biblioteca científica', path: '/evidencia' }], ['guyatt-grade-2008'])] },
  { id: 'estadistica', name: 'Estadística aplicada', level: 'avanzado', icon: 'chart', description: 'Conceptos para leer estudios: variabilidad, intervalos de confianza, tamaño del efecto.',
    syllabus: ['Media y desviación estándar', 'Intervalos de confianza', 'Sensibilidad y especificidad'],
    lessons: [L('est-1', 'Sensibilidad y especificidad', 8, ['La sensibilidad es la proporción de personas con la condición que dan positivo en la prueba; la especificidad, la de personas sin la condición que dan negativo.', 'Una prueba muy sensible (como las reglas de Ottawa) es útil para descartar cuando es negativa.'], ['Sensibilidad alta → un negativo descarta', 'Especificidad alta → un positivo confirma'], [{ label: 'Caso: esguince de tobillo', path: '/casos/caso-tobillo' }], ['stiell-ottawa'])] },
  { id: 'pbe', name: 'Práctica basada en evidencia', level: 'intermedio', icon: 'evidence', description: 'Integrar evidencia, experiencia clínica y preferencias de la persona.',
    syllabus: ['Pregunta PICO', 'Búsqueda', 'Valoración crítica', 'Aplicación'],
    lessons: [L('pbe-1', 'Qué es (y qué no es) la práctica basada en evidencia', 7, ['La práctica basada en evidencia integra la mejor evidencia disponible con la experiencia clínica y los valores y preferencias de la persona.', 'No es aplicar recetas: exige juicio clínico para trasladar resultados de grupos a personas concretas.'], ['Tres pilares: evidencia, experiencia, preferencias'], [{ label: 'Biblioteca científica', path: '/evidencia' }], ['sackett-ebm-1996'])] },
  { id: 'etica', name: 'Ética y seguridad clínica', level: 'principiante', icon: 'shield', description: 'Autonomía, consentimiento, confidencialidad y seguridad del paciente.',
    syllabus: ['Consentimiento informado', 'Confidencialidad', 'Señales de alarma y derivación'],
    lessons: [L('eti-1', 'Señales de alarma y derivación', 8, ['Las señales de alarma son datos que sugieren una patología grave que requiere valoración médica, como el síndrome de cola de caballo, fracturas, infección o cáncer.', 'Reconocerlas y derivar a tiempo es una responsabilidad central de la práctica segura. Esta app las presenta con fines educativos y no permite diagnosticar.'], ['Reconocer y derivar', 'La app no diagnostica'], [{ label: 'Lesiones y señales de alarma', path: '/lesiones' }], ['nice-ng59', 'george-lbp-2021'])] },
];

/** Preguntas redactadas manualmente (razonamiento y conceptos). */
const WRITTEN: Question[] = [
  { id: 'q-planos-1', subject: 'anatomia', difficulty: 1, prompt: '¿En qué plano ocurre la flexión de rodilla?', options: ['Sagital', 'Frontal', 'Transversal', 'Oblicuo'], answer: 0, explanation: 'La flexoextensión de rodilla ocurre en el plano sagital, alrededor de un eje mediolateral.', refs: ['moore-anatomy'] },
  { id: 'q-planos-2', subject: 'anatomia', difficulty: 1, prompt: 'La abducción de cadera ocurre alrededor de un eje…', options: ['Anteroposterior', 'Mediolateral', 'Vertical', 'Longitudinal del fémur'], answer: 0, explanation: 'La abducción ocurre en el plano frontal, cuyo eje perpendicular es anteroposterior.' },
  { id: 'q-posicion', subject: 'anatomia', difficulty: 1, prompt: 'En la posición anatómica, las palmas de las manos miran…', options: ['Hacia delante', 'Hacia el cuerpo', 'Hacia atrás', 'Hacia abajo'], answer: 0, explanation: 'En la posición anatómica los antebrazos están en supinación y las palmas miran hacia delante.' },
  { id: 'q-lca-func', subject: 'patologia-me', difficulty: 2, prompt: '¿Qué movimiento limita principalmente el LCA?', options: ['La traslación anterior de la tibia respecto del fémur', 'La traslación posterior de la tibia', 'El valgo de rodilla', 'La flexión de cadera'], answer: 0, explanation: 'El LCA limita la traslación anterior de la tibia y contribuye al control rotacional; el LCP limita la posterior y el LCM el valgo.', refs: ['logerstedt-knee-2017'], structure: 'lca', specialties: ['deportiva'] },
  { id: 'q-tobillo-lig', subject: 'patologia-me', difficulty: 1, prompt: '¿Cuál es el ligamento lesionado con más frecuencia en el esguince lateral de tobillo?', options: ['Talofibular anterior', 'Deltoideo', 'Calcaneofibular', 'Talofibular posterior'], answer: 0, explanation: 'El LTFA es el más frecuentemente lesionado, sobre todo en inversión con flexión plantar.', refs: ['martin-ankle-2021'], structure: 'ataa', specialties: ['deportiva'] },
  { id: 'q-ottawa', subject: 'estadistica', difficulty: 2, prompt: 'Las reglas de Ottawa para el tobillo son muy sensibles. Esto significa que…', options: ['Un resultado negativo hace muy improbable una fractura relevante', 'Un resultado positivo confirma una fractura', 'Sustituyen a la radiografía en todos los casos', 'Solo se aplican en niños'], answer: 0, explanation: 'Una alta sensibilidad hace útil la regla para descartar cuando es negativa; un positivo no confirma la fractura.', refs: ['stiell-ottawa'] },
  { id: 'q-momento', subject: 'biomecanica', difficulty: 2, prompt: 'Al sostener una carga en la mano, ¿con qué ángulo de codo es mayor el momento que produce la carga alrededor del codo (antebrazo horizontal)?', options: ['90° de flexión', '0° (codo extendido hacia abajo)', '150° de flexión', 'No cambia con el ángulo'], answer: 0, explanation: 'Con el antebrazo horizontal (90°), el brazo de momento de la carga respecto al codo es máximo.', refs: ['winter-biomechanics'] },
  { id: 'q-base', subject: 'biomecanica', difficulty: 1, prompt: '¿Qué aumenta la estabilidad estática de una persona de pie?', options: ['Ampliar la base de sustentación', 'Elevar el centro de masa', 'Reducir la base de sustentación', 'Mirar hacia arriba'], answer: 0, explanation: 'Con una base más amplia la proyección del centro de masa tiene más margen antes de salir de ella.' },
  { id: 'q-marcha-1', subject: 'biomecanica', difficulty: 2, prompt: '¿En qué fase de la marcha alcanza la rodilla su máxima flexión (≈60°)?', options: ['Oscilación inicial', 'Respuesta a la carga', 'Apoyo medio', 'Oscilación terminal'], answer: 0, explanation: 'La máxima flexión de rodilla ocurre en la oscilación inicial para despejar el pie.', refs: ['perry-gait'] },
  { id: 'q-marcha-2', subject: 'biomecanica', difficulty: 2, prompt: '¿Qué porcentaje aproximado del ciclo de marcha ocupa la fase de apoyo a velocidad libre?', options: ['≈60 %', '≈40 %', '≈80 %', '≈50 %'], answer: 0, explanation: 'El apoyo ocupa alrededor del 60 % y la oscilación alrededor del 40 % del ciclo.', refs: ['perry-gait'] },
  { id: 'q-marcha-3', subject: 'biomecanica', difficulty: 3, prompt: 'En el estepaje por debilidad de los flexores dorsales, ¿qué compensación es típica en la oscilación?', options: ['Aumento de la flexión de cadera y rodilla', 'Rodilla bloqueada en extensión', 'Rotación interna de cadera', 'Mayor flexión dorsal'], answer: 0, explanation: 'Se flexionan más cadera y rodilla para que el pie en flexión plantar no roce el suelo.', refs: ['perry-gait'] },
  { id: 'q-trendelenburg', subject: 'kinesiologia', difficulty: 2, prompt: 'El signo de Trendelenburg (descenso de la pelvis contralateral en apoyo monopodal) sugiere debilidad de…', options: ['Abductores de cadera (glúteo medio)', 'Aductores de cadera', 'Flexores de cadera', 'Cuádriceps'], answer: 0, explanation: 'Los abductores del lado de apoyo estabilizan la pelvis en el plano frontal.', structure: 'gluteo_medio' },
  { id: 'q-escapulo', subject: 'kinesiologia', difficulty: 2, prompt: 'Según el modelo clásico del ritmo escapulohumeral, en 180° de elevación, ¿cuántos grados aporta aproximadamente la escápula?', options: ['≈60°', '≈120°', '≈90°', '≈10°'], answer: 0, explanation: 'Con una relación aproximada de 2:1, unos 120° son glenohumerales y unos 60° escapulotorácicos. Es una simplificación con variabilidad.', refs: ['inman-1944'] },
  { id: 'q-icf', subject: 'principios-rehab', difficulty: 1, prompt: 'En la CIF, "no poder jugar en su equipo" corresponde a…', options: ['Participación', 'Estructura corporal', 'Función corporal', 'Factor personal'], answer: 0, explanation: 'La participación es la implicación en situaciones vitales.', refs: ['who-icf'] },
  { id: 'q-icf-2', subject: 'principios-rehab', difficulty: 1, prompt: 'Las escaleras en el domicilio son, en la CIF, un…', options: ['Factor ambiental', 'Factor personal', 'Limitación de actividad', 'Deficiencia'], answer: 0, explanation: 'El entorno físico forma parte de los factores ambientales.', refs: ['who-icf'] },
  { id: 'q-fitt', subject: 'fisiologia-ejercicio', difficulty: 1, prompt: '¿Qué significan las siglas FITT?', options: ['Frecuencia, Intensidad, Tiempo, Tipo', 'Fuerza, Inercia, Torque, Tensión', 'Flexión, Inclinación, Torsión, Tracción', 'Fase, Intervalo, Técnica, Tolerancia'], answer: 0, explanation: 'Son las variables básicas de la prescripción de ejercicio.', refs: ['garber-acsm-2011'] },
  { id: 'q-excentrica', subject: 'fisiologia', difficulty: 1, prompt: 'Al sentarse lentamente, el cuádriceps realiza principalmente una contracción…', options: ['Excéntrica', 'Concéntrica', 'Isométrica', 'Isocinética'], answer: 0, explanation: 'El músculo se alarga mientras frena el descenso.' },
  { id: 'q-dolor', subject: 'neurofisiologia', difficulty: 2, prompt: 'Según la definición revisada de la IASP (2020), el dolor…', options: ['Es una experiencia sensorial y emocional que no equivale a daño tisular', 'Siempre indica una lesión del tejido', 'Es proporcional al daño estructural', 'Solo es real si aparece en las imágenes'], answer: 0, explanation: 'El dolor puede existir sin daño tisular identificable y está influido por factores biopsicosociales.', refs: ['raja-iasp-2020'], specialties: ['dolor-persistente'] },
  { id: 'q-imagen-lumbar', subject: 'patologia-me', difficulty: 2, prompt: 'En una persona con dolor lumbar inespecífico sin señales de alarma, una resonancia con protrusiones discales…', options: ['Es un hallazgo frecuente también en personas sin dolor', 'Explica siempre el dolor', 'Indica cirugía', 'Obliga a reposo'], answer: 0, explanation: 'Los hallazgos degenerativos son frecuentes en personas asintomáticas; las guías desaconsejan la imagen rutinaria.', refs: ['nice-ng59', 'george-lbp-2021'], specialties: ['columna'] },
  { id: 'q-cola-caballo', subject: 'etica', difficulty: 2, prompt: '¿Cuál de estos datos es una señal de alarma en el dolor lumbar?', options: ['Alteración del control de esfínteres', 'Dolor que mejora con el movimiento', 'Rigidez matutina de 10 minutos', 'Dolor tras un día de jardinería'], answer: 0, explanation: 'Junto con la anestesia en silla de montar o la debilidad progresiva, sugiere síndrome de cola de caballo y requiere atención urgente.', refs: ['nice-ng59'] },
  { id: 'q-caidas', subject: 'principios-rehab', difficulty: 2, prompt: '¿Qué tipo de ejercicio ha demostrado reducir la tasa de caídas en personas mayores de la comunidad?', options: ['Equilibrio y ejercicio funcional', 'Solo estiramientos', 'Solo ejercicio respiratorio', 'Reposo'], answer: 0, explanation: 'La revisión Cochrane de 2019 respalda los programas de equilibrio y funcionales.', refs: ['sherrington-falls-2019'], specialties: ['geriatrica'] },
  { id: 'q-pfmt', subject: 'terapia-ejercicio', difficulty: 2, prompt: 'El entrenamiento de la musculatura del suelo pélvico tiene evidencia consolidada en…', options: ['La incontinencia urinaria femenina', 'El esguince de tobillo', 'La tendinopatía aquílea', 'La lesión del LCA'], answer: 0, explanation: 'Revisión Cochrane de Dumoulin et al. (2018).', refs: ['dumoulin-pfmt-2018'], specialties: ['salud-pelvica'] },
  { id: 'q-vor', subject: 'neurofisiologia', difficulty: 2, prompt: 'El ejercicio de estabilización de la mirada (VOR ×1) busca…', options: ['Mejorar la adaptación del reflejo vestíbulo-ocular', 'Fortalecer el cuello', 'Mejorar la flexibilidad cervical', 'Reducir la presión arterial'], answer: 0, explanation: 'Se basa en provocar un error retiniano controlado para estimular la adaptación vestibular.', refs: ['hall-vestibular-2022'], specialties: ['vestibular'] },
  { id: 'q-rehab-pulm', subject: 'fisiologia-ejercicio', difficulty: 2, prompt: '¿Cuál es el componente central de la rehabilitación pulmonar?', options: ['El entrenamiento físico', 'Los fármacos broncodilatadores', 'La oxigenoterapia', 'El reposo'], answer: 0, explanation: 'La declaración ATS/ERS 2013 sitúa el entrenamiento físico como piedra angular, junto con educación.', refs: ['spruit-pr-2013'], specialties: ['respiratoria'] },
  { id: 'q-diafragma-inerv', subject: 'neuroanatomia', difficulty: 1, prompt: 'El diafragma está inervado por el nervio frénico, que procede de…', options: ['C3–C5', 'T1–T4', 'L1–L3', 'C7–T1'], answer: 0, explanation: '"C3, 4, 5 mantienen el diafragma vivo".', refs: ['moore-anatomy'], structure: 'diafragma' },
  { id: 'q-pie-caido', subject: 'neuroanatomia', difficulty: 2, prompt: 'La lesión del nervio fibular común en el cuello del peroné produce típicamente…', options: ['Pie caído', 'Mano caída', 'Escápula alada', 'Signo de Trendelenburg'], answer: 0, explanation: 'Se pierde la acción de los flexores dorsales (fibular profundo).', structure: 'nervio_fibular_comun' },
  { id: 'q-mano-caida', subject: 'neuroanatomia', difficulty: 2, prompt: 'Una fractura de la diáfisis humeral con "mano caída" sugiere lesión del nervio…', options: ['Radial', 'Mediano', 'Cubital', 'Musculocutáneo'], answer: 0, explanation: 'El nervio radial discurre por el surco del nervio radial del húmero.', structure: 'nervio_radial', specialties: ['mano'] },
  { id: 'q-escapula-alada', subject: 'neuroanatomia', difficulty: 2, prompt: 'La escápula alada medial se asocia a lesión del nervio…', options: ['Torácico largo', 'Accesorio', 'Axilar', 'Supraescapular'], answer: 0, explanation: 'El nervio torácico largo inerva el serrato anterior.', structure: 'serrato_anterior' },
  { id: 'q-grade', subject: 'investigacion', difficulty: 2, prompt: '¿Qué califica el sistema GRADE?', options: ['La certeza de la evidencia y la fuerza de las recomendaciones', 'La gravedad de una lesión', 'La fuerza muscular', 'La calidad de una prótesis'], answer: 0, explanation: 'GRADE es un sistema para valorar la evidencia y formular recomendaciones.', refs: ['guyatt-grade-2008'] },
  { id: 'q-cohorte', subject: 'investigacion', difficulty: 3, prompt: 'Un estudio de cohortes encuentra que volver más tarde al deporte se asocia con menos nuevas lesiones. ¿Qué conclusión es correcta?', options: ['Existe una asociación, pero el diseño no prueba causalidad', 'Retrasar el retorno causa menos lesiones', 'El tiempo es el único criterio de retorno', 'El estudio no aporta información'], answer: 0, explanation: 'Los estudios observacionales muestran asociaciones; pueden existir factores de confusión.', refs: ['grindem-delaware-oslo'] },
  { id: 'q-pbe', subject: 'pbe', difficulty: 1, prompt: '¿Cuáles son los tres componentes de la práctica basada en evidencia?', options: ['Evidencia, experiencia clínica y preferencias de la persona', 'Evidencia, fármacos y cirugía', 'Guías, protocolos y tiempos', 'Imagen, analítica y exploración'], answer: 0, explanation: 'Definición de Sackett et al. (1996).', refs: ['sackett-ebm-1996'] },
  { id: 'q-tendon-carga', subject: 'terapia-ejercicio', difficulty: 2, prompt: 'En la tendinopatía aquílea de porción media, la intervención central según la guía es…', options: ['Ejercicio de carga progresiva', 'Reposo absoluto', 'Inmovilización con yeso', 'Estiramientos exclusivamente'], answer: 0, explanation: 'La guía de la APTA 2018 sitúa la carga progresiva como base del tratamiento.', refs: ['martin-achilles-2018'], specialties: ['deportiva'] },
  { id: 'q-meniscectomia', subject: 'patologia-me', difficulty: 3, prompt: 'En roturas meniscales degenerativas en personas de mediana edad, un ensayo clínico comparó ejercicio supervisado con meniscectomía parcial. ¿Qué encontró?', options: ['Sin ventaja clínicamente relevante de la cirugía', 'Clara superioridad de la cirugía', 'El ejercicio empeoró la rodilla', 'No se pudo realizar el ensayo'], answer: 0, explanation: 'Kise et al. (2016) no hallaron diferencias clínicamente relevantes a 2 años.', refs: ['kise-meniscus'] },
  { id: 'q-osteo', subject: 'patologia-general', difficulty: 1, prompt: '¿Qué tejido puede regenerarse con una estructura muy similar a la original tras una fractura?', options: ['Hueso', 'Ligamento cruzado anterior', 'Cartílago hialino', 'Tendón'], answer: 0, explanation: 'El hueso se repara mediante callo y remodelación hasta recuperar una estructura similar.', refs: ['gurtner-wound-2008'] },
  { id: 'q-fases', subject: 'patologia-general', difficulty: 1, prompt: '¿Cuál es el orden habitual de las fases de reparación tisular?', options: ['Hemostasia, inflamación, proliferación, remodelación', 'Remodelación, inflamación, hemostasia, proliferación', 'Proliferación, hemostasia, remodelación, inflamación', 'Inflamación, remodelación, proliferación, hemostasia'], answer: 0, explanation: 'Las fases se superponen, pero siguen este orden general.', refs: ['gurtner-wound-2008'] },
  { id: 'q-gonio-rodilla', subject: 'evaluacion-funcional', difficulty: 2, prompt: 'Para medir la flexión de rodilla, el fulcro del goniómetro se coloca sobre…', options: ['El epicóndilo lateral del fémur', 'El trocánter mayor', 'El maléolo lateral', 'La rótula'], answer: 0, explanation: 'Con el brazo fijo hacia el trocánter mayor y el móvil hacia el maléolo lateral (Norkin y White, 2016).', refs: ['norkin-goniometry'] },
  { id: 'q-gonio-codo', subject: 'evaluacion-funcional', difficulty: 2, prompt: 'Para la flexión de codo, el brazo móvil del goniómetro se alinea con…', options: ['La línea media lateral del radio hacia la apófisis estiloides radial', 'La línea media del húmero', 'El cúbito hacia el olécranon', 'El tercer metacarpiano'], answer: 0, explanation: 'El fulcro va sobre el epicóndilo lateral, el brazo fijo sobre el húmero y el móvil sobre el radio.', refs: ['norkin-goniometry'] },
  { id: 'q-tug', subject: 'evaluacion-funcional', difficulty: 1, prompt: 'En la prueba Timed Up and Go, la persona…', options: ['Se levanta de una silla, camina 3 m, gira, vuelve y se sienta', 'Camina 6 minutos', 'Permanece sobre una pierna', 'Sube un tramo de escaleras'], answer: 0, explanation: 'Descrita por Podsiadlo y Richardson (1991).', refs: ['podsiadlo-tug'] },
  { id: 'q-mmt', subject: 'evaluacion-funcional', difficulty: 1, prompt: 'En la valoración muscular manual, un grado 3 indica que el músculo…', options: ['Completa el rango contra la gravedad sin resistencia añadida', 'No presenta contracción', 'Vence una resistencia máxima', 'Solo se mueve sin gravedad'], answer: 0, explanation: 'Grado 3: rango completo contra la gravedad.', refs: ['hislop-mmt'] },
  { id: 'q-fitts', subject: 'control-motor', difficulty: 2, prompt: 'Según la ley de Fitts, si el objetivo se hace más pequeño, el tiempo de movimiento…', options: ['Aumenta', 'Disminuye', 'No cambia', 'Se vuelve aleatorio'], answer: 0, explanation: 'Reducir W aumenta el índice de dificultad log₂(2D/W).', refs: ['schmidt-motor'] },
  { id: 'q-ictus', subject: 'control-motor', difficulty: 2, prompt: 'Tras un ictus, ¿qué enfoque se recomienda para mejorar la función?', options: ['Práctica intensiva y orientada a tareas', 'Movilización pasiva exclusiva', 'Reposo hasta la recuperación espontánea', 'Evitar usar la extremidad afectada'], answer: 0, explanation: 'Guía AHA/ASA 2016.', refs: ['winstein-stroke-2016'], specialties: ['neurologica'] },
  { id: 'q-colageno', subject: 'histologia', difficulty: 2, prompt: '¿Qué tipo de colágeno predomina en tendones y ligamentos maduros?', options: ['Tipo I', 'Tipo II', 'Tipo III', 'Tipo IV'], answer: 0, explanation: 'El tipo I aporta resistencia a la tracción; el tipo III predomina en las fases iniciales de reparación.' },
  { id: 'q-cartilago', subject: 'histologia', difficulty: 2, prompt: 'El cartílago articular se nutre principalmente…', options: ['Por difusión desde el líquido sinovial', 'Por sus propios vasos', 'Desde el periostio', 'Desde los ligamentos'], answer: 0, explanation: 'Es avascular; la carga y el movimiento favorecen la difusión de nutrientes.' },
  { id: 'q-consentimiento', subject: 'etica', difficulty: 1, prompt: 'El consentimiento informado requiere…', options: ['Información comprensible y decisión libre de la persona', 'Solo la firma de un formulario', 'La decisión del profesional', 'La autorización de la familia en todos los casos'], answer: 0, explanation: 'Se basa en el principio de autonomía.' },
  { id: 'q-palp', subject: 'anatomia-palpatoria', difficulty: 1, prompt: '¿Qué relieve óseo marca el borde lateral del tobillo?', options: ['Maléolo lateral (peroné)', 'Maléolo medial (tibia)', 'Tuberosidad del navicular', 'Cabeza del peroné'], answer: 0, explanation: 'El maléolo lateral corresponde al extremo distal del peroné.', structure: 'perone' },
  { id: 'q-palp-2', subject: 'anatomia-palpatoria', difficulty: 1, prompt: 'La espina ilíaca anterosuperior es el origen del…', options: ['Sartorio', 'Recto femoral', 'Gracil', 'Bíceps femoral'], answer: 0, explanation: 'El recto femoral nace de la espina ilíaca anteroinferior.', structure: 'sartorio' },
  { id: 'q-cadena', subject: 'anatomia-funcional', difficulty: 2, prompt: '¿Cuál de estos ejercicios es de cadena cinética cerrada?', options: ['Sentadilla', 'Extensión de rodilla sentado', 'Flexión de codo con mancuerna', 'Elevación de pierna recta'], answer: 0, explanation: 'En la sentadilla el pie permanece fijo en el suelo.' },
  { id: 'q-biarticular', subject: 'anatomia-funcional', difficulty: 2, prompt: '¿Cuál de estos músculos es biarticular?', options: ['Recto femoral', 'Vasto lateral', 'Sóleo', 'Braquial'], answer: 0, explanation: 'Cruza cadera y rodilla.', structure: 'recto_femoral' },
  { id: 'q-soleo', subject: 'anatomia-funcional', difficulty: 2, prompt: 'Para cargar más el sóleo que el gastrocnemio en una elevación de talones, se recomienda…', options: ['Flexionar la rodilla', 'Extender completamente la rodilla', 'Rotar la cadera', 'Hacerlo tumbado sin carga'], answer: 0, explanation: 'Con la rodilla flexionada, el gastrocnemio (biarticular) está acortado y su contribución disminuye.', structure: 'soleo' },
  { id: 'q-6mwt', subject: 'evaluacion-funcional', difficulty: 2, prompt: 'Según la guía ATS (2002), ¿qué longitud de pasillo se recomienda para la prueba de 6 minutos?', options: ['30 metros', '10 metros', '100 metros', '3 metros'], answer: 0, explanation: 'La ATS recomienda un pasillo de 30 m señalizado cada 3 m.', refs: ['ats-6mwt'] },
];

/**
 * Generador determinista de preguntas a partir de las fichas musculares.
 * Los distractores se eligen de otros músculos con una semilla fija, de modo que la
 * misma pregunta siempre se construye igual (reproducible y verificable).
 */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pickDistinct<T>(pool: T[], n: number, exclude: (x: T) => boolean, rnd: () => number): T[] {
  const out: T[] = [];
  const cand = pool.filter((x) => !exclude(x));
  while (out.length < n && cand.length) {
    const i = Math.floor(rnd() * cand.length);
    out.push(cand.splice(i, 1)[0]!);
  }
  return out;
}

function shuffleWithAnswer(correct: string, wrong: string[], rnd: () => number): { options: string[]; answer: number } {
  const options = [correct, ...wrong];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }
  return { options, answer: options.indexOf(correct) };
}

export function generatedQuestions(): Question[] {
  const out: Question[] = [];
  MUSCLES.forEach((m, idx) => {
    const rnd = seeded(1000 + idx * 7);
    const nerveWrong = [...new Set(pickDistinct(MUSCLES, 12, (x) => x.innervation === m.innervation, rnd).map((x) => x.innervation))].slice(0, 3);
    if (nerveWrong.length === 3) {
      const { options, answer } = shuffleWithAnswer(m.innervation, nerveWrong, rnd);
      out.push({ id: `gen-inerv-${m.id}`, subject: 'neuroanatomia', difficulty: 2, prompt: `¿Qué nervio inerva el músculo ${m.name.toLowerCase()}?`, options, answer, explanation: `${m.name}: ${m.innervation} (raíces ${m.roots}).`, refs: m.refs, structure: m.id });
    }
    const insWrong = pickDistinct(MUSCLES, 3, (x) => x.id === m.id || x.insertion === m.insertion, rnd).map((x) => x.insertion);
    if (insWrong.length === 3) {
      const { options, answer } = shuffleWithAnswer(m.insertion, insWrong, rnd);
      out.push({ id: `gen-ins-${m.id}`, subject: 'anatomia', difficulty: 3, prompt: `¿Dónde se inserta el ${m.name.toLowerCase()}?`, options, answer, explanation: `Inserción del ${m.name.toLowerCase()}: ${m.insertion}`, refs: m.refs, structure: m.id });
    }
    const act = m.actionPrimary[0]!;
    const actWrong = [...new Set(pickDistinct(MUSCLES, 10, (x) => x.actionPrimary[0] === act || m.synergists.includes(x.id), rnd).map((x) => x.actionPrimary[0]!))].slice(0, 3);
    if (actWrong.length === 3) {
      const { options, answer } = shuffleWithAnswer(act, actWrong, rnd);
      out.push({ id: `gen-acc-${m.id}`, subject: 'anatomia-funcional', difficulty: 1, prompt: `¿Cuál es una acción principal del ${m.name.toLowerCase()}?`, options, answer, explanation: `Acciones principales: ${m.actionPrimary.join('; ')}.`, refs: m.refs, structure: m.id });
    }
  });
  return out;
}

export const QUESTIONS: Question[] = [...WRITTEN, ...generatedQuestions()];
export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
export const SUBJECT_BY_ID: Record<string, Subject> = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));
