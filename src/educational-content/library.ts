export interface Lesson {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  sections: { heading: string; body: string }[];
  keyPoints: string[];
  references: string[];
  related?: { label: string; to: string };
  level: 'introductorio' | 'básico';
}

export const LESSONS: Lesson[] = [
  {
    id: 'terminologia',
    title: 'Terminología anatómica',
    summary: 'El lenguaje común que permite describir la posición y relación de las estructuras sin ambigüedad.',
    minutes: 6,
    level: 'introductorio',
    sections: [
      { heading: 'Por qué una terminología estandarizada', body: 'La anatomía utiliza una terminología internacional (Terminologia Anatomica, publicada por FIPAT) para que una misma estructura tenga el mismo nombre en todo el mundo. En español se emplean equivalentes de los términos latinos oficiales.' },
      { heading: 'Posición anatómica', body: 'Todas las descripciones se refieren a una persona de pie, con la cabeza, la mirada y los pies dirigidos hacia delante, los miembros superiores a los lados del cuerpo y las palmas hacia delante. Aunque el paciente esté acostado, las descripciones siguen refiriéndose a esta posición.' },
      { heading: 'Términos de relación', body: 'Superior/inferior (craneal/caudal), anterior/posterior (ventral/dorsal), medial/lateral (respecto a la línea media), proximal/distal (en miembros, respecto a su raíz) y superficial/profundo (respecto a la superficie corporal). "Derecha" e "izquierda" se refieren siempre al paciente.' },
    ],
    keyPoints: ['Las descripciones se refieren a la posición anatómica.', 'Derecha e izquierda son las del paciente.', 'Superficial/profundo describen la distancia a la superficie.'],
    references: ['ta2', 'openstaxAP', 'moore'],
    related: { label: 'Explorar el atlas', to: '/atlas' },
  },
  {
    id: 'planos',
    title: 'Planos anatómicos y regiones abdominales',
    summary: 'Planos de referencia y la división del abdomen en cuadrantes y regiones.',
    minutes: 6,
    level: 'introductorio',
    sections: [
      { heading: 'Planos', body: 'El plano sagital medio divide el cuerpo en mitades derecha e izquierda; los planos sagitales paralelos a él se llaman parasagitales. El plano coronal (frontal) separa parte anterior y posterior. El plano transversal (axial) separa partes superior e inferior; es el de muchas imágenes de tomografía.' },
      { heading: 'Cuatro cuadrantes', body: 'Un plano vertical por la línea media y uno horizontal por el ombligo dividen el abdomen en cuadrantes superior derecho, superior izquierdo, inferior derecho e inferior izquierdo. Es una forma sencilla de comunicar localizaciones.' },
      { heading: 'Nueve regiones', body: 'Con dos planos verticales (medioclaviculares) y dos horizontales (subcostal y transtubercular o interespinoso, según la descripción), el abdomen se divide en nueve regiones: hipocondrios, epigastrio, flancos (lumbares), región umbilical, fosas ilíacas (inguinales) e hipogastrio.' },
    ],
    keyPoints: ['Sagital: derecha/izquierda. Coronal: anterior/posterior. Transversal: superior/inferior.', 'Cuadrantes: división simple por el ombligo.', 'Nueve regiones: descripción más fina.'],
    references: ['openstaxAP', 'grayStudents'],
    related: { label: 'Cambiar vistas en el atlas', to: '/atlas' },
  },
  {
    id: 'abdomen',
    title: 'Anatomía abdominal introductoria',
    summary: 'De la piel a las vísceras: capas de la pared y órganos principales.',
    minutes: 9,
    level: 'introductorio',
    sections: [
      { heading: 'Capas de la pared anterolateral', body: 'De superficial a profundo: piel, tejido subcutáneo (con su capa grasa y su capa membranosa en la porción infraumbilical), músculos y aponeurosis (recto del abdomen en la vaina de los rectos; oblicuo externo, oblicuo interno y transverso lateralmente), fascia transversal, grasa extraperitoneal y peritoneo parietal.' },
      { heading: 'Peritoneo', body: 'Membrana serosa con una hoja parietal y otra visceral. Los órganos intraperitoneales están casi completamente recubiertos y suelen tener un meso; los retroperitoneales se sitúan por detrás del peritoneo parietal posterior.' },
      { heading: 'Vísceras principales', body: 'Hígado y vesícula en el cuadrante superior derecho; estómago en epigastrio e hipocondrio izquierdo; intestino delgado en la región central; intestino grueso en forma de marco. Aorta y vena cava inferior se sitúan en el retroperitoneo, a izquierda y derecha de la línea media respectivamente.' },
      { heading: 'Irrigación del tubo digestivo', body: 'Tres ramas impares de la aorta abdominal: tronco celíaco (estómago, hígado, vesícula, parte del duodeno, bazo), arteria mesentérica superior (intestino delgado y colon proximal) y arteria mesentérica inferior (colon distal y recto superior).' },
    ],
    keyPoints: ['Conocer el orden de las capas es la base de cualquier abordaje.', 'Intra vs. retroperitoneal.', 'Tronco celíaco, mesentérica superior e inferior.'],
    references: ['grayStudents', 'moore', 'openstaxAP'],
    related: { label: 'Recorrido guiado del atlas', to: '/atlas?tour=1' },
  },
  {
    id: 'intro-cirugia',
    title: 'Introducción a la cirugía',
    summary: 'Qué es la cirugía, cómo se organiza el trabajo y cómo se aprende.',
    minutes: 6,
    level: 'introductorio',
    sections: [
      { heading: 'Concepto', body: 'La cirugía es la rama de la medicina que trata enfermedades mediante procedimientos manuales e instrumentales. Su práctica exige conocimientos anatómicos y fisiológicos, criterio clínico, habilidades técnicas y trabajo en equipo.' },
      { heading: 'Fases perioperatorias', body: 'Se suele hablar de fase preoperatoria (valoración y preparación), intraoperatoria (el procedimiento) y posoperatoria (recuperación y seguimiento). Cada una implica a distintos profesionales.' },
      { heading: 'Cómo se aprenden las habilidades', body: 'La formación quirúrgica combina estudio teórico, práctica en simuladores, entrenamiento supervisado y evaluación estructurada. Herramientas como esta aplicación pueden apoyar la familiarización con conceptos, pero no sustituyen la práctica supervisada ni acreditan competencias.' },
    ],
    keyPoints: ['La técnica es solo una parte de la cirugía.', 'Fases pre, intra y posoperatoria.', 'La competencia se adquiere con práctica supervisada y evaluación.'],
    references: ['sabiston', 'reznick2006'],
  },
  {
    id: 'quirofano',
    title: 'Organización del quirófano',
    summary: 'Espacios, equipamiento y funciones del equipo quirúrgico.',
    minutes: 7,
    level: 'introductorio',
    sections: [
      { heading: 'Equipo', body: 'Funciones habituales: cirujano/a responsable y ayudantes; anestesiólogo/a; instrumentista (vestido de forma estéril, gestiona el instrumental); circulante (fuera del campo estéril, provee material, coordina recuentos y registros). La denominación exacta varía entre países y centros.' },
      { heading: 'Equipamiento', body: 'Mesa de operaciones articulada, lámparas quirúrgicas de luz fría orientable, máquina de anestesia y monitor de constantes, mesa de Mayo e instrumental en mesa auxiliar, unidad de electrocirugía, aspiración y contenedores de residuos, incluidos los de objetos cortopunzantes.' },
      { heading: 'Zonas y circulación', body: 'Los bloques quirúrgicos distinguen áreas con distintos requisitos de vestimenta y acceso. Dentro del quirófano, el campo estéril se delimita con paños y solo lo tocan las personas vestidas de forma estéril.' },
    ],
    keyPoints: ['Instrumentista: estéril. Circulante: no estéril.', 'La mesa de Mayo acerca el instrumental de uso inmediato.', 'El campo estéril se respeta en todo momento.'],
    references: ['whoSafeSurgery', 'sabiston'],
    related: { label: 'Explorar el quirófano virtual', to: '/quirofano' },
  },
  {
    id: 'asepsia',
    title: 'Asepsia y seguridad',
    summary: 'Principios para prevenir infecciones del sitio quirúrgico.',
    minutes: 7,
    level: 'introductorio',
    sections: [
      { heading: 'Asepsia y antisepsia', body: 'Asepsia es el conjunto de medidas para impedir la llegada de microorganismos a un lugar. Antisepsia es el uso de sustancias (antisépticos) para reducir microorganismos en tejidos vivos, como la piel. Esterilización es la eliminación de toda forma de vida microbiana de objetos.' },
      { heading: 'Higiene de manos', body: 'La OMS describe cinco momentos para la higiene de manos en la atención sanitaria. En el quirófano, el equipo estéril realiza además una antisepsia quirúrgica de manos según el protocolo del centro.' },
      { heading: 'Principios del campo estéril', body: 'Lo estéril solo toca lo estéril; ante la duda, un objeto se considera contaminado; las contaminaciones se comunican y corrigen de inmediato. La OMS publica directrices globales para prevenir la infección del sitio quirúrgico.' },
    ],
    keyPoints: ['Asepsia ≠ antisepsia ≠ esterilización.', 'Cinco momentos de la higiene de manos.', 'Ante la duda, contaminado.'],
    references: ['whoHandHygiene', 'whoSSI'],
    related: { label: 'Desafío: rotura de la esterilidad', to: '/desafios' },
  },
  {
    id: 'instrumental',
    title: 'Clasificación del instrumental',
    summary: 'Agrupar el instrumental por su función facilita reconocerlo.',
    minutes: 6,
    level: 'introductorio',
    sections: [
      { heading: 'Por función', body: 'Corte y disección (bisturí, tijeras), prensión (pinzas de disección con y sin dientes), hemostasia u oclusión (pinzas Kelly, mosquito), separación (separadores manuales como Farabeuf o autoestáticos) y síntesis (portaagujas, agujas, material de sutura).' },
      { heading: 'Rasgos para identificarlos', body: 'Observa la punta (filo, dientes, estrías), la presencia de cremallera, la longitud de las mandíbulas en relación al mango y la curvatura. Muchos nombres son epónimos que designan patrones de diseño, no marcas.' },
      { heading: 'Cuidado y recuento', body: 'El instrumental se cuenta según el protocolo del centro y se maneja para evitar daños: por ejemplo, las tijeras de tejido delicado no se usan para cortar hilos.' },
    ],
    keyPoints: ['Cinco grandes grupos funcionales.', 'Punta, cremallera y proporciones identifican el instrumento.'],
    references: ['sabiston', 'acsAse'],
    related: { label: 'Colección 3D de instrumental', to: '/instrumental' },
  },
  {
    id: 'suturas',
    title: 'Materiales de sutura',
    summary: 'Clasificación de hilos y agujas.',
    minutes: 7,
    level: 'básico',
    sections: [
      { heading: 'Absorbibles y no absorbibles', body: 'Los hilos absorbibles se degradan en el organismo y pierden resistencia con el tiempo; los no absorbibles mantienen su estructura y, si son externos, se retiran. La elección depende del tejido y la indicación, y corresponde a profesionales formados.' },
      { heading: 'Estructura y origen', body: 'Monofilamento (un único filamento, superficie lisa) o multifilamento (trenzado, mejor manejo del nudo, mayor capilaridad). Origen natural o sintético.' },
      { heading: 'Calibre', body: 'El sistema USP expresa el calibre con números: en la serie "X-0", cuantos más ceros, más fino (6-0 es más fino que 3-0).' },
      { heading: 'Agujas', body: 'Se describen por su curvatura (fracción de círculo, p. ej., 3/8 o 1/2), su punta (cortante, cilíndrica/ahusada, roma) y su unión al hilo (normalmente engarzada o atraumática).' },
    ],
    keyPoints: ['Absorbible vs. no absorbible.', 'Mono vs. multifilamento.', 'Más ceros = más fino.'],
    references: ['sabiston', 'acsAse'],
    related: { label: 'Laboratorio de suturas', to: '/suturas' },
  },
  {
    id: 'simulacion',
    title: 'Fundamentos de simulación quirúrgica',
    summary: 'Qué aporta la simulación y cuáles son sus límites.',
    minutes: 6,
    level: 'introductorio',
    sections: [
      { heading: 'Por qué simular', body: 'La simulación permite practicar en un entorno sin riesgo para pacientes, repetir y recibir retroalimentación. Existen simuladores de baja fidelidad (almohadillas de sutura), modelos animales o cadavéricos, entrenadores de caja para laparoscopia y simuladores de realidad virtual con o sin háptica.' },
      { heading: 'Evaluación estructurada', body: 'Herramientas como OSATS (Objective Structured Assessment of Technical Skill) se desarrollaron para evaluar habilidades técnicas mediante observación estructurada por evaluadores formados.' },
      { heading: 'Límites de esta aplicación', body: 'SURGEON X es una simulación geométrica en pantalla, sin retroalimentación de fuerza. Mide precisión espacial, tiempos y cumplimiento de pasos dentro de su propio modelo. No reproduce el comportamiento de tejidos reales, no está validada como herramienta de evaluación y no certifica competencias.' },
    ],
    keyPoints: ['Simular reduce riesgos y permite repetir.', 'Las métricas de una simulación solo describen el desempeño en ella.'],
    references: ['reznick2006', 'martin1997', 'acsAse'],
    related: { label: 'Probar los entrenamientos', to: '/suturas' },
  },
  {
    id: 'seguridad-paciente',
    title: 'Seguridad del paciente',
    summary: 'Listas de verificación, comunicación y cultura de seguridad.',
    minutes: 8,
    level: 'introductorio',
    sections: [
      { heading: 'Lista de verificación de la OMS', body: 'Publicada en 2009 en el marco de "La cirugía segura salva vidas", se estructura en tres momentos: entrada (antes de la inducción anestésica), pausa quirúrgica (antes de la incisión) y salida (antes de que el paciente abandone el quirófano). Un estudio multicéntrico publicado en 2009 (Haynes et al.) asoció su implantación con una reducción de complicaciones y mortalidad.' },
      { heading: 'Comunicación', body: 'Técnicas como la comunicación en circuito cerrado (repetir y confirmar indicaciones) y los traspasos estructurados reducen errores. Todo miembro del equipo puede expresar una preocupación de seguridad.' },
      { heading: 'Protocolo universal', body: 'Organizaciones como The Joint Commission promueven verificaciones para prevenir cirugía en el lugar, procedimiento o persona equivocados, incluyendo verificación preprocedimiento, marcado del sitio y pausa.' },
    ],
    keyPoints: ['Entrada, pausa, salida.', 'Circuito cerrado.', 'Cualquiera puede detener el proceso ante un riesgo.'],
    references: ['whoChecklist', 'whoSafeSurgery', 'haynes2009', 'jointCommission', 'whoPatientSafety'],
    related: { label: 'Desafíos de seguridad', to: '/desafios' },
  },
];
