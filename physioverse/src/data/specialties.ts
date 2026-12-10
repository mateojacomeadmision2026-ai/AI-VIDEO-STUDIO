/**
 * Especialidades / áreas de práctica de la fisioterapia.
 *
 * Las denominaciones, su reconocimiento formal como especialidad y los requisitos de práctica
 * VARÍAN ENTRE PAÍSES (World Physiotherapy, 2023). Aquí se usan como áreas clínicas educativas.
 *
 * Taxonomía extensible: para añadir un área basta con agregar un objeto que cumpla `Specialty`;
 * las páginas, la búsqueda y la validación se generan a partir de estos datos.
 * `depth` declara honestamente la profundidad actual del contenido.
 */

export type SpecialtyGroup = 'Musculoesquelética y deporte' | 'Neurociencias' | 'Ciclo vital' | 'Cardiorrespiratoria y crítica' | 'Salud de la mujer y pélvica' | 'Áreas especializadas' | 'Comunidad y trabajo';

export interface Specialty {
  id: string;
  name: string;
  icon: string;
  color: string;
  group: SpecialtyGroup;
  depth: 'completa' | 'intermedia' | 'inicial';
  intro: string;
  anatomy: string[];
  physiology: string[];
  conditions: { name: string; note: string; injury?: string }[];
  assessments: string[];
  exercises: string[];
  simulations: { label: string; path: string }[];
  cases: string[];
  indications: string[];
  precautions: string[];
  refs: string[];
  related: string[];
  structures: string[];
}

const common = ['who-icf', 'world-physio-description'];

export const SPECIALTIES: Specialty[] = [
  {
    id: 'musculoesqueletica', name: 'Fisioterapia musculoesquelética', icon: 'bone', color: '#4cc3ff', group: 'Musculoesquelética y deporte', depth: 'completa',
    intro: 'Aborda el dolor y las alteraciones de la función de músculos, tendones, ligamentos, articulaciones y huesos. Integra el razonamiento clínico, la educación, el ejercicio terapéutico y, cuando procede, la terapia manual.',
    anatomy: ['Articulaciones sinoviales: cápsula, membrana sinovial, cartílago y ligamentos.', 'Unidad músculo-tendón y sus inserciones óseas.', 'Relación entre estructura y función en cada región (p. ej., la rótula como polea del cuádriceps).'],
    physiology: ['Adaptación de los tejidos a la carga (mecanotransducción): el tejido se fortalece con cargas progresivas y se irrita con cargas que superan su capacidad.', 'Fases de reparación tisular y sus diferencias entre músculo, tendón, ligamento y hueso.', 'El dolor como experiencia que no siempre refleja el grado de daño.'],
    conditions: [{ name: 'Dolor lumbar', note: 'Mayoritariamente inespecífico; se maneja con educación y ejercicio.', injury: 'dolor-lumbar-persistente' }, { name: 'Dolor patelofemoral', note: 'Carga de la articulación patelofemoral.', injury: 'dolor-patelofemoral' }, { name: 'Tendinopatías', note: 'Aquílea, rotuliana, glútea, epicondilalgia.', injury: 'tendinopatia-aquilea' }, { name: 'Artrosis de rodilla y cadera', note: 'El ejercicio es tratamiento central.' }, { name: 'Dolor de hombro relacionado con el manguito', note: 'Diagnóstico con incertidumbre; el ejercicio es la base.', injury: 'rotura-manguito' }],
    assessments: ['goniometria', 'mmt', 'escala-numerica', 'postura'], exercises: ['sentadilla', 'puente-gluteo', 'rotacion-externa-banda', 'elevacion-talones', 'bird-dog', 'step-up'],
    simulations: [{ label: 'Simulador articular', path: '/biomecanica?tab=articular' }, { label: 'Simulador de fuerzas', path: '/biomecanica?tab=fuerzas' }, { label: 'Sala A: musculoesquelética', path: '/rehab/sala-a' }],
    cases: ['caso-tobillo', 'caso-hombro', 'caso-lumbar'], indications: ['Dolor y limitación funcional de origen musculoesquelético', 'Prevención de lesiones y mejora de la capacidad física'],
    precautions: ['Descartar señales de alarma que sugieran patología grave (fracturas, infección, tumores, compromiso neurológico)', 'Ajustar la carga a la irritabilidad de los tejidos'],
    refs: [...common, 'george-lbp-2021', 'willy-pfp-2019', 'bannuru-oarsi-2019', 'lewis-rcrsp', 'neumann-kinesiology'], related: ['traumatologica', 'deportiva', 'columna', 'dolor-persistente'], structures: ['gluteo_medio', 'vasto_medial', 'supraespinoso', 'tendon_calcaneo'],
  },
  {
    id: 'traumatologica', name: 'Traumatológica y ortopédica', icon: 'bone', color: '#7aa7ff', group: 'Musculoesquelética y deporte', depth: 'intermedia',
    intro: 'Se centra en la recuperación funcional tras fracturas, luxaciones, lesiones ligamentosas y cirugías ortopédicas (artroplastias, reconstrucciones, osteosíntesis), coordinada con el equipo quirúrgico.',
    anatomy: ['Organización ósea (cortical, esponjosa, periostio) y vascularización.', 'Abordajes quirúrgicos frecuentes y estructuras en riesgo (p. ej., nervio radial en fracturas humerales).'],
    physiology: ['Consolidación ósea: hematoma, callo blando, callo duro y remodelación.', 'Efectos de la inmovilización: pérdida de fuerza, rigidez y desacondicionamiento.'],
    conditions: [{ name: 'Fractura de radio distal', note: 'Rigidez de muñeca y antebrazo.', injury: 'fractura-radio-distal' }, { name: 'Rigidez tras cirugía de rodilla', note: 'Prioridad: extensión completa.', injury: 'rigidez-postquirurgica-rodilla' }, { name: 'Luxación de hombro', note: 'Riesgo de recidiva.', injury: 'luxacion-hombro' }, { name: 'Artroplastia de cadera y rodilla', note: 'Movilidad, fuerza y marcha.' }],
    assessments: ['goniometria', 'mmt', 'tug', 'escala-numerica'], exercises: ['cuadriceps-isometrico', 'deslizamiento-talon', 'elevacion-pierna-recta', 'pendulo-codman', 'pronosupinacion'],
    simulations: [{ label: 'Lesiones: fractura de radio distal', path: '/lesiones/fractura-radio-distal' }, { label: 'Goniómetro virtual', path: '/evaluacion?tab=goniometro' }],
    cases: ['caso-postquirurgico'], indications: ['Posoperatorio ortopédico', 'Tras inmovilización por fractura'], precautions: ['Respetar restricciones de carga y de rango indicadas por el equipo quirúrgico', 'Vigilar signos de trombosis venosa e infección'],
    refs: [...common, 'logerstedt-knee-2017', 'gurtner-wound-2008'], related: ['musculoesqueletica', 'deportiva', 'geriatrica'], structures: ['femur', 'radio', 'humero'],
  },
  {
    id: 'deportiva', name: 'Fisioterapia deportiva', icon: 'run', color: '#3ddc97', group: 'Musculoesquelética y deporte', depth: 'completa',
    intro: 'Prevención, tratamiento y retorno al deporte de personas físicamente activas, desde la recreación hasta el alto rendimiento. Integra la carga de entrenamiento, el control neuromuscular y los factores psicológicos.',
    anatomy: ['Estructuras de alta demanda: LCA, isquiotibiales, tendón de Aquiles, ligamentos del tobillo.', 'Cadenas cinéticas en gestos deportivos (aterrizaje, cambio de dirección, lanzamiento).'],
    physiology: ['Relación carga–capacidad y cambios bruscos de carga.', 'Control neuromuscular y propiocepción.', 'Fatiga y su influencia en el control del movimiento.'],
    conditions: [{ name: 'Lesión del LCA', note: '', injury: 'lesion-lca' }, { name: 'Esguince lateral de tobillo', note: '', injury: 'esguince-tobillo' }, { name: 'Lesión de isquiotibiales', note: '', injury: 'lesion-isquiotibiales' }, { name: 'Tendinopatía aquílea', note: '', injury: 'tendinopatia-aquilea' }],
    assessments: ['mmt', 'equilibrio', 'goniometria'], exercises: ['curl-nordico', 'equilibrio-monopodal', 'zancada', 'step-up', 'elevacion-talones-excentrica'],
    simulations: [{ label: 'Sala C: rehabilitación deportiva', path: '/rehab/sala-c' }, { label: 'Laboratorio de marcha', path: '/biomecanica?tab=marcha' }],
    cases: ['caso-tobillo', 'caso-lca'], indications: ['Lesiones deportivas', 'Programas preventivos', 'Retorno al deporte'], precautions: ['El retorno se decide con criterios múltiples y de forma compartida, no solo por el tiempo transcurrido'],
    refs: [...common, 'ardern-rts', 'grindem-delaware-oslo', 'martin-ankle-2021', 'munich-muscle'], related: ['musculoesqueletica', 'traumatologica'], structures: ['lca', 'biceps_femoral', 'tendon_calcaneo', 'ataa'],
  },
  {
    id: 'neurologica', name: 'Fisioterapia neurológica', icon: 'brain', color: '#8b6cff', group: 'Neurociencias', depth: 'intermedia',
    intro: 'Atiende a personas con alteraciones del sistema nervioso central o periférico (ictus, lesión medular, enfermedad de Parkinson, esclerosis múltiple, neuropatías) para mejorar el movimiento, la independencia y la participación.',
    anatomy: ['Vías motoras (corticoespinal) y sensitivas.', 'Ganglios basales y cerebelo en el control del movimiento.', 'Médula espinal, raíces y nervios periféricos.'],
    physiology: ['Neuroplasticidad dependiente de la práctica: la repetición orientada a tareas con significado favorece la recuperación.', 'Tono muscular, espasticidad y debilidad.', 'Aprendizaje motor: práctica, retroalimentación y transferencia.'],
    conditions: [{ name: 'Ictus', note: 'Hemiparesia, alteración del equilibrio y la marcha.' }, { name: 'Enfermedad de Parkinson', note: 'Bradicinesia, rigidez, alteración de la marcha.' }, { name: 'Lesión medular', note: 'Según nivel y completitud.' }, { name: 'Lesión de nervio periférico', note: '', injury: 'lesion-nervio-radial' }],
    assessments: ['tug', 'equilibrio', 'mmt', '6mwt'], exercises: ['sentarse-levantarse', 'marcha-tandem', 'flexion-hombro', 'flexion-dorsal-tobillo-banda'],
    simulations: [{ label: 'Sala B: rehabilitación neurológica', path: '/rehab/sala-b' }, { label: 'Patrones de marcha alterados', path: '/biomecanica?tab=marcha' }],
    cases: ['caso-ictus'], indications: ['Alteraciones del movimiento de origen neurológico'], precautions: ['Riesgo de caídas', 'Respuesta cardiovascular al ejercicio en personas con comorbilidades', 'Fatiga (en especial en esclerosis múltiple)'],
    refs: [...common, 'winstein-stroke-2016', 'osborne-parkinson-2022', 'schmidt-motor'], related: ['neuropediatrica', 'vestibular', 'geriatrica'], structures: ['medula_espinal', 'plexo_braquial', 'nervio_ciatico'],
  },
  {
    id: 'neuropediatrica', name: 'Neuropediátrica', icon: 'brain', color: '#b48cff', group: 'Ciclo vital', depth: 'inicial',
    intro: 'Acompaña a niñas y niños con trastornos del desarrollo motor de origen neurológico (p. ej., parálisis cerebral, trastornos del neurodesarrollo) con un enfoque centrado en la familia y en objetivos funcionales.',
    anatomy: ['Maduración del sistema nervioso y del sistema musculoesquelético en crecimiento.'],
    physiology: ['Hitos del desarrollo motor y su variabilidad normal.', 'Aprendizaje motor en la infancia: práctica en contextos significativos y lúdicos.'],
    conditions: [{ name: 'Parálisis cerebral', note: 'Trastorno permanente del movimiento y la postura por una lesión no progresiva del cerebro inmaduro.' }, { name: 'Retraso del desarrollo motor', note: 'Requiere valoración interdisciplinar.' }],
    assessments: ['equilibrio'], exercises: ['sentarse-levantarse', 'equilibrio-monopodal'], simulations: [{ label: 'Control motor (Sala B)', path: '/rehab/sala-b' }],
    cases: [], indications: ['Alteraciones del desarrollo motor'], precautions: ['Intervenciones con objetivos definidos con la familia', 'Evitar enfoques sin respaldo de evidencia'],
    refs: [...common, 'novak-cp-2020'], related: ['pediatrica', 'neurologica'], structures: ['medula_espinal'],
  },
  {
    id: 'pediatrica', name: 'Fisioterapia pediátrica', icon: 'user', color: '#ff9fbd', group: 'Ciclo vital', depth: 'inicial',
    intro: 'Atiende la funcionalidad de la infancia y la adolescencia: condiciones musculoesqueléticas, respiratorias, neurológicas y del desarrollo, siempre considerando el crecimiento y el juego.',
    anatomy: ['Placas de crecimiento (fisis) y su vulnerabilidad.', 'Proporciones corporales cambiantes.'],
    physiology: ['Desarrollo motor y actividad física en la infancia.'],
    conditions: [{ name: 'Tortícolis muscular congénita', note: 'Acortamiento del esternocleidomastoideo.' }, { name: 'Dolor musculoesquelético en adolescentes', note: 'Relacionado con crecimiento y deporte.' }],
    assessments: ['goniometria'], exercises: ['equilibrio-monopodal'], simulations: [{ label: 'Atlas: esternocleidomastoideo', path: '/atlas/esternocleidomastoideo' }],
    cases: [], indications: ['Alteraciones de la función motora infantil'], precautions: ['Consentimiento y participación de la familia', 'Considerar las fisis en el manejo de cargas'],
    refs: [...common, 'bull-who-2020'], related: ['neuropediatrica', 'respiratoria'], structures: ['esternocleidomastoideo'],
  },
  {
    id: 'geriatrica', name: 'Fisioterapia geriátrica', icon: 'user', color: '#ffc24b', group: 'Ciclo vital', depth: 'intermedia',
    intro: 'Promueve la función, la independencia y la prevención de caídas en personas mayores, abordando fragilidad, sarcopenia, equilibrio y multimorbilidad.',
    anatomy: ['Cambios asociados al envejecimiento en músculo (sarcopenia), hueso y articulaciones.'],
    physiology: ['Pérdida de potencia muscular y de velocidad de marcha.', 'Integración sensorial para el equilibrio.', 'Respuesta favorable al entrenamiento de fuerza a cualquier edad.'],
    conditions: [{ name: 'Riesgo de caídas', note: 'Multifactorial.' }, { name: 'Sarcopenia y fragilidad', note: 'El entrenamiento de fuerza es de primera línea.' }, { name: 'Artrosis', note: '' }],
    assessments: ['tug', 'equilibrio', '6mwt', 'mmt'], exercises: ['sentarse-levantarse', 'equilibrio-monopodal', 'marcha-tandem', 'step-up', 'caminata-aerobica'],
    simulations: [{ label: 'Sala E: equilibrio', path: '/rehab/sala-e' }, { label: 'Centro de masa y estabilidad', path: '/biomecanica?tab=estabilidad' }],
    cases: ['caso-equilibrio'], indications: ['Prevención de caídas', 'Pérdida de función'], precautions: ['Hipotensión ortostática', 'Osteoporosis: cargas progresivas y prevención de caídas', 'Polimedicación'],
    refs: [...common, 'sherrington-falls-2019', 'montero-falls-2022', 'dent-sarcopenia-2018'], related: ['neurologica', 'vestibular', 'cardiovascular'], structures: ['gluteo_medio', 'vasto_lateral', 'soleo'],
  },
  {
    id: 'cardiovascular', name: 'Fisioterapia cardiovascular', icon: 'heart', color: '#ff6b6b', group: 'Cardiorrespiratoria y crítica', depth: 'intermedia',
    intro: 'Forma parte de la rehabilitación cardiaca y vascular: entrenamiento físico, educación y control de factores de riesgo en personas con cardiopatía o enfermedad vascular.',
    anatomy: ['Corazón, grandes vasos y circulación periférica.', 'Bomba muscular de la pantorrilla y retorno venoso.'],
    physiology: ['Respuesta cardiovascular al ejercicio (frecuencia cardiaca, presión arterial, gasto cardiaco).', 'Adaptaciones al entrenamiento aeróbico.', 'Esfuerzo percibido como herramienta de dosificación.'],
    conditions: [{ name: 'Cardiopatía isquémica', note: 'La rehabilitación cardiaca basada en ejercicio tiene evidencia consolidada.' }, { name: 'Insuficiencia cardiaca', note: 'Entrenamiento adaptado.' }, { name: 'Enfermedad arterial periférica', note: 'Programas de marcha.' }],
    assessments: ['6mwt', 'borg'], exercises: ['caminata-aerobica', 'sentarse-levantarse', 'elevacion-talones', 'movilidad-tobillo'],
    simulations: [{ label: 'Sala D: cardiorrespiratoria', path: '/rehab/sala-d' }], cases: [], indications: ['Tras evento cardiaco', 'Prevención secundaria'], precautions: ['Estratificación del riesgo y supervisión según el caso', 'Detener ante dolor torácico, disnea desproporcionada, mareo o arritmias'],
    refs: [...common, 'dibben-cardiac-2021', 'acsm-guidelines', 'borg-1982'], related: ['respiratoria', 'cuidados-criticos'], structures: ['aorta', 'soleo', 'gastrocnemio'],
  },
  {
    id: 'respiratoria', name: 'Fisioterapia respiratoria', icon: 'lungs', color: '#5ac8fa', group: 'Cardiorrespiratoria y crítica', depth: 'completa',
    intro: 'Mejora la ventilación, el aclaramiento de secreciones, la tolerancia al esfuerzo y el control de la disnea en enfermedades respiratorias agudas y crónicas.',
    anatomy: ['Diafragma, músculos intercostales y accesorios (esternocleidomastoideo, escalenos).', 'Movimiento costal en asa de bomba (costillas superiores) y asa de cubo (inferiores).'],
    physiology: ['Mecánica ventilatoria: el diafragma aumenta el diámetro vertical del tórax y genera presión negativa.', 'Volúmenes y capacidades pulmonares.', 'Disnea y su componente perceptivo.'],
    conditions: [{ name: 'EPOC', note: 'La rehabilitación pulmonar mejora la disnea y la capacidad de ejercicio.' }, { name: 'Posoperatorio torácico y abdominal', note: 'Prevención de complicaciones.' }, { name: 'Fibrosis quística', note: 'Técnicas de aclaramiento.' }],
    assessments: ['6mwt', 'borg'], exercises: ['respiracion-diafragmatica', 'labios-fruncidos', 'caminata-aerobica'],
    simulations: [{ label: 'Mecánica respiratoria (Sala D)', path: '/rehab/sala-d' }], cases: ['caso-respiratorio'],
    indications: ['Enfermedad respiratoria crónica', 'Disnea', 'Retención de secreciones'], precautions: ['Vigilar la saturación de oxígeno cuando se disponga de pulsioxímetro', 'Signos de exacerbación'],
    refs: [...common, 'spruit-pr-2013', 'west-respiratory', 'holland-field-tests'], related: ['cardiovascular', 'cuidados-criticos'], structures: ['diafragma', 'costillas', 'nervio_frenico'],
  },
  {
    id: 'cuidados-criticos', name: 'Cuidados críticos', icon: 'heart', color: '#ff8a65', group: 'Cardiorrespiratoria y crítica', depth: 'inicial',
    intro: 'Intervención en unidades de cuidados intensivos: movilización temprana, manejo respiratorio y prevención de la debilidad adquirida en la UCI.',
    anatomy: ['Músculos respiratorios y antigravitatorios afectados por la inmovilidad.'],
    physiology: ['Debilidad adquirida en la UCI', 'Efectos del reposo prolongado en cada sistema.'],
    conditions: [{ name: 'Debilidad adquirida en la UCI', note: '' }, { name: 'Ventilación mecánica prolongada', note: '' }],
    assessments: ['mmt'], exercises: ['movilidad-tobillo', 'cuadriceps-isometrico', 'respiracion-diafragmatica'], simulations: [{ label: 'Diafragma en el atlas', path: '/atlas/diafragma' }],
    cases: [], indications: ['Pacientes críticos estables según criterios de seguridad'], precautions: ['Criterios de seguridad respiratorios, cardiovasculares y neurológicos antes de movilizar (consenso de expertos)'],
    refs: [...common, 'hodgson-icu-2014'], related: ['respiratoria', 'cardiovascular'], structures: ['diafragma'],
  },
  {
    id: 'salud-pelvica', name: 'Salud pélvica', icon: 'shield', color: '#e77fd0', group: 'Salud de la mujer y pélvica', depth: 'intermedia',
    intro: 'Aborda la función del suelo pélvico en todas las personas: continencia urinaria y fecal, prolapso, dolor pélvico y función sexual.',
    anatomy: ['Diafragma pélvico (elevador del ano) y periné.', 'Relación con el diafragma respiratorio y la pared abdominal.'],
    physiology: ['Control de la presión intraabdominal.', 'Mecanismos de continencia.'],
    conditions: [{ name: 'Incontinencia urinaria de esfuerzo', note: 'El entrenamiento del suelo pélvico tiene evidencia consolidada.' }, { name: 'Dolor pélvico persistente', note: 'Abordaje biopsicosocial.' }],
    assessments: ['escala-numerica'], exercises: ['suelo-pelvico', 'activacion-transverso', 'respiracion-diafragmatica'], simulations: [{ label: 'Atlas: suelo pélvico', path: '/atlas/elevador_ano' }],
    cases: [], indications: ['Disfunciones del suelo pélvico'], precautions: ['La valoración intracavitaria requiere formación específica y consentimiento', 'Derivar ante sangrado anormal o síntomas sistémicos'],
    refs: [...common, 'dumoulin-pfmt-2018'], related: ['obstetrica', 'oncologica'], structures: ['elevador_ano', 'transverso_abdominal'],
  },
  {
    id: 'obstetrica', name: 'Obstétrica y posparto', icon: 'heart', color: '#f78fb3', group: 'Salud de la mujer y pélvica', depth: 'inicial',
    intro: 'Acompaña la función física durante el embarazo y el posparto: actividad física segura, dolor lumbopélvico, suelo pélvico y diástasis de los rectos.',
    anatomy: ['Cambios posturales y de la pared abdominal en el embarazo.', 'Línea alba y rectos del abdomen.'],
    physiology: ['Adaptaciones cardiovasculares y respiratorias del embarazo.', 'Recuperación posparto de la pared abdominal y el suelo pélvico.'],
    conditions: [{ name: 'Dolor lumbopélvico del embarazo', note: '' }, { name: 'Diástasis de los rectos', note: '' }],
    assessments: ['escala-numerica'], exercises: ['suelo-pelvico', 'puente-gluteo', 'gato-camello', 'caminata-aerobica'], simulations: [{ label: 'Atlas: recto del abdomen', path: '/atlas/recto_abdominal' }],
    cases: [], indications: ['Embarazo sin contraindicaciones', 'Posparto'], precautions: ['Contraindicaciones y signos de alarma para detener el ejercicio (sangrado, contracciones regulares, pérdida de líquido, mareo, dolor torácico)'],
    refs: [...common, 'acog-pregnancy-2020', 'dumoulin-pfmt-2018'], related: ['salud-pelvica'], structures: ['recto_abdominal', 'elevador_ano'],
  },
  {
    id: 'oncologica', name: 'Fisioterapia oncológica', icon: 'heart', color: '#c792ea', group: 'Áreas especializadas', depth: 'inicial',
    intro: 'Ejercicio y rehabilitación antes, durante y después del tratamiento del cáncer para mejorar la fatiga, la función física y la calidad de vida.',
    anatomy: ['Regiones afectadas por cirugía o radioterapia (p. ej., hombro tras cirugía de mama).'],
    physiology: ['Fatiga relacionada con el cáncer.', 'Efectos de los tratamientos sobre músculo, hueso y sistema cardiovascular.'],
    conditions: [{ name: 'Fatiga relacionada con el cáncer', note: 'El ejercicio aeróbico y de fuerza la reduce (consenso).' }, { name: 'Limitación del hombro tras cirugía de mama', note: '' }, { name: 'Linfedema', note: 'Ver fisioterapia linfática.' }],
    assessments: ['6mwt', 'borg'], exercises: ['caminata-aerobica', 'sentarse-levantarse', 'flexion-hombro', 'flexion-pared'], simulations: [{ label: 'Sala D: respuesta al ejercicio', path: '/rehab/sala-d' }],
    cases: [], indications: ['Personas con cáncer en cualquier fase, según su situación'], precautions: ['Recuentos sanguíneos bajos, metástasis óseas, fiebre: adaptar o posponer el ejercicio con el equipo oncológico'],
    refs: [...common, 'campbell-cancer-2019'], related: ['linfatica', 'paliativos'], structures: ['pectoral_mayor', 'deltoides'],
  },
  {
    id: 'reumatologica', name: 'Fisioterapia reumatológica', icon: 'hand', color: '#ffa94d', group: 'Áreas especializadas', depth: 'inicial',
    intro: 'Actividad física y ejercicio adaptados en enfermedades reumáticas inflamatorias (artritis reumatoide, espondiloartritis) y en la artrosis.',
    anatomy: ['Membrana sinovial y cartílago articular.'],
    physiology: ['Inflamación sistémica y su efecto en articulaciones y fatiga.'],
    conditions: [{ name: 'Artritis reumatoide', note: '' }, { name: 'Espondiloartritis axial', note: '' }, { name: 'Artrosis', note: '' }],
    assessments: ['escala-numerica', 'goniometria'], exercises: ['prension-cilindrica', 'oposicion-pulgar', 'caminata-aerobica', 'gato-camello'], simulations: [{ label: 'Sala F: mano', path: '/rehab/sala-f' }],
    cases: [], indications: ['Enfermedades reumáticas'], precautions: ['Ajustar la intensidad en brotes inflamatorios', 'Proteger articulaciones inestables'],
    refs: [...common, 'rausch-eular-2018', 'bannuru-oarsi-2019'], related: ['mano', 'musculoesqueletica'], structures: ['huesos_mano', 'cartilago_femoral'],
  },
  {
    id: 'vestibular', name: 'Rehabilitación vestibular', icon: 'balance', color: '#2dd4bf', group: 'Neurociencias', depth: 'intermedia',
    intro: 'Tratamiento del vértigo, la inestabilidad y los problemas de visión al mover la cabeza de origen vestibular, mediante adaptación, habituación y entrenamiento del equilibrio.',
    anatomy: ['Laberinto (canales semicirculares y otolitos) y nervio vestibular.', 'Conexiones vestíbulo-oculares y vestíbulo-espinales.'],
    physiology: ['Reflejo vestíbulo-ocular: estabiliza la mirada durante los movimientos de la cabeza.', 'Integración de información visual, vestibular y somatosensorial.', 'Compensación central.'],
    conditions: [{ name: 'Hipofunción vestibular periférica', note: 'La rehabilitación vestibular tiene evidencia consolidada.' }, { name: 'Vértigo posicional paroxístico benigno', note: 'Maniobras de reposicionamiento.' }],
    assessments: ['equilibrio', 'tug'], exercises: ['estabilizacion-mirada', 'marcha-tandem', 'equilibrio-monopodal'], simulations: [{ label: 'Sala E: equilibrio y sistema vestibular', path: '/rehab/sala-e' }],
    cases: ['caso-equilibrio'], indications: ['Vértigo y mareo de origen vestibular'], precautions: ['Descartar causas centrales (ictus) ante vértigo agudo con otros signos neurológicos: urgencia'],
    refs: [...common, 'hall-vestibular-2022'], related: ['neurologica', 'geriatrica'], structures: ['craneo'],
  },
  {
    id: 'mano', name: 'Mano y miembro superior', icon: 'hand', color: '#f472b6', group: 'Áreas especializadas', depth: 'completa',
    intro: 'Recuperación de la función de la mano y el miembro superior tras lesiones de tendones, nervios, fracturas y enfermedades, con especial atención a la motricidad fina.',
    anatomy: ['Carpo, metacarpianos y falanges.', 'Tendones flexores y extensores, poleas y túnel carpiano.', 'Musculatura intrínseca (tenar, hipotenar, interóseos, lumbricales).'],
    physiology: ['Deslizamiento tendinoso y adherencias.', 'Regeneración nerviosa periférica.', 'Tipos de agarre: prensión de fuerza y pinzas de precisión.'],
    conditions: [{ name: 'Fractura de radio distal', note: '', injury: 'fractura-radio-distal' }, { name: 'Síndrome del túnel carpiano', note: '', injury: 'sindrome-tunel-carpiano' }, { name: 'Lesión del nervio radial', note: '', injury: 'lesion-nervio-radial' }, { name: 'Epicondilalgia lateral', note: '', injury: 'epicondilalgia-lateral' }],
    assessments: ['goniometria', 'funcion-mmss'], exercises: ['deslizamientos-tendinosos', 'oposicion-pulgar', 'prension-cilindrica', 'flexion-extension-muneca', 'pronosupinacion'],
    simulations: [{ label: 'Sala F: rehabilitación de mano', path: '/rehab/sala-f' }, { label: 'Atlas: mano', path: '/atlas?region=antebrazo-mano' }],
    cases: [], indications: ['Lesiones de mano y muñeca'], precautions: ['Protocolos específicos tras reparaciones tendinosas', 'Vigilar edema y signos de síndrome de dolor regional complejo'],
    refs: [...common, 'moore-anatomy', 'seddon-1943'], related: ['traumatologica', 'reumatologica', 'neurologica'], structures: ['huesos_mano', 'flexor_profundo_dedos', 'oponente_pulgar', 'nervio_mediano'],
  },
  {
    id: 'columna', name: 'Columna vertebral', icon: 'bone', color: '#60a5fa', group: 'Musculoesquelética y deporte', depth: 'intermedia',
    intro: 'Dolor y función de las regiones cervical, torácica y lumbar, con un enfoque biopsicosocial y basado en el ejercicio.',
    anatomy: ['Segmento móvil: vértebras, disco, articulaciones cigapofisarias y ligamentos.', 'Musculatura profunda (multífido) y superficial (erector de la columna).', 'Raíces nerviosas y su relación con el agujero intervertebral.'],
    physiology: ['Carga discal y adaptación.', 'Dolor radicular frente a dolor referido.'],
    conditions: [{ name: 'Dolor lumbar', note: '', injury: 'dolor-lumbar-persistente' }, { name: 'Dolor cervical', note: 'Categorías clínicas según la guía.' }, { name: 'Radiculopatía', note: 'Síntomas en el territorio de una raíz.' }],
    assessments: ['escala-numerica', 'postura', 'goniometria'], exercises: ['retraccion-cervical', 'bird-dog', 'gato-camello', 'plancha-frontal', 'activacion-transverso'],
    simulations: [{ label: 'Columna en el simulador articular', path: '/biomecanica?tab=articular&joint=columna-lumbar' }], cases: ['caso-lumbar'],
    indications: ['Dolor de columna'], precautions: ['Señales de alarma (cola de caballo, fractura, infección, cáncer)'],
    refs: [...common, 'george-lbp-2021', 'nice-ng59', 'blanpied-neck-2017'], related: ['musculoesqueletica', 'dolor-persistente', 'ergonomia'], structures: ['vertebras_lumbares', 'multifido', 'erector_espinal', 'discos_intervertebrales'],
  },
  {
    id: 'dolor-persistente', name: 'Dolor persistente', icon: 'brain', color: '#a78bfa', group: 'Neurociencias', depth: 'intermedia',
    intro: 'Abordaje del dolor que persiste más allá del tiempo esperado de curación, desde la neurociencia del dolor y el modelo biopsicosocial.',
    anatomy: ['Vías nociceptivas periféricas y centrales.'],
    physiology: ['El dolor es una experiencia producida por el cerebro, influida por factores biológicos, psicológicos y sociales; no es una medida directa del daño (IASP, 2020).', 'Sensibilización central y periférica.', 'Efecto hipoalgésico del ejercicio.'],
    conditions: [{ name: 'Dolor lumbar persistente', note: '', injury: 'dolor-lumbar-persistente' }, { name: 'Fibromialgia', note: 'Dolor generalizado; el ejercicio gradual es recomendable.' }],
    assessments: ['escala-numerica'], exercises: ['caminata-aerobica', 'respiracion-diafragmatica', 'gato-camello'], simulations: [{ label: 'Tutor: neurociencia del dolor', path: '/tutor?q=dolor' }],
    cases: ['caso-lumbar'], indications: ['Dolor crónico con impacto funcional'], precautions: ['Evitar mensajes que aumenten el miedo', 'Detectar riesgo de malestar psicológico importante y derivar'],
    refs: [...common, 'raja-iasp-2020', 'moseley-explaining-pain', 'george-lbp-2021'], related: ['columna', 'musculoesqueletica'], structures: ['medula_espinal'],
  },
  {
    id: 'amputaciones', name: 'Amputaciones y prótesis', icon: 'run', color: '#94a3b8', group: 'Áreas especializadas', depth: 'inicial',
    intro: 'Preparación del muñón, entrenamiento previo y posterior a la prótesis y reeducación de la marcha protésica.',
    anatomy: ['Niveles de amputación (transtibial, transfemoral) y músculos remanentes.'],
    physiology: ['Mayor coste energético de la marcha protésica, mayor cuanto más proximal es la amputación.', 'Dolor del miembro fantasma.'],
    conditions: [{ name: 'Amputación transtibial', note: '' }, { name: 'Amputación transfemoral', note: '' }],
    assessments: ['tug', '6mwt', 'equilibrio'], exercises: ['puente-gluteo', 'abduccion-cadera-lateral', 'equilibrio-monopodal'], simulations: [{ label: 'Laboratorio de marcha', path: '/biomecanica?tab=marcha' }],
    cases: [], indications: ['Personas con amputación de miembro'], precautions: ['Cuidado de la piel del muñón', 'Prevención de contracturas en flexión de cadera y rodilla'],
    refs: [...common, 'perry-gait'], related: ['traumatologica', 'geriatrica'], structures: ['gluteo_medio', 'iliopsoas'],
  },
  {
    id: 'linfatica', name: 'Fisioterapia linfática', icon: 'water', color: '#22d3ee', group: 'Áreas especializadas', depth: 'inicial',
    intro: 'Manejo del linfedema y otros edemas mediante terapia descongestiva compleja: cuidado de la piel, drenaje linfático manual, compresión y ejercicio.',
    anatomy: ['Sistema linfático superficial y profundo; ganglios axilares e inguinales.'],
    physiology: ['Equilibrio de fluidos intersticiales.', 'Efecto de la contracción muscular y la compresión en el retorno linfático.'],
    conditions: [{ name: 'Linfedema secundario (p. ej., tras cirugía oncológica)', note: '' }],
    assessments: [], exercises: ['movilidad-tobillo', 'flexion-hombro', 'caminata-aerobica'], simulations: [{ label: 'Atlas: vasos', path: '/atlas?preset=neurovascular' }],
    cases: [], indications: ['Linfedema'], precautions: ['Infección (celulitis), trombosis venosa aguda o insuficiencia cardiaca descompensada contraindican algunas técnicas'],
    refs: [...common, 'isl-lymphedema-2020', 'campbell-cancer-2019'], related: ['oncologica', 'cardiovascular'], structures: ['vena_safena_mayor'],
  },
  {
    id: 'quemaduras', name: 'Quemaduras y cicatrices', icon: 'shield', color: '#fb923c', group: 'Áreas especializadas', depth: 'inicial',
    intro: 'Prevención de contracturas, mantenimiento de la movilidad y la función, y manejo de cicatrices tras quemaduras y otras lesiones cutáneas.',
    anatomy: ['Capas de la piel y anejos.'],
    physiology: ['Cicatrización cutánea y retracción de la cicatriz.'],
    conditions: [{ name: 'Contractura cicatricial', note: '' }],
    assessments: ['goniometria'], exercises: ['flexion-hombro', 'deslizamientos-tendinosos'], simulations: [{ label: 'Reparación tisular', path: '/lesiones?tab=reparacion' }],
    cases: [], indications: ['Tras quemaduras y cirugías con cicatrices extensas'], precautions: ['Coordinación con el equipo de quemados', 'Cuidado de injertos recientes'],
    refs: [...common, 'gurtner-wound-2008'], related: ['mano', 'cuidados-criticos'], structures: ['piel'],
  },
  {
    id: 'ergonomia', name: 'Ergonomía y salud laboral', icon: 'grid', color: '#facc15', group: 'Comunidad y trabajo', depth: 'inicial',
    intro: 'Prevención de trastornos musculoesqueléticos relacionados con el trabajo, adaptación de tareas y retorno laboral.',
    anatomy: ['Regiones con mayor carga ocupacional: columna, hombro, muñeca.'],
    physiology: ['Carga acumulada, variabilidad del movimiento y pausas.'],
    conditions: [{ name: 'Dolor relacionado con el trabajo', note: '' }, { name: 'Epicondilalgia lateral', note: '', injury: 'epicondilalgia-lateral' }, { name: 'Túnel carpiano', note: '', injury: 'sindrome-tunel-carpiano' }],
    assessments: ['postura'], exercises: ['retraccion-cervical', 'remo-banda', 'flexion-extension-muneca'], simulations: [{ label: 'Simulador de fuerzas (brazo de momento)', path: '/biomecanica?tab=fuerzas' }],
    cases: [], indications: ['Entornos laborales'], precautions: ['No existe una única "postura correcta"; la variación y la capacidad física importan'],
    refs: [...common, 'neumann-kinesiology'], related: ['columna', 'mano'], structures: ['trapecio', 'extensor_radial_largo_carpo'],
  },
  {
    id: 'acuatica', name: 'Fisioterapia acuática', icon: 'water', color: '#38bdf8', group: 'Áreas especializadas', depth: 'intermedia',
    intro: 'Uso de las propiedades físicas del agua (flotación, presión hidrostática, viscosidad) para ejercicio y rehabilitación.',
    anatomy: ['Sin especificidad anatómica: se aplica a múltiples regiones.'],
    physiology: ['La flotación reduce la carga sobre las articulaciones según la profundidad de inmersión.', 'La presión hidrostática aumenta con la profundidad y favorece el retorno venoso.', 'La resistencia del agua aumenta con la velocidad del movimiento.'],
    conditions: [{ name: 'Artrosis', note: '' }, { name: 'Rehabilitación con descarga parcial', note: '' }],
    assessments: [], exercises: ['caminata-aerobica', 'sentadilla'], simulations: [{ label: 'Sala G: rehabilitación acuática', path: '/rehab/sala-g' }],
    cases: [], indications: ['Personas que se benefician de la descarga y la resistencia del agua'], precautions: ['Heridas abiertas, infecciones, incontinencia no controlada, insuficiencia cardiaca descompensada, miedo al agua'],
    refs: [...common, 'becker-aquatic-2009'], related: ['musculoesqueletica', 'reumatologica'], structures: [],
  },
  {
    id: 'maxilofacial', name: 'Rehabilitación maxilofacial (ATM)', icon: 'user', color: '#f9a8d4', group: 'Áreas especializadas', depth: 'inicial',
    intro: 'Trastornos temporomandibulares y función orofacial: dolor, limitación de la apertura, ruidos articulares y su relación con la región cervical.',
    anatomy: ['Articulación temporomandibular con disco articular.', 'Músculos masticatorios: masetero, temporal, pterigoideos.'],
    physiology: ['Rotación y traslación del cóndilo durante la apertura.'],
    conditions: [{ name: 'Trastornos temporomandibulares', note: 'Clasificados con criterios DC/TMD.' }],
    assessments: [], exercises: ['apertura-boca-controlada', 'retraccion-cervical'], simulations: [{ label: 'ATM en el simulador articular', path: '/biomecanica?tab=articular&joint=atm' }],
    cases: [], indications: ['Dolor y disfunción de la ATM'], precautions: ['Derivar ante bloqueo agudo, asimetrías progresivas o síntomas neurológicos'],
    refs: [...common, 'schiffman-dctmd'], related: ['columna'], structures: ['masetero', 'temporal', 'mandibula'],
  },
  {
    id: 'comunitaria', name: 'Fisioterapia comunitaria', icon: 'user', color: '#4ade80', group: 'Comunidad y trabajo', depth: 'inicial',
    intro: 'Promoción de la salud, la actividad física y la participación de personas con discapacidad en su entorno, con enfoque en la accesibilidad y los determinantes sociales.',
    anatomy: ['No específica.'],
    physiology: ['Beneficios de la actividad física en la población (OMS).'],
    conditions: [{ name: 'Discapacidad y barreras de participación', note: 'Analizadas con la CIF.' }],
    assessments: ['6mwt', 'tug'], exercises: ['caminata-aerobica', 'sentarse-levantarse'], simulations: [{ label: 'Casos y CIF', path: '/casos' }],
    cases: [], indications: ['Programas comunitarios'], precautions: ['Adaptar las recomendaciones al contexto y los recursos'],
    refs: [...common, 'bull-who-2020'], related: ['geriatrica', 'neurologica'], structures: [],
  },
  {
    id: 'paliativos', name: 'Cuidados paliativos', icon: 'heart', color: '#cbd5e1', group: 'Áreas especializadas', depth: 'inicial',
    intro: 'Contribuye al confort, la movilidad y los objetivos funcionales de personas con enfermedades avanzadas, respetando sus preferencias.',
    anatomy: ['No específica.'],
    physiology: ['Disnea, fatiga y dolor en enfermedad avanzada.'],
    conditions: [{ name: 'Disnea en enfermedad avanzada', note: '' }, { name: 'Pérdida de movilidad', note: '' }],
    assessments: ['escala-numerica', 'borg'], exercises: ['respiracion-diafragmatica', 'movilidad-tobillo'], simulations: [{ label: 'Respiración (Sala D)', path: '/rehab/sala-d' }],
    cases: [], indications: ['Enfermedad avanzada'], precautions: ['Objetivos definidos con la persona y su familia', 'Fragilidad y riesgo de fracturas'],
    refs: [...common, 'campbell-cancer-2019'], related: ['oncologica', 'respiratoria'], structures: [],
  },
];

export const SPECIALTY_BY_ID: Record<string, Specialty> = Object.fromEntries(SPECIALTIES.map((s) => [s.id, s]));
export const SPECIALTY_GROUPS: SpecialtyGroup[] = ['Musculoesquelética y deporte', 'Neurociencias', 'Ciclo vital', 'Cardiorrespiratoria y crítica', 'Salud de la mujer y pélvica', 'Áreas especializadas', 'Comunidad y trabajo'];
