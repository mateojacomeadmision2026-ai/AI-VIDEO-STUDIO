/**
 * Casos clínicos COMPLETAMENTE FICTICIOS con fines educativos.
 * No describen a personas reales ni sus resultados. La "evolución simulada" ilustra
 * un razonamiento plausible y NO predice resultados de tratamientos.
 */

export interface CaseOption {
  id: string;
  text: string;
  /** 2 = decisión más adecuada, 1 = aceptable con matices, 0 = poco adecuada. */
  score: 0 | 1 | 2;
  feedback: string;
}

export interface CaseDecision {
  id: string;
  stage: string;
  prompt: string;
  options: CaseOption[];
}

export interface ClinicalCase {
  id: string;
  title: string;
  persona: string;
  specialty: string;
  level: 'inicial' | 'intermedio' | 'avanzado';
  reason: string;
  history: string[];
  goals: string[];
  findings: string[];
  hypotheses: string[];
  icf: { structures: string[]; activities: string[]; participation: string[]; environmental: string[]; personal: string[] };
  precautions: string[];
  questions: string[];
  decisions: CaseDecision[];
  interventions: string[];
  evolution: string;
  reflection: string;
  structures: string[];
  exercises: string[];
  injury?: string;
  refs: string[];
}

export const CASES: ClinicalCase[] = [
  {
    id: 'caso-tobillo', title: 'Esguince de tobillo en una jugadora de baloncesto', persona: 'Lucía, 22 años (ficticia)', specialty: 'deportiva', level: 'inicial',
    reason: 'Dolor y tumefacción en la cara lateral del tobillo izquierdo tras aterrizar sobre el pie de una rival hace 48 horas.',
    history: ['Esguince previo del mismo tobillo hace dos años, sin rehabilitación.', 'Sin otras enfermedades relevantes.', 'Juega tres veces por semana en una liga universitaria.'],
    goals: ['Caminar sin dolor', 'Volver a entrenar y competir', 'Evitar nuevos esguinces'],
    findings: ['Tumefacción y equimosis lateral.', 'Dolor a la palpación del ligamento talofibular anterior; sin dolor en el borde posterior ni el vértice de los maléolos ni en la base del 5.º metatarsiano.', 'Pudo dar 4 pasos al llegar, con cojera.', 'Flexión dorsal limitada respecto al otro lado.', 'Equilibrio monopodal reducido en el lado afectado.'],
    hypotheses: ['Esguince lateral de tobillo con afectación del LTFA.', 'Antecedente de esguince sin rehabilitación: posible déficit previo de control neuromuscular.'],
    icf: { structures: ['Ligamento talofibular anterior', 'Dolor y tumefacción (funciones)'], activities: ['Marcha con cojera', 'No puede correr ni saltar'], participation: ['No puede jugar en su equipo'], environmental: ['Acceso a entrenador y fisioterapia universitaria'], personal: ['Motivada', 'Teme volver a lesionarse'] },
    precautions: ['Aplicar las reglas de Ottawa para decidir sobre la radiografía.', 'Vigilar signos de lesión de la sindesmosis o fractura.'],
    questions: ['¿Cumple criterios de Ottawa para solicitar radiografía?', '¿Qué déficits podrían explicar la recidiva?', '¿Qué criterios usarías para el retorno al deporte?'],
    decisions: [
      { id: 'd1', stage: 'Valoración inicial', prompt: 'Según los hallazgos, ¿qué es más adecuado respecto a la imagen?', options: [
        { id: 'a', text: 'Solicitar radiografía siempre tras un esguince.', score: 0, feedback: 'Las reglas de Ottawa se desarrollaron precisamente para evitar radiografías innecesarias. Con los hallazgos descritos (sin dolor óseo en las zonas clave y capaz de dar 4 pasos), no se cumplen los criterios.' },
        { id: 'b', text: 'Aplicar las reglas de Ottawa: en este caso no se cumplen criterios de radiografía.', score: 2, feedback: 'Correcto. Las reglas de Ottawa (Stiell et al., 1992) tienen alta sensibilidad para descartar fracturas relevantes y orientan la decisión de solicitar imagen.' },
        { id: 'c', text: 'Pedir resonancia magnética para graduar el ligamento.', score: 0, feedback: 'La resonancia no es necesaria de rutina en el esguince lateral agudo; la valoración clínica guía el manejo inicial.' },
      ] },
      { id: 'd2', stage: 'Manejo inicial', prompt: '¿Qué enfoque inicial es más coherente con la evidencia?', options: [
        { id: 'a', text: 'Inmovilización rígida y reposo absoluto hasta que desaparezca el dolor.', score: 0, feedback: 'La inmovilización prolongada no se recomienda en esguinces leves-moderados; el tratamiento funcional con carga progresiva suele ser preferible (Vuurberg et al., 2018).' },
        { id: 'b', text: 'Tratamiento funcional: protección según síntomas, carga tolerada temprana, control del edema y ejercicio progresivo.', score: 2, feedback: 'Coherente con las guías: el ejercicio y la carga progresiva favorecen la recuperación funcional.' },
        { id: 'c', text: 'Solo reposo deportivo, sin ejercicio, y volver cuando no duela.', score: 1, feedback: 'Respetar los síntomas es razonable, pero omitir el ejercicio deja sin abordar el déficit de equilibrio y fuerza que aumenta el riesgo de recidiva.' },
      ] },
      { id: 'd3', stage: 'Prevención', prompt: 'Considerando su esguince previo, ¿qué componente es prioritario incluir?', options: [
        { id: 'a', text: 'Entrenamiento del equilibrio y control neuromuscular progresivo.', score: 2, feedback: 'El entrenamiento del equilibrio tiene respaldo para reducir el riesgo de recidiva tras un esguince lateral (Martin et al., 2021).' },
        { id: 'b', text: 'Estiramientos pasivos de la pantorrilla únicamente.', score: 0, feedback: 'Pueden ayudar a recuperar la flexión dorsal, pero por sí solos no abordan el control neuromuscular.' },
        { id: 'c', text: 'Uso indefinido de tobillera sin ejercicio.', score: 1, feedback: 'Los soportes externos pueden ser útiles en la vuelta al deporte, pero no sustituyen el entrenamiento.' },
      ] },
    ],
    interventions: ['Educación sobre la lesión y la carga', 'Movilidad de tobillo', 'Fortalecimiento de eversores y tríceps sural', 'Equilibrio progresivo', 'Tareas específicas del baloncesto'],
    evolution: 'Evolución simulada: con un programa funcional progresivo, en este caso ficticio la marcha se normaliza primero, después se reintroducen carrera y saltos según criterios de dolor, equilibrio y fuerza. El tiempo real varía mucho entre personas.',
    reflection: 'El antecedente de esguince sin rehabilitar es un factor de riesgo de recidiva: completar la fase de control neuromuscular es tan importante como resolver el dolor.',
    structures: ['ataa', 'calcaneofibular', 'fibular_largo'], exercises: ['movilidad-tobillo', 'elevacion-talones', 'equilibrio-monopodal'], injury: 'esguince-tobillo',
    refs: ['stiell-ottawa', 'vuurberg-ankle', 'martin-ankle-2021', 'delahunt-roast'],
  },
  {
    id: 'caso-lca', title: 'Rotura del LCA en un futbolista aficionado', persona: 'Mateo, 27 años (ficticio)', specialty: 'deportiva', level: 'avanzado',
    reason: 'Sensación de "crujido" y fallo de la rodilla derecha al frenar y girar durante un partido hace 10 días; derrame al día siguiente.',
    history: ['Sin lesiones previas de rodilla.', 'Trabaja en oficina; juega al fútbol los fines de semana.'],
    goals: ['Volver a jugar al fútbol', 'Rodilla estable en actividades diarias'],
    findings: ['Derrame moderado.', 'Déficit de extensión de 5° y flexión limitada.', 'Inhibición del cuádriceps (dificultad para la elevación de pierna recta).', 'Pruebas de laxitud anterior sugestivas según la valoración del equipo médico (diagnóstico confirmado por imagen).'],
    hypotheses: ['Rotura del LCA; posible lesión meniscal asociada a valorar.'],
    icf: { structures: ['LCA', 'Derrame articular', 'Debilidad del cuádriceps'], activities: ['Marcha con rodilla flexionada', 'No puede correr'], participation: ['Fútbol suspendido'], environmental: ['Puede acceder a cirugía o rehabilitación'], personal: ['Quiere volver rápido'] },
    precautions: ['Descartar bloqueo mecánico por lesión meniscal.', 'Gestionar expectativas sobre plazos y opciones.'],
    questions: ['¿Qué objetivos tiene la fase inicial?', '¿Cirugía o rehabilitación sola? ¿Quién decide y cómo?', '¿Qué criterios orientan el retorno al deporte?'],
    decisions: [
      { id: 'd1', stage: 'Fase inicial', prompt: '¿Qué prioridad tiene la fase inicial?', options: [
        { id: 'a', text: 'Recuperar la extensión completa, controlar el derrame y activar el cuádriceps.', score: 2, feedback: 'Estos objetivos tempranos se asocian a mejores resultados y preparan la rodilla para cualquier opción posterior (Logerstedt et al., 2017).' },
        { id: 'b', text: 'Empezar a correr cuanto antes para no perder forma física.', score: 0, feedback: 'Correr con derrame, déficit de extensión e inhibición del cuádriceps no es adecuado en esta fase.' },
        { id: 'c', text: 'Reposo total hasta la decisión quirúrgica.', score: 0, feedback: 'La inactividad empeora la debilidad del cuádriceps; la rehabilitación previa es útil.' },
      ] },
      { id: 'd2', stage: 'Toma de decisiones', prompt: '¿Cómo se decide entre reconstrucción quirúrgica o rehabilitación sin cirugía?', options: [
        { id: 'a', text: 'Siempre se opera a personas menores de 30 años.', score: 0, feedback: 'No existe una regla universal: algunas personas consiguen buena función sin cirugía.' },
        { id: 'b', text: 'Decisión compartida que considera inestabilidad, lesiones asociadas, actividad deseada y preferencias.', score: 2, feedback: 'Coherente con la evidencia revisada por Filbay y Grindem (2019).' },
        { id: 'c', text: 'Lo decide el fisioterapeuta según la fuerza del cuádriceps.', score: 0, feedback: 'La fuerza es relevante, pero la decisión involucra al equipo médico y a la persona.' },
      ] },
      { id: 'd3', stage: 'Retorno al deporte', prompt: '¿Qué criterio es más apropiado para decidir el retorno al fútbol?', options: [
        { id: 'a', text: 'Haber pasado nueve meses.', score: 1, feedback: 'El tiempo influye (Grindem et al., 2016 asoció un retorno más tardío con menos nuevas lesiones), pero por sí solo no basta.' },
        { id: 'b', text: 'Combinar tiempo, fuerza simétrica del cuádriceps, pruebas de salto, tareas específicas y preparación psicológica.', score: 2, feedback: 'El consenso de Berna (Ardern et al., 2016) plantea el retorno como un continuo con criterios múltiples.' },
        { id: 'c', text: 'Que no duela al correr.', score: 0, feedback: 'La ausencia de dolor no garantiza la capacidad para cambios de dirección y aterrizajes.' },
      ] },
    ],
    interventions: ['Control del derrame', 'Extensión y activación del cuádriceps', 'Fortalecimiento progresivo', 'Control neuromuscular', 'Carrera, saltos y cambios de dirección', 'Programa preventivo'],
    evolution: 'Evolución simulada: en este caso ficticio, tras recuperar extensión y fuerza básica se toma una decisión compartida. La progresión hacia el deporte depende de alcanzar criterios, no del calendario.',
    reflection: 'La rehabilitación del LCA es larga; las primeras semanas condicionan las siguientes. El retorno al deporte debe apoyarse en criterios objetivos y en la confianza de la persona.',
    structures: ['lca', 'menisco_medial', 'vasto_medial'], exercises: ['cuadriceps-isometrico', 'deslizamiento-talon', 'sentadilla', 'step-up', 'equilibrio-monopodal'], injury: 'lesion-lca',
    refs: ['logerstedt-knee-2017', 'filbay-acl', 'ardern-rts', 'grindem-delaware-oslo'],
  },
  {
    id: 'caso-postquirurgico', title: 'Recuperación tras artroplastia de rodilla', persona: 'Rosa, 68 años (ficticia)', specialty: 'traumatologica', level: 'intermedio',
    reason: 'Dos semanas después de una artroplastia total de rodilla izquierda; dificultad para extender la rodilla y subir escaleras.',
    history: ['Artrosis de rodilla de larga evolución.', 'Hipertensión arterial controlada.', 'Vive en un segundo piso sin ascensor.'],
    goals: ['Subir las escaleras de su casa', 'Caminar sin bastón', 'Volver a cuidar de su nieto'],
    findings: ['Herida en buen estado.', 'Extensión: le faltan 10° para la extensión completa.', 'Flexión de 85°.', 'Cuádriceps débil, con dificultad para la elevación de pierna recta.', 'Marcha con bastón y rodilla flexionada.'],
    hypotheses: ['Déficit de extensión y flexión por dolor, edema e inhibición del cuádriceps.'],
    icf: { structures: ['Prótesis de rodilla', 'Edema, dolor y debilidad'], activities: ['Escaleras', 'Marcha'], participation: ['Cuidado de su nieto'], environmental: ['Escaleras en casa', 'Apoyo familiar'], personal: ['Miedo a "forzar la prótesis"'] },
    precautions: ['Signos de infección de la herida y de trombosis venosa profunda.', 'Respuesta de la presión arterial al ejercicio.'],
    questions: ['¿Por qué la extensión es prioritaria?', '¿Cómo abordar su miedo a forzar la prótesis?'],
    decisions: [
      { id: 'd1', stage: 'Prioridad', prompt: '¿Cuál es la prioridad inmediata?', options: [
        { id: 'a', text: 'Recuperar la extensión completa y activar el cuádriceps.', score: 2, feedback: 'La extensión completa es necesaria para una marcha eficiente; su déficit aumenta la demanda del cuádriceps.' },
        { id: 'b', text: 'Ganar flexión a toda costa con movilizaciones dolorosas.', score: 0, feedback: 'La flexión es importante, pero el dolor intenso aumenta la inhibición y el miedo.' },
        { id: 'c', text: 'Esperar a que el edema desaparezca por completo.', score: 0, feedback: 'La movilización temprana guiada es parte del proceso.' },
      ] },
      { id: 'd2', stage: 'Educación', prompt: 'Rosa teme dañar la prótesis al hacer ejercicio. ¿Qué respuesta es más adecuada?', options: [
        { id: 'a', text: 'Explicar qué molestias son esperables, cómo dosificar y que el ejercicio progresivo forma parte de la recuperación.', score: 2, feedback: 'La educación reduce el miedo y favorece la adherencia.' },
        { id: 'b', text: 'Decirle que no se preocupe y que haga todo lo que pueda.', score: 0, feedback: 'Sin pautas concretas la educación pierde utilidad y puede generar sobrecarga.' },
        { id: 'c', text: 'Evitar los ejercicios que le dan miedo.', score: 1, feedback: 'Adaptar es razonable al inicio, pero conviene una exposición gradual.' },
      ] },
    ],
    interventions: ['Extensión y activación del cuádriceps', 'Flexión progresiva', 'Marcha y escaleras', 'Educación'],
    evolution: 'Evolución simulada: en este caso ficticio se practican escaleras con barandilla de forma progresiva. Los plazos reales dependen de cada persona.',
    reflection: 'Los objetivos de participación (cuidar de su nieto) orientan la elección de tareas funcionales.',
    structures: ['cartilago_femoral', 'vasto_medial', 'recto_femoral'], exercises: ['cuadriceps-isometrico', 'deslizamiento-talon', 'elevacion-pierna-recta', 'step-up', 'sentarse-levantarse'], injury: 'rigidez-postquirurgica-rodilla',
    refs: ['logerstedt-knee-2017', 'bannuru-oarsi-2019'],
  },
  {
    id: 'caso-equilibrio', title: 'Adulto mayor con caídas recientes', persona: 'Ernesto, 79 años (ficticio)', specialty: 'geriatrica', level: 'intermedio',
    reason: 'Dos caídas en los últimos 6 meses; miedo a salir solo a la calle.',
    history: ['Diabetes tipo 2.', 'Toma cinco medicamentos diarios.', 'Vive solo; su hija lo visita los fines de semana.'],
    goals: ['Salir a comprar el pan sin miedo', 'No volver a caerse'],
    findings: ['Timed Up and Go más lento de lo habitual para su edad según las referencias publicadas.', 'Dificultad para mantenerse en apoyo monopodal.', 'Levantarse de la silla requiere el uso de las manos.', 'Sensibilidad reducida en los pies.'],
    hypotheses: ['Riesgo de caídas multifactorial: debilidad de miembros inferiores, alteración del equilibrio, posible neuropatía, polimedicación.'],
    icf: { structures: ['Fuerza y equilibrio reducidos', 'Sensibilidad plantar'], activities: ['Marcha exterior', 'Transferencias'], participation: ['Compras y vida social'], environmental: ['Vive solo', 'Alfombras en casa'], personal: ['Miedo a caer'] },
    precautions: ['Hipotensión ortostática', 'Hipoglucemia durante el ejercicio', 'Cuidado de los pies'],
    questions: ['¿Qué factores de riesgo son modificables?', '¿Qué tipo de ejercicio reduce las caídas?'],
    decisions: [
      { id: 'd1', stage: 'Intervención', prompt: '¿Qué tipo de programa de ejercicio tiene mejor respaldo para reducir caídas?', options: [
        { id: 'a', text: 'Ejercicio de equilibrio y funcional progresivo, con o sin fuerza.', score: 2, feedback: 'La revisión Cochrane de Sherrington et al. (2019) muestra que estos programas reducen la tasa de caídas.' },
        { id: 'b', text: 'Solo caminar.', score: 1, feedback: 'Caminar es saludable, pero por sí solo no ha mostrado el mismo efecto que el entrenamiento del equilibrio.' },
        { id: 'c', text: 'Evitar salir de casa para no caerse.', score: 0, feedback: 'La restricción de actividad aumenta el desacondicionamiento y el aislamiento.' },
      ] },
      { id: 'd2', stage: 'Abordaje multifactorial', prompt: '¿Qué más convendría considerar?', options: [
        { id: 'a', text: 'Revisión de la medicación por el médico, evaluación del hogar y del calzado, y de la visión.', score: 2, feedback: 'Las guías mundiales (Montero-Odasso et al., 2022) recomiendan un abordaje multifactorial en personas de alto riesgo.' },
        { id: 'b', text: 'Nada más: el ejercicio es suficiente.', score: 0, feedback: 'En personas de alto riesgo se recomienda una valoración multifactorial.' },
      ] },
    ],
    interventions: ['Equilibrio progresivo', 'Fuerza de miembros inferiores', 'Práctica de levantarse del suelo', 'Revisión del entorno', 'Educación'],
    evolution: 'Evolución simulada: en este caso ficticio, con un programa supervisado y práctica en casa, Ernesto gana confianza para pasear acompañado.',
    reflection: 'Las caídas tienen múltiples causas; el ejercicio es una pieza central, no la única.',
    structures: ['gluteo_medio', 'soleo', 'tibial_anterior'], exercises: ['sentarse-levantarse', 'equilibrio-monopodal', 'marcha-tandem', 'step-up'],
    refs: ['sherrington-falls-2019', 'montero-falls-2022', 'podsiadlo-tug'],
  },
  {
    id: 'caso-ictus', title: 'Limitación funcional tras un ictus', persona: 'Carmen, 61 años (ficticia)', specialty: 'neurologica', level: 'avanzado',
    reason: 'Hemiparesia derecha tras un ictus isquémico hace 6 semanas; dificultad para caminar y usar la mano derecha.',
    history: ['Hipertensión arterial.', 'Diestra; trabajaba como administrativa.'],
    goals: ['Caminar dentro de casa sin ayuda', 'Usar la mano derecha para comer'],
    findings: ['Debilidad del miembro superior e inferior derechos.', 'Marcha con andador, con flexión de rodilla reducida en oscilación y pie que roza el suelo.', 'Control del tronco aceptable en sedestación.'],
    hypotheses: ['Debilidad y alteración del control motor del hemicuerpo derecho que limitan la marcha y el uso de la mano.'],
    icf: { structures: ['Lesión del sistema nervioso central', 'Debilidad', 'Alteración del control motor'], activities: ['Marcha', 'Alimentación con la mano derecha'], participation: ['Trabajo', 'Ocio'], environmental: ['Andador', 'Familia implicada'], personal: ['Muy motivada'] },
    precautions: ['Control de la presión arterial', 'Riesgo de caídas', 'Hombro doloroso del lado afectado'],
    questions: ['¿Qué principios del aprendizaje motor aplicarías?', '¿Cómo dosificar la práctica?'],
    decisions: [
      { id: 'd1', stage: 'Principios', prompt: '¿Qué enfoque tiene mejor respaldo para mejorar la marcha y la función tras un ictus?', options: [
        { id: 'a', text: 'Práctica intensiva, repetitiva y orientada a tareas significativas.', score: 2, feedback: 'Recomendado por la guía AHA/ASA (Winstein et al., 2016).' },
        { id: 'b', text: 'Movilizaciones pasivas exclusivamente.', score: 0, feedback: 'Pueden mantener rango, pero no entrenan el control motor activo.' },
        { id: 'c', text: 'Esperar la recuperación espontánea antes de practicar.', score: 0, feedback: 'La práctica temprana y adecuada favorece la neuroplasticidad.' },
      ] },
      { id: 'd2', stage: 'Miembro superior', prompt: 'Para la mano derecha, ¿qué estrategia es más adecuada?', options: [
        { id: 'a', text: 'Práctica de tareas reales (agarrar una cuchara, alcanzar objetos) con dificultad graduada.', score: 2, feedback: 'La práctica orientada a tareas con suficiente repetición es la base.' },
        { id: 'b', text: 'Usar solo la mano izquierda para no frustrarse.', score: 0, feedback: 'El no uso de la extremidad afectada puede consolidarse ("no uso aprendido").' },
      ] },
    ],
    interventions: ['Entrenamiento de la marcha', 'Práctica de tareas del miembro superior', 'Fortalecimiento', 'Equilibrio'],
    evolution: 'Evolución simulada: en este caso ficticio la práctica diaria de tareas se acompaña de ejercicios domiciliarios. La recuperación tras un ictus es muy variable.',
    reflection: 'La cantidad y la calidad de la práctica, junto con objetivos significativos, son el motor de la rehabilitación neurológica.',
    structures: ['tibial_anterior', 'recto_femoral', 'medula_espinal'], exercises: ['sentarse-levantarse', 'flexion-hombro', 'flexion-dorsal-tobillo-banda', 'prension-cilindrica'],
    refs: ['winstein-stroke-2016', 'schmidt-motor'],
  },
  {
    id: 'caso-lumbar', title: 'Dolor lumbar persistente en un trabajador', persona: 'Andrés, 45 años (ficticio)', specialty: 'columna', level: 'intermedio',
    reason: 'Dolor lumbar de 8 meses de evolución que limita su trabajo como repartidor; teme que "la columna esté desgastada".',
    history: ['Una resonancia mostró "protrusiones discales".', 'Ha reducido mucho su actividad física.', 'Duerme mal.'],
    goals: ['Volver a trabajar a jornada completa', 'Jugar con sus hijos'],
    findings: ['Sin señales de alarma.', 'Movilidad lumbar limitada por dolor y miedo.', 'Fuerza conservada.', 'Creencias de daño estructural y evitación del movimiento.'],
    hypotheses: ['Dolor lumbar persistente inespecífico con factores psicosociales relevantes (miedo, sueño, inactividad).'],
    icf: { structures: ['Dolor', 'Sueño'], activities: ['Cargar paquetes', 'Conducir'], participation: ['Trabajo', 'Juego con sus hijos'], environmental: ['Trabajo físico'], personal: ['Creencias sobre "desgaste"'] },
    precautions: ['Reevaluar señales de alarma periódicamente.', 'Valorar el malestar psicológico.'],
    questions: ['¿Qué significan las protrusiones en la imagen?', '¿Cómo abordar el miedo al movimiento?'],
    decisions: [
      { id: 'd1', stage: 'Educación', prompt: 'Andrés pregunta si sus protrusiones explican su dolor. ¿Qué respuesta es más adecuada?', options: [
        { id: 'a', text: 'Explicar que estos hallazgos son frecuentes en personas sin dolor y que el dolor depende de muchos factores.', score: 2, feedback: 'Coherente con la neurociencia del dolor y las guías: reducir la amenaza percibida facilita la actividad.' },
        { id: 'b', text: 'Confirmar que su columna está dañada y debe protegerla.', score: 0, feedback: 'Este mensaje puede aumentar el miedo y la discapacidad.' },
        { id: 'c', text: 'Recomendar otra resonancia para ver si empeora.', score: 0, feedback: 'Sin señales de alarma, la imagen repetida no está indicada (NICE NG59).' },
      ] },
      { id: 'd2', stage: 'Ejercicio', prompt: '¿Qué tipo de ejercicio elegirías?', options: [
        { id: 'a', text: 'Un único "ejercicio correcto" para la espalda.', score: 0, feedback: 'Ningún tipo de ejercicio ha demostrado ser claramente superior.' },
        { id: 'b', text: 'Ejercicio que le guste y pueda mantener, con exposición gradual a las tareas de su trabajo.', score: 2, feedback: 'La adherencia y la exposición gradual son claves (George et al., 2021).' },
      ] },
    ],
    interventions: ['Educación en neurociencia del dolor', 'Ejercicio progresivo', 'Exposición gradual a cargas', 'Plan de retorno laboral'],
    evolution: 'Evolución simulada: en este caso ficticio el foco pasa del dolor a la función, con aumento progresivo de la actividad.',
    reflection: 'La imagen no es el problema principal; las creencias y la inactividad pueden mantener la discapacidad.',
    structures: ['vertebras_lumbares', 'discos_intervertebrales', 'erector_espinal', 'multifido'], exercises: ['bird-dog', 'gato-camello', 'puente-gluteo', 'caminata-aerobica'], injury: 'dolor-lumbar-persistente',
    refs: ['george-lbp-2021', 'nice-ng59', 'moseley-explaining-pain', 'raja-iasp-2020'],
  },
  {
    id: 'caso-hombro', title: 'Dolor de hombro al elevar el brazo', persona: 'Sofía, 52 años (ficticia)', specialty: 'musculoesqueletica', level: 'inicial',
    reason: 'Dolor en la cara lateral del hombro derecho al colgar ropa y peinarse desde hace 3 meses.',
    history: ['Trabaja como profesora.', 'Sin traumatismo previo.'],
    goals: ['Peinarse y colgar ropa sin dolor', 'Dormir sobre el lado derecho'],
    findings: ['Dolor en el arco medio de abducción.', 'Rotación lateral resistida dolorosa pero con fuerza conservada.', 'Rango pasivo completo.'],
    hypotheses: ['Dolor de hombro relacionado con el manguito rotador (diagnóstico con incertidumbre).'],
    icf: { structures: ['Dolor'], activities: ['Elevar el brazo', 'Dormir'], participation: ['Escribir en la pizarra'], environmental: ['Trabajo con brazos elevados'], personal: ['Preocupada por una posible rotura'] },
    precautions: ['Dolor nocturno intenso sin alivio, fiebre o pérdida de peso: derivar.'],
    questions: ['¿Qué aporta la prueba de imagen?', '¿Cómo graduar el ejercicio?'],
    decisions: [
      { id: 'd1', stage: 'Intervención', prompt: '¿Qué estrategia inicial es más adecuada?', options: [
        { id: 'a', text: 'Ejercicio progresivo del manguito y la musculatura escapular, con educación sobre la carga.', score: 2, feedback: 'El ejercicio es la base del manejo (Lewis, 2016).' },
        { id: 'b', text: 'Inmovilizar el hombro hasta que no duela.', score: 0, feedback: 'La inmovilización favorece la rigidez.' },
        { id: 'c', text: 'Derivar directamente a cirugía.', score: 0, feedback: 'No hay datos que lo justifiquen en este momento.' },
      ] },
    ],
    interventions: ['Educación', 'Rotación externa con banda', 'Elevación progresiva', 'Remo'],
    evolution: 'Evolución simulada: en este caso ficticio la carga se ajusta según la respuesta del dolor.',
    reflection: 'En el hombro, el diagnóstico por imagen suele aportar poco al plan inicial de ejercicio.',
    structures: ['supraespinoso', 'infraespinoso', 'deltoides'], exercises: ['rotacion-externa-banda', 'flexion-hombro', 'remo-banda'], injury: 'rotura-manguito',
    refs: ['lewis-rcrsp'],
  },
  {
    id: 'caso-respiratorio', title: 'Disnea de esfuerzo por EPOC', persona: 'Julio, 70 años (ficticio)', specialty: 'respiratoria', level: 'intermedio',
    reason: 'Ahogo al caminar una cuadra y al subir escaleras; ha dejado de visitar a sus amigos.',
    history: ['Exfumador.', 'Diagnóstico de EPOC en seguimiento por neumología.'],
    goals: ['Caminar hasta el parque (500 m)', 'Subir a casa de su hija'],
    findings: ['Disnea con el esfuerzo.', 'Patrón respiratorio con uso de músculos accesorios.', 'Distancia en la prueba de 6 minutos reducida.'],
    hypotheses: ['Limitación de la tolerancia al esfuerzo por EPOC y desacondicionamiento.'],
    icf: { structures: ['Función respiratoria', 'Fuerza periférica'], activities: ['Marcha', 'Escaleras'], participation: ['Vida social'], environmental: ['Programa de rehabilitación pulmonar disponible'], personal: ['Miedo a ahogarse'] },
    precautions: ['Vigilar la saturación de oxígeno y la disnea durante el ejercicio.', 'Signos de exacerbación.'],
    questions: ['¿Qué beneficios tiene la rehabilitación pulmonar?', '¿Cómo dosificar el ejercicio?'],
    decisions: [
      { id: 'd1', stage: 'Intervención', prompt: '¿Cuál es el componente central de la rehabilitación pulmonar?', options: [
        { id: 'a', text: 'Entrenamiento físico (aeróbico y de fuerza) junto con educación.', score: 2, feedback: 'Así lo define la declaración ATS/ERS (Spruit et al., 2013).' },
        { id: 'b', text: 'Solo ejercicios respiratorios en reposo.', score: 1, feedback: 'Útiles para controlar la disnea, pero el entrenamiento físico es el componente central.' },
        { id: 'c', text: 'Evitar el esfuerzo para no ahogarse.', score: 0, feedback: 'Evitar el esfuerzo perpetúa el ciclo de desacondicionamiento y disnea.' },
      ] },
    ],
    interventions: ['Entrenamiento aeróbico y de fuerza', 'Respiración con labios fruncidos', 'Educación', 'Control de la disnea'],
    evolution: 'Evolución simulada: en este caso ficticio la intensidad se ajusta con la escala de esfuerzo percibido y la disnea.',
    reflection: 'Controlar la disnea con estrategias respiratorias facilita el entrenamiento físico.',
    structures: ['diafragma', 'costillas', 'esternocleidomastoideo'], exercises: ['respiracion-diafragmatica', 'labios-fruncidos', 'caminata-aerobica', 'sentarse-levantarse'],
    refs: ['spruit-pr-2013', 'ats-6mwt', 'holland-field-tests', 'borg-1982'],
  },
];

export const CASE_BY_ID: Record<string, ClinicalCase> = Object.fromEntries(CASES.map((c) => [c.id, c]));

export function maxCaseScore(c: ClinicalCase) {
  return c.decisions.length * 2;
}
