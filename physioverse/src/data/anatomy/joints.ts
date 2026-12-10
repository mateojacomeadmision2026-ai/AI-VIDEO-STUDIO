import type { JointInfo } from '@/types/content';

/**
 * Articulaciones del simulador. Los rangos de movimiento son valores de referencia de la AAOS
 * recogidos por Norkin y White (2016). Otras fuentes dan cifras distintas; el rango "normal"
 * depende de edad, sexo, actividad y método de medida. No son criterios diagnósticos.
 */
const AAOS = ['norkin-goniometry', 'neumann-kinesiology'];

export const JOINTS: JointInfo[] = [
  {
    id: 'hombro', name: 'Hombro (glenohumeral)', type: 'Sinovial esferoidea (enartrosis)', regions: ['hombro'],
    description: 'Articulación entre la cabeza del húmero y la cavidad glenoidea, la más móvil del cuerpo. Su estabilidad depende sobre todo de los músculos del manguito rotador, la cápsula y el labrum.',
    bones: ['humero', 'escapula'], ligaments: ['capsula_glenohumeral', 'coracoclavicular'],
    movements: [
      { dof: 'shoulder_l.flex', name: 'Flexión / extensión', rom: [-60, 180], plane: 'sagital', axis: 'Mediolateral', muscles: ['deltoides', 'pectoral_mayor', 'biceps_braquial', 'dorsal_ancho', 'redondo_mayor', 'triceps_braquial'] },
      { dof: 'shoulder_l.abd', name: 'Abducción / aducción', rom: [0, 180], plane: 'frontal', axis: 'Anteroposterior', muscles: ['deltoides', 'supraespinoso', 'trapecio', 'serrato_anterior', 'pectoral_mayor', 'dorsal_ancho'] },
      { dof: 'shoulder_l.rot', name: 'Rotación medial / lateral', rom: [-90, 70], plane: 'transversal', axis: 'Longitudinal del húmero', muscles: ['subescapular', 'pectoral_mayor', 'dorsal_ancho', 'infraespinoso', 'redondo_menor'] },
    ],
    biomechanics: [
      'La elevación del brazo combina movimiento glenohumeral y escapulotorácico (ritmo escapulohumeral, clásicamente ~2:1 por encima de los primeros ~30°). El modelo aplica esta proporción de forma simplificada.',
      'El deltoides genera un vector de fuerza con componente ascendente; el manguito rotador comprime y centra la cabeza humeral en la glenoide (par de fuerzas).',
      'La amplitud de rotación disponible depende de la posición de elevación del brazo.',
    ],
    closePacked: 'Abducción máxima con rotación lateral', refs: [...AAOS, 'inman-1944'],
    camera: { target: [0.18, 1.4, 0], distance: 0.75, view: 'anterior' },
  },
  {
    id: 'escapulotoracica', name: 'Complejo escapulotorácico', type: 'Unión funcional (no sinovial) con articulaciones esternoclavicular y acromioclavicular', regions: ['hombro'],
    description: 'Deslizamiento de la escápula sobre la pared torácica, guiado por la clavícula. Permite elevación/descenso, protracción/retracción y rotación superior/inferior.',
    bones: ['escapula', 'clavicula', 'costillas'], ligaments: ['coracoclavicular'],
    movements: [
      { dof: 'shoulder_l.abd', name: 'Rotación superior acoplada a la elevación humeral', rom: [0, 180], plane: 'frontal', axis: 'Anteroposterior (oblicuo)', muscles: ['trapecio', 'serrato_anterior'] },
    ],
    biomechanics: ['El trapecio (porciones descendente y ascendente) y el serrato anterior forman un par de fuerzas que rota la escápula hacia arriba.', 'En el modelo la rotación escapular se calcula a partir de la elevación humeral; no se simulan por separado elevación ni protracción.'],
    refs: [...AAOS, 'inman-1944'], camera: { target: [0.12, 1.36, -0.06], distance: 0.8, view: 'posterior' },
  },
  {
    id: 'codo', name: 'Codo (humerocubital y humerorradial)', type: 'Sinovial en bisagra (troclear)', regions: ['brazo-codo'],
    description: 'La tróclea humeral se articula con la escotadura troclear del cúbito; el capítulo con la cabeza del radio.',
    bones: ['humero', 'cubito', 'radio'], ligaments: [],
    movements: [{ dof: 'elbow_l.flex', name: 'Flexión / extensión', rom: [0, 150], plane: 'sagital', axis: 'Mediolateral (a través de los epicóndilos)', muscles: ['biceps_braquial', 'braquial', 'braquiorradial', 'triceps_braquial'] }],
    biomechanics: ['El brazo de momento del bíceps es mayor cerca de los 90° de flexión.', 'En extensión, el antebrazo forma con el brazo un ángulo de carga en valgo de unos grados, variable entre personas.'],
    closePacked: 'Extensión completa con supinación', refs: AAOS, camera: { target: [0.2, 1.1, -0.02], distance: 0.6, view: 'lateral' },
  },
  {
    id: 'radiocubital', name: 'Radiocubitales proximal y distal', type: 'Sinoviales trocoides (pivote)', regions: ['antebrazo-mano', 'brazo-codo'],
    description: 'La cabeza del radio gira en el anillo del ligamento anular y el extremo distal del radio rota alrededor de la cabeza del cúbito.',
    bones: ['radio', 'cubito'], ligaments: [],
    movements: [{ dof: 'forearm_l.pron', name: 'Supinación (0) → pronación (160) en el modelo. Referencia: 80° de pronación y 80° de supinación desde la posición neutra (valor 80 del deslizador).', rom: [0, 160], plane: 'transversal', axis: 'Longitudinal (cabeza del radio → cabeza del cúbito)', muscles: ['pronador_redondo', 'biceps_braquial'] }],
    biomechanics: ['Con el codo a 90° y pegado al cuerpo se aísla la pronosupinación de la rotación del hombro.', 'El modelo rota el radio alrededor de un eje simplificado; no simula la curvatura real de los huesos.'],
    refs: AAOS, camera: { target: [0.22, 0.97, 0], distance: 0.6, view: 'anterior' },
  },
  {
    id: 'muneca', name: 'Muñeca (radiocarpiana y mediocarpiana)', type: 'Sinovial elipsoidea (condílea)', regions: ['antebrazo-mano'],
    description: 'El radio y el disco articular se articulan con la fila proximal del carpo; la articulación mediocarpiana contribuye notablemente al movimiento.',
    bones: ['radio', 'huesos_mano'], ligaments: ['retinaculo_flexor'],
    movements: [
      { dof: 'wrist_l.flex', name: 'Flexión / extensión', rom: [-70, 80], plane: 'sagital', axis: 'Mediolateral (a través del hueso grande)', muscles: ['flexor_radial_carpo', 'flexor_cubital_carpo', 'extensor_radial_largo_carpo', 'extensor_dedos'] },
      { dof: 'wrist_l.dev', name: 'Desviación radial / cubital', rom: [-20, 30], plane: 'frontal', axis: 'Anteroposterior', muscles: ['flexor_cubital_carpo', 'flexor_radial_carpo', 'extensor_radial_largo_carpo'] },
    ],
    biomechanics: ['La extensión ligera de muñeca alarga los flexores de los dedos y favorece la fuerza de agarre (efecto tenodesis).'],
    closePacked: 'Extensión completa', refs: AAOS, camera: { target: [0.23, 0.82, 0], distance: 0.45, view: 'anterior' },
  },
  {
    id: 'mano', name: 'Articulaciones de la mano (CMC, MCF e IF)', type: 'Silla de montar (CMC del pulgar), condíleas (MCF) y bisagras (IF)', regions: ['antebrazo-mano'],
    description: 'La carpometacarpiana del pulgar permite la oposición; las metacarpofalángicas permiten flexión, extensión, abducción y aducción; las interfalángicas, solo flexoextensión.',
    bones: ['huesos_mano'], ligaments: [],
    movements: [
      { dof: 'digit2_l.flex', name: 'Flexión de los dedos (MCF 0–90°, IFP 0–100°, IFD 0–90° en AAOS; el modelo reparte la flexión entre las tres)', rom: [-20, 90], plane: 'sagital', axis: 'Mediolateral', muscles: ['flexor_superficial_dedos', 'flexor_profundo_dedos', 'extensor_dedos', 'primer_interoseo_dorsal'] },
      { dof: 'digit1_l.opp', name: 'Oposición del pulgar', rom: [0, 60], plane: 'transversal', axis: 'Oblicuo', muscles: ['oponente_pulgar'] },
    ],
    biomechanics: ['Las poleas de la vaina flexora mantienen los tendones cerca del hueso y evitan el efecto "cuerda de arco".', 'La pinza fina requiere estabilidad del pulgar (oponente) y del índice (primer interóseo dorsal).'],
    refs: AAOS, camera: { target: [0.235, 0.77, 0], distance: 0.35, view: 'anterior' },
  },
  {
    id: 'cadera', name: 'Cadera (coxofemoral)', type: 'Sinovial esferoidea', regions: ['pelvis-cadera'],
    description: 'La cabeza femoral se aloja profundamente en el acetábulo, profundizado por el labrum; articulación muy estable y de carga.',
    bones: ['femur', 'pelvis_osea'], ligaments: [],
    movements: [
      { dof: 'hip_l.flex', name: 'Flexión / extensión', rom: [-30, 120], plane: 'sagital', axis: 'Mediolateral', muscles: ['iliopsoas', 'recto_femoral', 'sartorio', 'gluteo_mayor', 'biceps_femoral', 'semitendinoso'] },
      { dof: 'hip_l.abd', name: 'Abducción / aducción', rom: [-30, 45], plane: 'frontal', axis: 'Anteroposterior', muscles: ['gluteo_medio', 'gluteo_menor', 'tensor_fascia_lata', 'aductor_largo', 'aductor_mayor', 'gracil'] },
      { dof: 'hip_l.rot', name: 'Rotación medial / lateral', rom: [-45, 45], plane: 'transversal', axis: 'Longitudinal (vertical)', muscles: ['gluteo_menor', 'tensor_fascia_lata', 'gluteo_mayor', 'sartorio'] },
    ],
    biomechanics: ['En apoyo monopodal, los abductores deben equilibrar el momento que genera el peso corporal alrededor de la cabeza femoral; por eso la fuerza articular de la cadera supera varias veces el peso corporal en la marcha (Neumann, 2017).', 'La flexión de cadera con rodilla extendida está limitada por la longitud de los isquiotibiales.'],
    closePacked: 'Extensión con rotación medial y abducción', refs: AAOS, camera: { target: [0.09, 0.92, 0], distance: 0.8, view: 'anterior' },
  },
  {
    id: 'rodilla', name: 'Rodilla (femorotibial y patelofemoral)', type: 'Sinovial bicondílea (bisagra modificada)', regions: ['muslo-rodilla'],
    description: 'Los cóndilos femorales ruedan y se deslizan sobre la meseta tibial, con los meniscos aumentando la congruencia. La rótula se desliza en la tróclea femoral.',
    bones: ['femur', 'tibia', 'rotula'], ligaments: ['lca', 'lcp', 'lcm', 'lcl', 'ligamento_rotuliano'],
    movements: [{ dof: 'knee_l.flex', name: 'Flexión / extensión', rom: [0, 135], plane: 'sagital', axis: 'Mediolateral (variable, a través de los epicóndilos)', muscles: ['recto_femoral', 'vasto_lateral', 'vasto_medial', 'vasto_intermedio', 'biceps_femoral', 'semitendinoso', 'semimembranoso', 'gastrocnemio'] }],
    biomechanics: [
      'Al final de la extensión en cadena cinética cerrada, el fémur rota medialmente sobre la tibia ("mecanismo de atornillamiento"); el modelo no simula esta rotación acoplada.',
      'La rótula aumenta el brazo de momento del cuádriceps.',
      'En la extensión de rodilla en cadena abierta, el LCA recibe mayor carga en los últimos grados de extensión; en sentadilla la carga del LCA suele ser menor (Neumann, 2017).',
    ],
    closePacked: 'Extensión completa con rotación lateral de la tibia', refs: [...AAOS, 'logerstedt-knee-2017'], camera: { target: [0.09, 0.5, 0.01], distance: 0.6, view: 'anterior' },
  },
  {
    id: 'tobillo', name: 'Tobillo (talocrural) y subastragalina', type: 'Talocrural: bisagra; subastragalina: sinovial plana compleja', regions: ['pierna-pie'],
    description: 'La mortaja tibioperonea abraza la tróclea del astrágalo (talocrural); entre astrágalo y calcáneo ocurre la mayor parte de la inversión y la eversión (subastragalina).',
    bones: ['tibia', 'perone', 'huesos_pie'], ligaments: ['ataa', 'calcaneofibular', 'talofibular_posterior', 'deltoideo', 'tendon_calcaneo'],
    movements: [
      { dof: 'ankle_l.df', name: 'Flexión dorsal / plantar', rom: [-50, 20], plane: 'sagital', axis: 'Mediolateral (bimaleolar, oblicuo)', muscles: ['tibial_anterior', 'extensor_largo_dedos', 'gastrocnemio', 'soleo', 'tibial_posterior', 'fibular_largo'] },
      { dof: 'ankle_l.inv', name: 'Inversión / eversión', rom: [-15, 35], plane: 'frontal', axis: 'Anteroposterior (oblicuo en la realidad)', muscles: ['tibial_anterior', 'tibial_posterior', 'fibular_largo', 'fibular_corto'] },
    ],
    biomechanics: ['La tróclea del astrágalo es más ancha por delante: en flexión dorsal la mortaja es más estable; en flexión plantar, menos (mayor riesgo de esguince por inversión).', 'Los ejes reales de la talocrural y la subastragalina son oblicuos; el modelo los simplifica a ejes cardinales.'],
    closePacked: 'Talocrural: flexión dorsal máxima', refs: [...AAOS, 'martin-ankle-2021'], camera: { target: [0.09, 0.07, 0.02], distance: 0.5, view: 'lateral' },
  },
  {
    id: 'pie', name: 'Pie (mediotarsianas, tarsometatarsianas y metatarsofalángicas)', type: 'Varias sinoviales planas y condíleas', regions: ['pierna-pie'],
    description: 'El pie alterna entre una estructura flexible (adaptación al terreno) y una palanca rígida para el despegue.',
    bones: ['huesos_pie'], ligaments: [],
    movements: [{ dof: 'toes_l.ext', name: 'Extensión / flexión de los dedos (MTF)', rom: [-40, 70], plane: 'sagital', axis: 'Mediolateral', muscles: ['extensor_largo_dedos'] }],
    biomechanics: ['La extensión de las metatarsofalángicas tensa la fascia plantar y eleva el arco (mecanismo de molinete).'],
    refs: AAOS, camera: { target: [0.1, 0.03, 0.08], distance: 0.45, view: 'lateral' },
  },
  {
    id: 'columna-lumbar', name: 'Columna lumbar y toracolumbar', type: 'Sínfisis intervertebrales y articulaciones cigapofisarias sinoviales planas', regions: ['columna'],
    description: 'Cada segmento móvil incluye dos vértebras, el disco y dos articulaciones cigapofisarias. La AAOS da valores de referencia para la región toracolumbar en conjunto.',
    bones: ['vertebras_lumbares', 'vertebras_toracicas', 'sacro'], ligaments: [],
    movements: [
      { dof: 'lumbar.flex', name: 'Flexión / extensión (AAOS toracolumbar: 80° / 25°; el modelo reparte el movimiento entre lumbar y torácica)', rom: [-25, 50], plane: 'sagital', axis: 'Mediolateral', muscles: ['recto_abdominal', 'oblicuo_externo', 'erector_espinal', 'multifido'] },
      { dof: 'lumbar.lat', name: 'Inclinación lateral (AAOS toracolumbar: 35°)', rom: [-25, 25], plane: 'frontal', axis: 'Anteroposterior', muscles: ['cuadrado_lumbar', 'oblicuo_externo', 'erector_espinal'] },
    ],
    biomechanics: ['La flexión del tronco al inclinarse combina movimiento lumbar e inclinación pélvica (ritmo lumbopélvico).', 'Al flexionar el tronco sin carga, la musculatura extensora controla el descenso de forma excéntrica.'],
    refs: [...AAOS, 'george-lbp-2021'], camera: { target: [0, 1.08, -0.06], distance: 0.9, view: 'lateral' },
  },
  {
    id: 'columna-toracica', name: 'Columna torácica', type: 'Sínfisis intervertebrales y cigapofisarias', regions: ['columna', 'torax'],
    description: 'Su unión con las costillas la hace más rígida; la orientación de sus carillas favorece la rotación.',
    bones: ['vertebras_toracicas', 'costillas'], ligaments: [],
    movements: [{ dof: 'thorax.rot', name: 'Rotación (AAOS toracolumbar: 45°)', rom: [-35, 35], plane: 'transversal', axis: 'Vertical', muscles: ['oblicuo_externo', 'multifido'] }],
    biomechanics: ['La movilidad torácica contribuye a la elevación completa del brazo y a la mecánica respiratoria.'],
    refs: AAOS, camera: { target: [0, 1.3, -0.07], distance: 0.9, view: 'posterior' },
  },
  {
    id: 'columna-cervical', name: 'Columna cervical', type: 'Atlantooccipital, atlantoaxial y cigapofisarias', regions: ['columna', 'cabeza-cuello'],
    description: 'Región más móvil de la columna; la articulación atlantoaxial aporta gran parte de la rotación.',
    bones: ['vertebras_cervicales', 'craneo'], ligaments: [],
    movements: [
      { dof: 'neck.flex', name: 'Flexión / extensión (AAOS: 45° / 45°)', rom: [-45, 45], plane: 'sagital', axis: 'Mediolateral', muscles: ['esternocleidomastoideo', 'trapecio', 'erector_espinal'] },
      { dof: 'neck.rot', name: 'Rotación (AAOS: 60°)', rom: [-60, 60], plane: 'transversal', axis: 'Vertical', muscles: ['esternocleidomastoideo'] },
      { dof: 'neck.lat', name: 'Inclinación lateral (AAOS: 45°)', rom: [-45, 45], plane: 'frontal', axis: 'Anteroposterior', muscles: ['esternocleidomastoideo', 'trapecio'] },
    ],
    biomechanics: ['La postura de cabeza adelantada aumenta el momento flexor que deben contrarrestar los extensores cervicales.'],
    refs: [...AAOS, 'blanpied-neck-2017'], camera: { target: [0, 1.52, -0.03], distance: 0.6, view: 'lateral' },
  },
  {
    id: 'atm', name: 'Articulación temporomandibular (ATM)', type: 'Sinovial bicondílea con disco articular', regions: ['cabeza-cuello'],
    description: 'El cóndilo mandibular y el disco se articulan con la fosa y el tubérculo articular del temporal. La apertura combina rotación y traslación anterior del cóndilo.',
    bones: ['mandibula', 'craneo'], ligaments: [],
    movements: [{ dof: 'jaw.open', name: 'Apertura (depresión) mandibular — en clínica se mide en milímetros de distancia interincisal; el modelo usa un ángulo ilustrativo', rom: [0, 30], plane: 'sagital', axis: 'Mediolateral (bicondílea)', muscles: ['masetero', 'temporal'] }],
    biomechanics: ['La primera parte de la apertura es sobre todo rotación; la segunda añade traslación anterior del cóndilo. El modelo solo representa la rotación.'],
    refs: ['moore-anatomy', 'schiffman-dctmd'], camera: { target: [0, 1.6, 0.03], distance: 0.45, view: 'lateral' },
  },
];

export const JOINT_BY_ID: Record<string, JointInfo> = Object.fromEntries(JOINTS.map((j) => [j.id, j]));
