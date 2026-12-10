import type { Region } from '@/types/content';

export type TissueType = 'ligamento' | 'tendon' | 'musculo' | 'hueso' | 'nervio' | 'cartilago' | 'capsula' | 'multifactorial';

export interface Injury {
  id: string;
  name: string;
  regions: Region[];
  tissue: TissueType;
  summary: string;
  /** Estructuras que se resaltan en el modelo 3D (estructura afectada primero). */
  affected: string[];
  related: string[];
  mechanism: string[];
  /** Animación del mecanismo: ángulos de inicio y fin del rig. */
  mechanismAnim?: { from: Record<string, number>; to: Record<string, number>; label: string };
  repair: string;
  consequences: string[];
  limited: { dof: string; note: string }[];
  rehab: { phase: string; goals: string[] }[];
  redFlags: string[];
  exercises: string[];
  specialties: string[];
  refs: string[];
  camera: { target: [number, number, number]; distance: number; view: 'anterior' | 'posterior' | 'lateral' | 'superior' | 'lateral-der' };
  cases?: string[];
}

const NO_TIMELINE = 'La duración de cada etapa varía según la persona, la gravedad, el tejido y el tratamiento; la progresión se basa en criterios funcionales, no en fechas fijas.';

export const INJURIES: Injury[] = [
  {
    id: 'esguince-tobillo', name: 'Esguince lateral de tobillo', regions: ['pierna-pie'], tissue: 'ligamento',
    summary: 'Lesión de los ligamentos laterales del tobillo, con mayor frecuencia el ligamento talofibular anterior, por un mecanismo de inversión.',
    affected: ['ataa', 'calcaneofibular'], related: ['talofibular_posterior', 'fibular_largo', 'fibular_corto', 'perone', 'huesos_pie'],
    mechanism: ['Inversión brusca del pie, a menudo combinada con flexión plantar (aterrizar sobre el pie de otro jugador, pisar un desnivel).', 'En flexión plantar la parte más estrecha del astrágalo queda en la mortaja y la articulación es menos estable.'],
    mechanismAnim: { from: { 'ankle_l.df': 0, 'ankle_l.inv': 0 }, to: { 'ankle_l.df': -25, 'ankle_l.inv': 35 }, label: 'Inversión con flexión plantar' },
    repair: 'El ligamento cicatriza mediante inflamación, proliferación de colágeno y remodelación. El tejido reparado puede tener propiedades mecánicas distintas del original durante mucho tiempo, y algunas personas desarrollan inestabilidad crónica.',
    consequences: ['Dolor y tumefacción lateral', 'Dificultad para cargar peso', 'Disminución de la flexión dorsal', 'Déficit de equilibrio y control neuromuscular', 'Riesgo de recidiva'],
    limited: [{ dof: 'ankle_l.df', note: 'La flexión dorsal suele estar limitada tras la lesión.' }, { dof: 'ankle_l.inv', note: 'La inversión reproduce la tensión del ligamento lesionado.' }],
    rehab: [
      { phase: 'Protección y control de síntomas', goals: ['Proteger el tejido según la gravedad', 'Carga temprana tolerada en la mayoría de los casos, guiada por el profesional', 'Control del edema'] },
      { phase: 'Recuperación del movimiento y la carga', goals: ['Recuperar la flexión dorsal', 'Fortalecer eversores y flexores plantares', 'Normalizar la marcha'] },
      { phase: 'Control neuromuscular', goals: ['Entrenamiento del equilibrio progresivo', 'Ejercicios en superficies y tareas variadas'] },
      { phase: 'Retorno a la actividad', goals: ['Tareas específicas del deporte o trabajo', 'Criterios funcionales de retorno', 'Prevención de recidivas (el entrenamiento del equilibrio tiene respaldo preventivo)'] },
    ],
    redFlags: ['Imposibilidad de dar 4 pasos o dolor óseo en zonas descritas por las reglas de Ottawa (posible fractura): valoración médica', 'Deformidad evidente', 'Hormigueo, frialdad o cambios de color del pie', 'Dolor desproporcionado o que empeora'],
    exercises: ['movilidad-tobillo', 'elevacion-talones', 'equilibrio-monopodal', 'flexion-dorsal-tobillo-banda'], specialties: ['deportiva', 'musculoesqueletica', 'traumatologica'],
    refs: ['martin-ankle-2021', 'vuurberg-ankle', 'delahunt-roast', 'stiell-ottawa'], camera: { target: [0.1, 0.07, 0.02], distance: 0.5, view: 'lateral' }, cases: ['caso-tobillo'],
  },
  {
    id: 'lesion-lca', name: 'Lesión del ligamento cruzado anterior (LCA)', regions: ['muslo-rodilla'], tissue: 'ligamento',
    summary: 'Rotura parcial o completa del LCA, frecuente en deportes con saltos, giros y cambios de dirección.',
    affected: ['lca'], related: ['menisco_medial', 'menisco_lateral', 'lcm', 'femur', 'tibia', 'vasto_medial', 'semitendinoso', 'cartilago_femoral'],
    mechanism: ['Mecanismo sin contacto: desaceleración o aterrizaje con la rodilla cerca de la extensión, combinando valgo y rotación.', 'Mecanismo con contacto: impacto en la cara lateral de la rodilla que la lleva a valgo.', 'Con frecuencia se acompaña de lesiones meniscales, condrales o del LCM.'],
    mechanismAnim: { from: { 'knee_l.flex': 20, 'hip_l.flex': 20, 'hip_l.rot': 0, 'hip_l.abd': 0 }, to: { 'knee_l.flex': 15, 'hip_l.flex': 25, 'hip_l.rot': 20, 'hip_l.abd': -12 }, label: 'Valgo dinámico con rotación' },
    repair: 'El LCA intraarticular tiene una capacidad de cicatrización espontánea limitada. Algunas personas logran buena función con rehabilitación sin cirugía y otras requieren reconstrucción con injerto; la decisión es individual y compartida.',
    consequences: ['Inestabilidad o sensación de "fallo" de la rodilla en giros', 'Derrame articular inicial', 'Debilidad del cuádriceps', 'Mayor riesgo de artrosis a largo plazo'],
    limited: [{ dof: 'knee_l.flex', note: 'Pérdida inicial de extensión y flexión por derrame y dolor.' }],
    rehab: [
      { phase: 'Fase inicial', goals: ['Controlar el derrame', 'Recuperar la extensión completa', 'Activar el cuádriceps'] },
      { phase: 'Fuerza y control', goals: ['Fortalecimiento progresivo de cuádriceps e isquiotibiales', 'Control neuromuscular y equilibrio'] },
      { phase: 'Fase funcional', goals: ['Carrera, saltos y cambios de dirección progresivos', 'Calidad de aterrizaje'] },
      { phase: 'Retorno al deporte', goals: ['Decisión basada en múltiples criterios (fuerza, saltos, confianza psicológica)', 'Programa preventivo continuado'] },
    ],
    redFlags: ['Bloqueo mecánico de la rodilla (posible lesión meniscal desplazada)', 'Derrame a tensión con dolor intenso', 'Signos de infección tras cirugía (fiebre, enrojecimiento, calor)', 'Dolor e hinchazón de la pantorrilla'],
    exercises: ['cuadriceps-isometrico', 'deslizamiento-talon', 'sentadilla', 'step-up', 'equilibrio-monopodal', 'extension-rodilla-sentado'], specialties: ['deportiva', 'traumatologica'],
    refs: ['logerstedt-knee-2017', 'filbay-acl', 'ardern-rts', 'grindem-delaware-oslo'], camera: { target: [0.09, 0.5, 0.0], distance: 0.42, view: 'anterior' }, cases: ['caso-lca'],
  },
  {
    id: 'lesion-meniscal', name: 'Lesión meniscal', regions: ['muslo-rodilla'], tissue: 'cartilago',
    summary: 'Rotura de un menisco: traumática (jóvenes, giros con carga) o degenerativa (personas de mediana edad o mayores).',
    affected: ['menisco_medial', 'menisco_lateral'], related: ['cartilago_femoral', 'lca', 'lcm', 'tibia', 'femur'],
    mechanism: ['Giro con la rodilla flexionada y el pie apoyado.', 'Cambios degenerativos que hacen el menisco más vulnerable a cargas habituales.'],
    mechanismAnim: { from: { 'knee_l.flex': 30, 'hip_l.rot': 0 }, to: { 'knee_l.flex': 45, 'hip_l.rot': 20 }, label: 'Rotación con rodilla flexionada en carga' },
    repair: 'Solo la periferia del menisco está vascularizada; las roturas en la zona interna tienen escasa capacidad de cicatrización.',
    consequences: ['Dolor en la interlínea articular', 'Derrame', 'Bloqueo o enganches en algunos casos', 'Dificultad en cuclillas'],
    limited: [{ dof: 'knee_l.flex', note: 'La flexión profunda suele ser dolorosa.' }],
    rehab: [
      { phase: 'Manejo de síntomas', goals: ['Educación sobre la carga', 'Ejercicio adaptado'] },
      { phase: 'Fortalecimiento y función', goals: ['Ejercicio progresivo supervisado (en roturas degenerativas tiene resultados comparables a la cirugía según ensayos)'] },
    ],
    redFlags: ['Rodilla bloqueada que no se puede extender', 'Derrame importante tras traumatismo'],
    exercises: ['cuadriceps-isometrico', 'sentadilla', 'step-up', 'extension-rodilla-sentado'], specialties: ['musculoesqueletica', 'traumatologica'],
    refs: ['kise-meniscus', 'logerstedt-meniscus-2018'], camera: { target: [0.09, 0.49, 0], distance: 0.35, view: 'superior' },
  },
  {
    id: 'tendinopatia-aquilea', name: 'Tendinopatía aquílea', regions: ['pierna-pie'], tissue: 'tendon',
    summary: 'Dolor y alteración de la capacidad de carga del tendón calcáneo, en su porción media o en la inserción.',
    affected: ['tendon_calcaneo'], related: ['gastrocnemio', 'soleo', 'huesos_pie'],
    mechanism: ['Cambios en la carga que superan la capacidad de adaptación del tendón (aumentos bruscos de carrera o saltos).', 'Factores individuales (edad, algunos fármacos, enfermedades metabólicas).'],
    mechanismAnim: { from: { 'ankle_l.df': 0, 'knee_l.flex': 0 }, to: { 'ankle_l.df': 15, 'knee_l.flex': 20 }, label: 'Carga del tendón en flexión dorsal' },
    repair: 'El tendón se adapta lentamente a la carga. Los modelos explicativos (como el del continuo de Cook y Purdam) son hipótesis útiles, no hechos establecidos.',
    consequences: ['Dolor matutino y al iniciar la actividad', 'Rigidez', 'Disminución de la capacidad de salto y de la resistencia de la pantorrilla'],
    limited: [{ dof: 'ankle_l.df', note: 'La flexión dorsal con carga puede ser dolorosa.' }],
    rehab: [
      { phase: 'Gestión de la carga', goals: ['Ajustar temporalmente las actividades que agravan', 'Educación'] },
      { phase: 'Carga progresiva', goals: ['Ejercicios isométricos e isotónicos de pantorrilla', 'Progresión según la respuesta del dolor en 24 horas'] },
      { phase: 'Almacenamiento de energía', goals: ['Saltos y pliometría progresiva', 'Retorno a la carrera'] },
    ],
    redFlags: ['Chasquido o golpe súbito con incapacidad para ponerse de puntillas (posible rotura)', 'Dolor con hinchazón difusa y enrojecimiento'],
    exercises: ['elevacion-talones', 'elevacion-talones-excentrica'], specialties: ['deportiva', 'musculoesqueletica'],
    refs: ['martin-achilles-2018', 'cook-tendon-continuum'], camera: { target: [0.09, 0.12, -0.05], distance: 0.5, view: 'posterior' },
  },
  {
    id: 'lesion-isquiotibiales', name: 'Lesión muscular de isquiotibiales', regions: ['muslo-rodilla'], tissue: 'musculo',
    summary: 'Lesión de los isquiotibiales, en especial de la cabeza larga del bíceps femoral, típica del esprint.',
    affected: ['biceps_femoral'], related: ['semitendinoso', 'semimembranoso', 'gluteo_mayor', 'nervio_ciatico'],
    mechanism: ['Esprint: final de la oscilación, cuando los isquiotibiales frenan la extensión de rodilla en posición alargada.', 'Estiramiento extremo (danza, patadas altas), que afecta más al tendón proximal.'],
    mechanismAnim: { from: { 'hip_l.flex': 30, 'knee_l.flex': 60 }, to: { 'hip_l.flex': 70, 'knee_l.flex': 10 }, label: 'Cadera flexionada y rodilla que se extiende' },
    repair: 'El músculo se repara con regeneración de fibras y formación de tejido conectivo. Las lesiones que afectan al tejido conectivo intramuscular o al tendón suelen requerir procesos más largos.',
    consequences: ['Dolor súbito en la parte posterior del muslo', 'Debilidad en flexión de rodilla', 'Limitación del rango de flexión de cadera con rodilla extendida'],
    limited: [{ dof: 'hip_l.flex', note: 'La elevación de la pierna recta es limitada y dolorosa.' }],
    rehab: [
      { phase: 'Protección', goals: ['Carga temprana tolerada', 'Marcha normalizada'] },
      { phase: 'Fuerza', goals: ['Fortalecimiento progresivo, incluido excéntrico y en posiciones alargadas'] },
      { phase: 'Velocidad', goals: ['Carrera progresiva hasta velocidad máxima', 'Criterios funcionales de retorno'] },
    ],
    redFlags: ['Equimosis extensa con chasquido y dificultad para caminar (posible avulsión tendinosa proximal)', 'Síntomas neurológicos en la pierna'],
    exercises: ['puente-gluteo', 'curl-nordico', 'estiramiento-isquiotibiales'], specialties: ['deportiva'],
    refs: ['munich-muscle'], camera: { target: [0.1, 0.7, -0.05], distance: 0.9, view: 'posterior' },
  },
  {
    id: 'rotura-manguito', name: 'Rotura del manguito rotador', regions: ['hombro'], tissue: 'tendon',
    summary: 'Rotura de uno o más tendones del manguito rotador, con mayor frecuencia el supraespinoso; puede ser traumática o degenerativa.',
    affected: ['supraespinoso'], related: ['infraespinoso', 'subescapular', 'redondo_menor', 'deltoides', 'humero', 'escapula'],
    mechanism: ['Degenerativo: frecuente a partir de la mediana edad, muchas veces sin síntomas.', 'Traumático: caída sobre el brazo extendido o tracción brusca.'],
    mechanismAnim: { from: { 'shoulder_l.abd': 0 }, to: { 'shoulder_l.abd': 90 }, label: 'Elevación del brazo (carga del supraespinoso)' },
    repair: 'Las roturas de espesor completo no cicatrizan espontáneamente; la función depende de la compensación del resto de músculos. El manejo (ejercicio o cirugía) se decide de forma individual.',
    consequences: ['Dolor al elevar el brazo y nocturno', 'Debilidad en abducción y rotación lateral', 'Dificultad en actividades por encima de la cabeza'],
    limited: [{ dof: 'shoulder_l.abd', note: 'La elevación activa puede estar limitada con la pasiva conservada.' }],
    rehab: [
      { phase: 'Control del dolor y movilidad', goals: ['Educación', 'Movilidad asistida'] },
      { phase: 'Fortalecimiento', goals: ['Rotadores laterales, deltoides y musculatura escapular de forma progresiva'] },
      { phase: 'Función', goals: ['Tareas por encima de la cabeza', 'Retorno a la actividad'] },
    ],
    redFlags: ['Pérdida brusca de fuerza tras un traumatismo en personas jóvenes (valorar reparación precoz)', 'Deformidad, fiebre o dolor no mecánico'],
    exercises: ['pendulo-codman', 'rotacion-externa-banda', 'flexion-hombro', 'remo-banda'], specialties: ['musculoesqueletica', 'traumatologica'],
    refs: ['lewis-rcrsp'], camera: { target: [0.17, 1.42, -0.02], distance: 0.5, view: 'superior' }, cases: ['caso-hombro'],
  },
  {
    id: 'fractura-radio-distal', name: 'Fractura del radio distal', regions: ['antebrazo-mano'], tissue: 'hueso',
    summary: 'Fractura del extremo distal del radio, frecuente tras caídas sobre la mano extendida.',
    affected: ['radio'], related: ['cubito', 'huesos_mano', 'nervio_mediano', 'flexor_radial_carpo', 'extensor_radial_largo_carpo'],
    mechanism: ['Caída sobre la mano con la muñeca en extensión.', 'Más frecuente en personas con baja densidad ósea.'],
    mechanismAnim: { from: { 'wrist_l.flex': 0, 'shoulder_l.flex': 0 }, to: { 'wrist_l.flex': -70, 'shoulder_l.flex': 70 }, label: 'Caída sobre la mano en extensión' },
    repair: 'El hueso se repara con formación de callo y remodelación posterior, uno de los pocos tejidos que puede regenerarse con estructura similar a la original.',
    consequences: ['Rigidez de muñeca y antebrazo tras la inmovilización', 'Pérdida de fuerza de prensión', 'Dificultad en actividades de la vida diaria'],
    limited: [{ dof: 'forearm_l.pron', note: 'La pronosupinación suele quedar limitada.' }, { dof: 'wrist_l.flex', note: 'Pérdida de flexión y extensión.' }],
    rehab: [
      { phase: 'Inmovilización o fijación', goals: ['Movilidad de dedos, codo y hombro no afectados', 'Control del edema'] },
      { phase: 'Movilidad', goals: ['Recuperar la movilidad de muñeca y antebrazo según indicación'] },
      { phase: 'Fuerza y función', goals: ['Prensión, cargas progresivas y actividades de la vida diaria'] },
    ],
    redFlags: ['Hormigueo progresivo en los dedos (compresión del nervio mediano)', 'Dolor desproporcionado, cambios de color o temperatura (posible síndrome de dolor regional complejo)', 'Escayola demasiado apretada'],
    exercises: ['pronosupinacion', 'flexion-extension-muneca', 'prension-cilindrica', 'deslizamientos-tendinosos'], specialties: ['mano', 'traumatologica', 'geriatrica'],
    refs: ['gurtner-wound-2008', 'moore-anatomy'], camera: { target: [0.235, 0.86, 0], distance: 0.35, view: 'anterior' },
  },
  {
    id: 'luxacion-hombro', name: 'Luxación anterior del hombro', regions: ['hombro'], tissue: 'capsula',
    summary: 'Pérdida de congruencia de la articulación glenohumeral, con la cabeza humeral desplazada hacia delante.',
    affected: ['capsula_glenohumeral'], related: ['humero', 'escapula', 'subescapular', 'nervio_axilar', 'deltoides'],
    mechanism: ['Fuerza sobre el brazo en abducción y rotación lateral (bloqueo en deportes de contacto, caída).'],
    mechanismAnim: { from: { 'shoulder_l.abd': 30, 'shoulder_l.rot': 0 }, to: { 'shoulder_l.abd': 90, 'shoulder_l.rot': -85 }, label: 'Abducción con rotación lateral forzada' },
    repair: 'La cápsula y el labrum pueden quedar lesionados; en personas jóvenes y activas el riesgo de nuevas luxaciones es mayor.',
    consequences: ['Aprensión en posiciones de riesgo', 'Inestabilidad recurrente', 'Posible lesión del nervio axilar'],
    limited: [{ dof: 'shoulder_l.rot', note: 'La rotación lateral en abducción reproduce la aprensión.' }],
    rehab: [
      { phase: 'Protección', goals: ['Control del dolor', 'Movilidad protegida'] },
      { phase: 'Fuerza y control', goals: ['Manguito rotador y estabilizadores escapulares', 'Propiocepción'] },
      { phase: 'Retorno', goals: ['Ejercicios en posiciones de riesgo de forma progresiva'] },
    ],
    redFlags: ['Hombro deformado sin reducir: atención urgente', 'Pérdida de sensibilidad en la cara lateral del hombro (nervio axilar)', 'Alteraciones vasculares del brazo'],
    exercises: ['rotacion-externa-banda', 'remo-banda', 'flexion-pared'], specialties: ['traumatologica', 'deportiva'],
    refs: ['moore-anatomy'], camera: { target: [0.18, 1.4, 0], distance: 0.5, view: 'anterior' },
  },
  {
    id: 'dolor-lumbar-persistente', name: 'Dolor lumbar persistente', regions: ['columna'], tissue: 'multifactorial',
    summary: 'Dolor lumbar de más de 12 semanas que, en la mayoría de los casos, no se atribuye a una causa específica identificable (dolor lumbar inespecífico).',
    affected: ['vertebras_lumbares', 'discos_intervertebrales'], related: ['erector_espinal', 'multifido', 'transverso_abdominal', 'fascia_toracolumbar', 'nervio_ciatico'],
    mechanism: ['Interacción de factores biológicos, psicológicos y sociales (modelo biopsicosocial).', 'Los hallazgos de imagen (degeneración discal, protrusiones) son frecuentes en personas sin dolor y no explican por sí solos los síntomas.', 'Procesos de sensibilización del sistema nervioso pueden mantener el dolor.'],
    mechanismAnim: { from: { 'lumbar.flex': 0 }, to: { 'lumbar.flex': 40 }, label: 'Flexión del tronco' },
    repair: 'El dolor persistente no equivale a daño tisular continuo. El enfoque se centra en la función, la actividad y el manejo de factores que mantienen el dolor.',
    consequences: ['Limitación de actividades y participación', 'Miedo al movimiento', 'Alteraciones del sueño y del estado de ánimo'],
    limited: [{ dof: 'lumbar.flex', note: 'La flexión puede ser dolorosa o evitada por miedo, no necesariamente por restricción mecánica.' }],
    rehab: [
      { phase: 'Educación y actividad', goals: ['Educación en neurociencia del dolor', 'Mantenerse activo'] },
      { phase: 'Ejercicio', goals: ['Ejercicio terapéutico (ningún tipo ha demostrado ser claramente superior)', 'Exposición gradual a actividades temidas'] },
      { phase: 'Autogestión', goals: ['Plan de actividad a largo plazo', 'Retorno laboral'] },
    ],
    redFlags: ['Pérdida de control de esfínteres, anestesia en "silla de montar" o debilidad progresiva de las piernas (síndrome de cola de caballo): urgencia', 'Fiebre, pérdida de peso inexplicada o antecedente de cáncer', 'Traumatismo importante o sospecha de fractura', 'Dolor nocturno constante que no cambia con la postura'],
    exercises: ['bird-dog', 'gato-camello', 'puente-gluteo', 'caminata-aerobica', 'activacion-transverso'], specialties: ['columna', 'dolor-persistente', 'musculoesqueletica'],
    refs: ['george-lbp-2021', 'nice-ng59', 'raja-iasp-2020', 'moseley-explaining-pain'], camera: { target: [0, 1.08, -0.07], distance: 0.8, view: 'posterior' }, cases: ['caso-lumbar'],
  },
  {
    id: 'lesion-nervio-radial', name: 'Lesión del nervio radial', regions: ['brazo-codo', 'antebrazo-mano'], tissue: 'nervio',
    summary: 'Lesión del nervio radial, frecuentemente asociada a fracturas de la diáfisis humeral o a compresión prolongada.',
    affected: ['nervio_radial'], related: ['humero', 'extensor_dedos', 'extensor_radial_largo_carpo', 'triceps_braquial', 'braquiorradial'],
    mechanism: ['Fractura de la diáfisis del húmero (el nervio discurre por el surco del nervio radial).', 'Compresión prolongada del brazo (p. ej., dormir apoyado sobre el brazo).'],
    mechanismAnim: { from: { 'wrist_l.flex': -30, 'elbow_l.flex': 90, 'forearm_l.pron': 140 }, to: { 'wrist_l.flex': 60, 'elbow_l.flex': 90, 'forearm_l.pron': 140 }, label: 'Mano caída: pérdida de extensión de muñeca' },
    repair: 'Según su gravedad (neuroapraxia, axonotmesis, neurotmesis), la recuperación va de días a muchos meses; la regeneración axonal es lenta y su pronóstico depende de la lesión.',
    consequences: ['"Mano caída": no se puede extender la muñeca ni los dedos', 'Debilidad de prensión por falta de estabilización de la muñeca', 'Alteración sensitiva en el dorso de la mano'],
    limited: [{ dof: 'wrist_l.flex', note: 'Pérdida de la extensión activa de la muñeca.' }],
    rehab: [
      { phase: 'Protección', goals: ['Ortesis que mantiene la muñeca en extensión', 'Mantener la movilidad pasiva'] },
      { phase: 'Reinervación', goals: ['Ejercicios activos asistidos y progresivos a medida que vuelve la función'] },
    ],
    redFlags: ['Empeoramiento progresivo de la debilidad', 'Ausencia de signos de recuperación en el tiempo esperado (requiere estudio)'],
    exercises: ['flexion-extension-muneca', 'deslizamientos-tendinosos'], specialties: ['mano', 'neurologica'],
    refs: ['seddon-1943', 'sunderland-1951'], camera: { target: [0.21, 1.1, -0.02], distance: 0.8, view: 'lateral' },
  },
  {
    id: 'rigidez-postquirurgica-rodilla', name: 'Rigidez tras cirugía de rodilla', regions: ['muslo-rodilla'], tissue: 'capsula',
    summary: 'Limitación del rango de movimiento después de una cirugía de rodilla (p. ej., artroplastia o reconstrucción ligamentosa).',
    affected: ['cartilago_femoral', 'ligamento_rotuliano'], related: ['vasto_medial', 'recto_femoral', 'rotula', 'femur', 'tibia'],
    mechanism: ['Dolor, derrame e inhibición del cuádriceps tras la cirugía.', 'Formación de tejido cicatricial que restringe el movimiento.'],
    mechanismAnim: { from: { 'knee_l.flex': 0 }, to: { 'knee_l.flex': 90 }, label: 'Rango de flexión' },
    repair: 'La cicatrización posquirúrgica sigue las fases de reparación tisular; la movilización temprana guiada busca favorecer la orientación del tejido sin sobrecargarlo.',
    consequences: ['Déficit de extensión (marcha con rodilla flexionada)', 'Déficit de flexión (dificultad para escaleras o sentarse)'],
    limited: [{ dof: 'knee_l.flex', note: 'La extensión completa es un objetivo prioritario temprano.' }],
    rehab: [
      { phase: 'Inicial', goals: ['Control del dolor y el derrame', 'Extensión completa', 'Activación del cuádriceps'] },
      { phase: 'Progresión', goals: ['Flexión progresiva', 'Fuerza y marcha normalizada'] },
    ],
    redFlags: ['Fiebre, enrojecimiento o supuración de la herida', 'Dolor e hinchazón de la pantorrilla', 'Pérdida súbita de movimiento con dolor intenso'],
    exercises: ['deslizamiento-talon', 'cuadriceps-isometrico', 'elevacion-pierna-recta', 'extension-rodilla-sentado'], specialties: ['traumatologica'],
    refs: ['logerstedt-knee-2017', 'gurtner-wound-2008'], camera: { target: [0.09, 0.5, 0.02], distance: 0.6, view: 'lateral' }, cases: ['caso-postquirurgico'],
  },
  {
    id: 'dolor-patelofemoral', name: 'Dolor patelofemoral', regions: ['muslo-rodilla'], tissue: 'multifactorial',
    summary: 'Dolor alrededor o detrás de la rótula que aumenta con actividades que cargan la articulación patelofemoral (cuclillas, escaleras, correr).',
    affected: ['rotula', 'cartilago_femoral'], related: ['vasto_medial', 'vasto_lateral', 'gluteo_medio', 'ligamento_rotuliano', 'cintilla_iliotibial'],
    mechanism: ['Carga que supera la capacidad de los tejidos de la articulación patelofemoral.', 'Factores asociados: cambios bruscos de carga, debilidad de cadera y cuádriceps.'],
    mechanismAnim: { from: { 'knee_l.flex': 0 }, to: { 'knee_l.flex': 90 }, label: 'Flexión de rodilla bajo carga' },
    repair: 'No implica necesariamente daño estructural; el manejo se basa en ajustar la carga y mejorar la capacidad.',
    consequences: ['Dolor al bajar escaleras, en cuclillas y tras estar sentado mucho tiempo'],
    limited: [{ dof: 'knee_l.flex', note: 'Las flexiones profundas con carga suelen ser las más molestas.' }],
    rehab: [
      { phase: 'Ajuste de la carga', goals: ['Educación', 'Modificar temporalmente las actividades agravantes'] },
      { phase: 'Ejercicio', goals: ['Combinación de ejercicios de cadera y rodilla (recomendación de la guía)'] },
    ],
    redFlags: ['Derrame importante', 'Bloqueos', 'Dolor nocturno o sistémico'],
    exercises: ['sentadilla', 'step-up', 'abduccion-cadera-lateral', 'almeja', 'extension-rodilla-sentado'], specialties: ['musculoesqueletica', 'deportiva'],
    refs: ['willy-pfp-2019'], camera: { target: [0.09, 0.52, 0.04], distance: 0.45, view: 'anterior' },
  },
  {
    id: 'epicondilalgia-lateral', name: 'Epicondilalgia lateral', regions: ['brazo-codo', 'antebrazo-mano'], tissue: 'tendon',
    summary: 'Dolor en el epicóndilo lateral relacionado con la carga de los extensores de muñeca (en especial el extensor radial corto del carpo).',
    affected: ['extensor_radial_largo_carpo'], related: ['extensor_dedos', 'humero', 'nervio_radial'],
    mechanism: ['Actividades repetitivas de agarre y extensión de muñeca (herramientas, raqueta, teclado).'],
    mechanismAnim: { from: { 'wrist_l.flex': 20, 'elbow_l.flex': 10 }, to: { 'wrist_l.flex': -50, 'elbow_l.flex': 10 }, label: 'Extensión de muñeca con agarre' },
    repair: 'Tendinopatía con adaptación lenta a la carga; muchas personas mejoran con el tiempo y con ejercicio y ajustes de la actividad.',
    consequences: ['Dolor al agarrar o levantar objetos con el codo extendido', 'Disminución de la fuerza de prensión sin dolor'],
    limited: [{ dof: 'wrist_l.flex', note: 'La extensión de muñeca resistida reproduce el dolor.' }],
    rehab: [{ phase: 'Carga y ergonomía', goals: ['Ajustar la actividad', 'Ejercicio progresivo de extensores de muñeca'] }],
    redFlags: ['Hormigueo o debilidad en la mano', 'Traumatismo con deformidad'],
    exercises: ['flexion-extension-muneca', 'prension-cilindrica'], specialties: ['mano', 'ergonomia', 'musculoesqueletica'],
    refs: ['cook-tendon-continuum', 'moore-anatomy'], camera: { target: [0.23, 1.08, -0.02], distance: 0.45, view: 'lateral' },
  },
  {
    id: 'sindrome-tunel-carpiano', name: 'Síndrome del túnel carpiano', regions: ['antebrazo-mano'], tissue: 'nervio',
    summary: 'Compresión del nervio mediano en el túnel carpiano, bajo el retináculo flexor.',
    affected: ['nervio_mediano', 'retinaculo_flexor'], related: ['flexor_superficial_dedos', 'flexor_profundo_dedos', 'oponente_pulgar', 'huesos_mano'],
    mechanism: ['Aumento de presión dentro del túnel (posturas mantenidas de flexión o extensión de muñeca, embarazo, algunas enfermedades sistémicas).'],
    mechanismAnim: { from: { 'wrist_l.flex': 0 }, to: { 'wrist_l.flex': 70 }, label: 'Flexión mantenida de muñeca' },
    repair: 'Según el grado de compresión, la función nerviosa puede recuperarse al disminuir la presión; la compresión prolongada puede producir pérdida axonal.',
    consequences: ['Hormigueo en los dedos 1.º a 3.º y mitad radial del 4.º, a menudo nocturno', 'Torpeza para la pinza', 'En casos avanzados, atrofia tenar'],
    limited: [{ dof: 'digit1_l.opp', note: 'La oposición del pulgar puede debilitarse.' }],
    rehab: [{ phase: 'Manejo conservador', goals: ['Educación postural', 'Férula nocturna en posición neutra', 'Ejercicios de deslizamiento de tendones y nervio'] }],
    redFlags: ['Debilidad progresiva o atrofia de la eminencia tenar', 'Síntomas en ambas manos con otros signos neurológicos'],
    exercises: ['deslizamientos-tendinosos', 'oposicion-pulgar'], specialties: ['mano', 'ergonomia'],
    refs: ['moore-anatomy'], camera: { target: [0.23, 0.82, 0.01], distance: 0.3, view: 'anterior' },
  },
];

export const INJURY_BY_ID: Record<string, Injury> = Object.fromEntries(INJURIES.map((i) => [i.id, i]));
export { NO_TIMELINE };

/** Fases conceptuales de la reparación tisular (animación conceptual, sin cronología fija). */
export const HEALING_STAGES = [
  { id: 'hemostasia', name: 'Hemostasia', description: 'Formación del coágulo y liberación de señales químicas que atraen células al lugar de la lesión.' },
  { id: 'inflamacion', name: 'Inflamación', description: 'Llegada de neutrófilos y macrófagos que retiran tejido dañado y liberan factores que inician la reparación. Es una fase necesaria, no un error del organismo.' },
  { id: 'proliferacion', name: 'Proliferación', description: 'Los fibroblastos depositan colágeno (inicialmente desorganizado, de tipo III) y se forman nuevos vasos.' },
  { id: 'remodelacion', name: 'Remodelación', description: 'El colágeno se reorganiza y se sustituye progresivamente por tipo I, orientándose según las cargas que recibe el tejido. Puede durar meses.' },
];
