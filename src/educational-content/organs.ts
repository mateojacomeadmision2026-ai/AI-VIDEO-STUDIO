/**
 * Fichas de estructuras del atlas abdominal (contenido introductorio).
 * Fuentes generales: OpenStax Anatomy & Physiology 2e; Drake RL et al., Gray's Anatomy for Students;
 * Moore KL et al., Clinically Oriented Anatomy; FIPAT, Terminologia Anatomica (2.ª ed., 2019).
 * Ver /docs/REFERENCES.md.
 */
export type LayerId = 'skin' | 'subcutaneous' | 'muscle' | 'peritoneum' | 'viscera' | 'vessels';

export const LAYERS: { id: LayerId; label: string }[] = [
  { id: 'skin', label: 'Piel' },
  { id: 'subcutaneous', label: 'Tejido subcutáneo' },
  { id: 'muscle', label: 'Músculos de la pared' },
  { id: 'peritoneum', label: 'Peritoneo parietal' },
  { id: 'viscera', label: 'Vísceras' },
  { id: 'vessels', label: 'Grandes vasos' },
];

export interface OrganQuiz {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface OrganInfo {
  id: string;
  name: string;
  latin: string;
  layer: LayerId;
  color: string;
  location: string;
  relations: string[];
  function: string;
  bloodSupply?: string;
  surgicalRelevance: string;
  curiosities: string[];
  /** Información que excede lo introductorio y exige formación clínica supervisada. */
  advancedNote?: string;
  quiz: OrganQuiz;
  /** Posición aproximada en la escena (unidades de escena) para cámaras y etiquetas. */
  anchor: [number, number, number];
}

export const ORGANS: OrganInfo[] = [
  {
    id: 'skin',
    name: 'Piel',
    latin: 'Cutis',
    layer: 'skin',
    color: '#d9a58a',
    location: 'Cubierta externa de la pared abdominal anterior y lateral.',
    relations: ['Profunda a ella: tejido subcutáneo (tela subcutánea).', 'Contiene anexos: folículos pilosos y glándulas sudoríparas y sebáceas.'],
    function: 'Barrera frente a agentes externos, termorregulación, sensibilidad y protección frente a la pérdida de agua.',
    surgicalRelevance:
      'Es la primera capa que se atraviesa en un abordaje abierto. Las líneas de tensión cutánea influyen en cómo cicatriza una incisión, por lo que su orientación forma parte de la planificación quirúrgica.',
    curiosities: ['Está formada por epidermis (epitelio estratificado) y dermis (tejido conectivo).', 'Las líneas de tensión cutánea se describieron históricamente a partir de los trabajos de Karl Langer en el siglo XIX.'],
    quiz: {
      question: '¿Qué dos capas principales componen la piel?',
      options: ['Epidermis y dermis', 'Dermis y fascia de Scarpa', 'Epidermis y peritoneo', 'Fascia y músculo'],
      answer: 0,
      explanation: 'La piel está formada por epidermis y dermis; el tejido subcutáneo se sitúa por debajo y no forma parte de la piel propiamente dicha.',
    },
    anchor: [0, 0.2, 1.12],
  },
  {
    id: 'subcutaneous',
    name: 'Tejido subcutáneo',
    latin: 'Tela subcutanea',
    layer: 'subcutaneous',
    color: '#e9cf7a',
    location: 'Entre la dermis y la fascia profunda de los músculos de la pared abdominal.',
    relations: ['Superficial: dermis.', 'Profunda: aponeurosis y músculos de la pared abdominal.', 'Por debajo del ombligo presenta una capa grasa superficial (fascia de Camper) y una capa membranosa profunda (fascia de Scarpa).'],
    function: 'Almacén energético, aislamiento térmico y amortiguación; permite el deslizamiento de la piel sobre planos profundos.',
    bloodSupply: 'Vasos superficiales de la pared, como las ramas epigástricas superficiales en la porción inferior.',
    surgicalRelevance:
      'Su grosor varía mucho entre personas y condiciona la profundidad de una incisión. La capa membranosa es un plano que se aproxima en algunas técnicas de cierre.',
    curiosities: ['La capa membranosa (Scarpa) se continúa con estructuras fasciales del periné.'],
    quiz: {
      question: '¿Cómo se denomina la capa membranosa profunda del tejido subcutáneo infraumbilical?',
      options: ['Fascia de Camper', 'Fascia de Scarpa', 'Línea alba', 'Fascia transversal'],
      answer: 1,
      explanation: 'La fascia de Camper es la capa grasa superficial; la de Scarpa es la capa membranosa profunda.',
    },
    anchor: [0, 0.2, 1.06],
  },
  {
    id: 'abdominal-wall-muscles',
    name: 'Músculos de la pared abdominal anterolateral',
    latin: 'Musculi abdominis',
    layer: 'muscle',
    color: '#b0444a',
    location: 'Pared anterior (recto del abdomen) y lateral (oblicuo externo, oblicuo interno y transverso del abdomen).',
    relations: ['Los rectos se sitúan a ambos lados de la línea alba, dentro de la vaina de los rectos.', 'Profundo a los músculos: fascia transversal, grasa extraperitoneal y peritoneo parietal.'],
    function: 'Contienen y protegen las vísceras, flexionan y rotan el tronco y aumentan la presión intraabdominal (espiración forzada, tos, defecación).',
    bloodSupply: 'Arterias epigástricas superior e inferior, además de ramas intercostales posteriores y lumbares.',
    surgicalRelevance:
      'Las incisiones en la línea media atraviesan la línea alba, relativamente poco vascularizada. Comprender la disposición de las capas musculares y aponeuróticas es básico para el cierre de la pared.',
    curiosities: ['El recto del abdomen presenta intersecciones tendinosas que dan el aspecto de "cuadritos" en personas con poca grasa subcutánea.', 'Inervación principal: nervios toracoabdominales (T7–T11), subcostal (T12) y ramas de L1.'],
    advancedNote: 'La elección de un abordaje quirúrgico concreto depende de la indicación clínica y la decide el equipo quirúrgico responsable.',
    quiz: {
      question: '¿Qué estructura fibrosa separa los dos músculos rectos del abdomen en la línea media?',
      options: ['Ligamento inguinal', 'Línea alba', 'Fascia de Camper', 'Epiplón mayor'],
      answer: 1,
      explanation: 'La línea alba es la unión aponeurótica de los músculos anchos en la línea media, entre ambos rectos.',
    },
    anchor: [1.25, -0.9, 0.62],
  },
  {
    id: 'peritoneum',
    name: 'Peritoneo',
    latin: 'Peritoneum',
    layer: 'peritoneum',
    color: '#9fc4d8',
    location: 'Membrana serosa que tapiza la cavidad abdominopélvica (hoja parietal) y recubre muchas vísceras (hoja visceral).',
    relations: ['Entre ambas hojas existe la cavidad peritoneal, normalmente con una mínima cantidad de líquido.', 'Órganos intraperitoneales (p. ej., estómago) frente a retroperitoneales (p. ej., aorta abdominal, vena cava inferior).'],
    function: 'Reduce la fricción entre vísceras, las sostiene mediante mesos y ligamentos y participa en la defensa local.',
    surgicalRelevance:
      'La hoja parietal tiene inervación somática y su dolor se localiza bien; la visceral tiene inervación autónoma y su dolor es difuso. Atravesar el peritoneo significa entrar en la cavidad peritoneal.',
    curiosities: ['El epiplón mayor es un pliegue peritoneal que cuelga de la curvatura mayor del estómago.'],
    quiz: {
      question: '¿Cuál de estas estructuras es retroperitoneal?',
      options: ['Estómago', 'Aorta abdominal', 'Yeyuno', 'Colon transverso'],
      answer: 1,
      explanation: 'La aorta abdominal discurre por detrás del peritoneo parietal posterior. Estómago, yeyuno y colon transverso son intraperitoneales.',
    },
    anchor: [-1.15, -1.0, 0.55],
  },
  {
    id: 'liver',
    name: 'Hígado',
    latin: 'Hepar',
    layer: 'viscera',
    color: '#93403a',
    location: 'Cuadrante superior derecho, bajo la cúpula diafragmática derecha; se extiende hacia el epigastrio y el hipocondrio izquierdo.',
    relations: ['Superior: diafragma.', 'Cara visceral: vesícula biliar, estómago, duodeno, ángulo cólico derecho y riñón derecho.', 'Posterior: vena cava inferior.'],
    function: 'Metabolismo de nutrientes, producción de bilis, síntesis de proteínas plasmáticas (incluidos factores de coagulación), almacenamiento de glucógeno y biotransformación de sustancias.',
    bloodSupply: 'Doble aporte: vena porta (mayor parte del flujo) y arteria hepática propia. Drena por las venas hepáticas a la vena cava inferior.',
    surgicalRelevance:
      'Órgano muy vascularizado. Su división en segmentos funcionales (clasificación de Couinaud) es la base anatómica de las resecciones hepáticas.',
    curiosities: ['Es la glándula más voluminosa del cuerpo.', 'Tiene una notable capacidad de regeneración tras la pérdida de tejido.'],
    advancedNote: 'La anatomía segmentaria y vascular aplicada a resecciones pertenece a formación quirúrgica especializada.',
    quiz: {
      question: '¿Qué vaso aporta la mayor parte del flujo sanguíneo hepático?',
      options: ['Arteria hepática propia', 'Vena porta', 'Venas hepáticas', 'Arteria esplénica'],
      answer: 1,
      explanation: 'La vena porta aporta la mayor parte del flujo; la arteria hepática aporta sangre oxigenada. Las venas hepáticas son de drenaje.',
    },
    anchor: [-0.75, 1.45, 0.55],
  },
  {
    id: 'gallbladder',
    name: 'Vesícula biliar',
    latin: 'Vesica biliaris',
    layer: 'viscera',
    color: '#4f8a3e',
    location: 'En la fosa de la cara visceral del hígado; su fondo suele proyectarse cerca del noveno cartílago costal derecho, en la línea medioclavicular.',
    relations: ['Superior: cara visceral del hígado.', 'Inferior/posterior: duodeno y colon transverso.', 'Se conecta a la vía biliar por el conducto cístico.'],
    function: 'Almacena y concentra la bilis producida por el hígado y la libera al duodeno en respuesta a la ingesta.',
    bloodSupply: 'Arteria cística, habitualmente rama de la arteria hepática derecha (con frecuentes variaciones).',
    surgicalRelevance:
      'La colecistectomía es una intervención frecuente. Las variaciones anatómicas de la vía biliar y de la arteria cística explican la importancia de identificar con seguridad las estructuras antes de cualquier sección.',
    curiosities: ['Se describe en fondo, cuerpo y cuello.', 'El triángulo hepatocístico es una referencia anatómica clásica en esta región.'],
    advancedNote: 'Los criterios de identificación segura durante una colecistectomía (p. ej., la "visión crítica de seguridad") se aprenden en formación quirúrgica supervisada.',
    quiz: {
      question: '¿Cuál es la función principal de la vesícula biliar?',
      options: ['Producir bilis', 'Almacenar y concentrar bilis', 'Producir insulina', 'Absorber agua del quimo'],
      answer: 1,
      explanation: 'La bilis la produce el hígado; la vesícula la almacena y concentra.',
    },
    anchor: [-0.55, 0.62, 0.62],
  },
  {
    id: 'stomach',
    name: 'Estómago',
    latin: 'Gaster',
    layer: 'viscera',
    color: '#c98b8b',
    location: 'Epigastrio e hipocondrio izquierdo, entre el esófago abdominal y el duodeno.',
    relations: ['Anterior: lóbulo izquierdo del hígado y pared abdominal.', 'Posterior ("lecho gástrico"): páncreas, bazo, riñón y glándula suprarrenal izquierdos.', 'Inferior: colon transverso.'],
    function: 'Almacenamiento temporal del alimento, mezcla mecánica y digestión química inicial (ácido clorhídrico, pepsinógeno); secreta factor intrínseco.',
    bloodSupply: 'Ramas del tronco celíaco: arterias gástricas derecha e izquierda, gastroomentales derecha e izquierda y gástricas cortas.',
    surgicalRelevance:
      'Su rica red arterial anastomótica en ambas curvaturas es un concepto anatómico básico. Se divide en cardias, fondo, cuerpo y porción pilórica.',
    curiosities: ['El píloro regula el paso del contenido gástrico al duodeno.', 'Los pliegues de la mucosa (pliegues gástricos) permiten su distensión.'],
    quiz: {
      question: '¿De qué tronco arterial proceden principalmente las arterias del estómago?',
      options: ['Arteria mesentérica inferior', 'Tronco celíaco', 'Arterias renales', 'Arteria ilíaca común'],
      answer: 1,
      explanation: 'Las arterias gástricas y gastroomentales derivan, directa o indirectamente, del tronco celíaco.',
    },
    anchor: [0.65, 0.95, 0.35],
  },
  {
    id: 'small-intestine',
    name: 'Intestino delgado',
    latin: 'Intestinum tenue',
    layer: 'viscera',
    color: '#e0a39a',
    location: 'Ocupa gran parte de la región central e inferior de la cavidad abdominal. Comprende duodeno, yeyuno e íleon.',
    relations: ['El yeyuno y el íleon están suspendidos por el mesenterio.', 'Rodeado en marco por el intestino grueso.'],
    function: 'Principal lugar de digestión química y absorción de nutrientes, gracias a pliegues, vellosidades y microvellosidades que amplían su superficie.',
    bloodSupply: 'Yeyuno e íleon: arteria mesentérica superior. El duodeno recibe ramas del tronco celíaco y de la mesentérica superior.',
    surgicalRelevance:
      'Su longitud total en el adulto es de varios metros (se suele citar alrededor de 6 m, con amplia variación). Su movilidad gracias al mesenterio es relevante para la exploración de la cavidad.',
    curiosities: ['El íleon termina en la válvula ileocecal, en la unión con el ciego.', 'El modelo de esta app representa sus asas de forma esquemática.'],
    quiz: {
      question: '¿Cuál es el orden correcto de los segmentos del intestino delgado?',
      options: ['Íleon, yeyuno, duodeno', 'Duodeno, yeyuno, íleon', 'Yeyuno, duodeno, íleon', 'Duodeno, íleon, yeyuno'],
      answer: 1,
      explanation: 'Desde el píloro: duodeno, yeyuno e íleon, que desemboca en el ciego.',
    },
    anchor: [0, -0.35, 0.45],
  },
  {
    id: 'large-intestine',
    name: 'Intestino grueso',
    latin: 'Intestinum crassum',
    layer: 'viscera',
    color: '#b98a6a',
    location: 'Enmarca al intestino delgado: ciego y colon ascendente (derecha), colon transverso, colon descendente (izquierda), sigmoide y recto.',
    relations: ['El colon transverso se relaciona con el estómago y está suspendido por el mesocolon transverso.', 'El apéndice vermiforme nace del ciego.'],
    function: 'Absorción de agua y electrolitos, formación y almacenamiento de las heces; alberga la microbiota intestinal.',
    bloodSupply: 'Arteria mesentérica superior (ciego hasta aproximadamente los dos tercios proximales del transverso) y arteria mesentérica inferior (resto, hasta el recto superior).',
    surgicalRelevance:
      'Rasgos que permiten reconocer el colon: tenias, haustras y apéndices omentales. Sus segmentos tienen distinta fijación (intra o retroperitoneal).',
    curiosities: ['Mide en torno a 1,5 m en el adulto.', 'Las tenias del colon convergen en la base del apéndice.'],
    quiz: {
      question: '¿Qué rasgo permite distinguir el colon del intestino delgado?',
      options: ['Vellosidades intestinales', 'Tenias del colon y haustras', 'Mesenterio propio', 'Válvulas conniventes'],
      answer: 1,
      explanation: 'Tenias, haustras y apéndices omentales son característicos del colon.',
    },
    anchor: [0.95, 0.1, 0.35],
  },
  {
    id: 'aorta',
    name: 'Aorta abdominal',
    latin: 'Aorta abdominalis',
    layer: 'vessels',
    color: '#d23a3a',
    location: 'Retroperitoneo, ligeramente a la izquierda de la línea media, sobre la columna lumbar. Desde el hiato aórtico (≈T12) hasta su bifurcación (≈L4).',
    relations: ['A su derecha: vena cava inferior.', 'Anterior: páncreas, tercera porción del duodeno y raíz del mesenterio (según el nivel).'],
    function: 'Distribuye sangre oxigenada a vísceras abdominales, pared abdominal y miembros inferiores.',
    bloodSupply: 'Ramas principales no pares: tronco celíaco, arteria mesentérica superior y arteria mesentérica inferior. Pares: renales, suprarrenales, gonadales, frénicas inferiores y lumbares.',
    surgicalRelevance: 'Conocer el origen de sus ramas viscerales permite comprender la irrigación de todo el tubo digestivo abdominal.',
    curiosities: ['Se bifurca en las arterias ilíacas comunes.'],
    quiz: {
      question: '¿Aproximadamente a qué nivel vertebral se bifurca la aorta abdominal?',
      options: ['T8', 'T12', 'L4', 'S2'],
      answer: 2,
      explanation: 'La bifurcación aórtica suele situarse a la altura de L4, con variación individual.',
    },
    anchor: [0.12, -0.75, -0.5],
  },
  {
    id: 'ivc',
    name: 'Vena cava inferior',
    latin: 'Vena cava inferior',
    layer: 'vessels',
    color: '#3f5fb8',
    location: 'Retroperitoneo, a la derecha de la aorta. Se forma por la unión de las venas ilíacas comunes (≈L5) y atraviesa el diafragma (≈T8).',
    relations: ['A su izquierda: aorta abdominal.', 'Superior: cara posterior del hígado.'],
    function: 'Devuelve al corazón la sangre venosa de la mitad inferior del cuerpo.',
    bloodSupply: 'Recibe, entre otras, las venas renales y las venas hepáticas.',
    surgicalRelevance: 'Su relación íntima con el hígado y la aorta es un concepto anatómico básico del retroperitoneo.',
    curiosities: ['La sangre del tubo digestivo no llega directamente a la cava: primero pasa por el hígado a través de la vena porta.'],
    quiz: {
      question: 'Respecto a la aorta abdominal, la vena cava inferior se sitúa…',
      options: ['A su izquierda', 'A su derecha', 'Por delante del estómago', 'Dentro del mesenterio'],
      answer: 1,
      explanation: 'La vena cava inferior asciende a la derecha de la aorta en el retroperitoneo.',
    },
    anchor: [-0.24, 0.35, -0.5],
  },
];

export const ORGAN_BY_ID: Record<string, OrganInfo> = Object.fromEntries(ORGANS.map((o) => [o.id, o]));

export const GUIDED_TOUR: { organId: string; text: string }[] = [
  { organId: 'skin', text: 'Empezamos por la superficie: la piel de la pared abdominal anterior.' },
  { organId: 'subcutaneous', text: 'Bajo la piel, el tejido subcutáneo, de grosor muy variable entre personas.' },
  { organId: 'abdominal-wall-muscles', text: 'La pared muscular: rectos en la parte anterior y músculos anchos lateralmente.' },
  { organId: 'peritoneum', text: 'El peritoneo parietal tapiza la cavidad. Al atravesarlo se accede a la cavidad peritoneal.' },
  { organId: 'liver', text: 'En el cuadrante superior derecho, el hígado, bajo el diafragma.' },
  { organId: 'gallbladder', text: 'En la cara visceral del hígado se aloja la vesícula biliar.' },
  { organId: 'stomach', text: 'A la izquierda, el estómago, entre el esófago y el duodeno.' },
  { organId: 'large-intestine', text: 'El intestino grueso forma un marco alrededor del intestino delgado.' },
  { organId: 'small-intestine', text: 'Las asas del intestino delgado ocupan la región central.' },
  { organId: 'aorta', text: 'En el retroperitoneo, la aorta abdominal, a la izquierda de la línea media…' },
  { organId: 'ivc', text: '…y la vena cava inferior a su derecha. Fin del recorrido.' },
];
