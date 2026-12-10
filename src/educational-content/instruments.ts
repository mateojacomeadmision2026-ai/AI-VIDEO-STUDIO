/**
 * Catálogo introductorio de instrumental quirúrgico básico.
 * Los nombres epónimos (Mayo, Metzenbaum, Kelly, Adson, Farabeuf…) designan patrones genéricos
 * de instrumentos, no marcas comerciales. Los modelos 3D son representaciones originales simplificadas.
 */
export type InstrumentCategory = 'corte' | 'prension' | 'hemostasia' | 'separacion' | 'sutura';

export const CATEGORY_LABEL: Record<InstrumentCategory, string> = {
  corte: 'Corte y disección',
  prension: 'Prensión',
  hemostasia: 'Hemostasia (oclusión)',
  separacion: 'Separación',
  sutura: 'Síntesis / sutura',
};

export type InstrumentModelKind =
  | 'scalpel'
  | 'needleHolder'
  | 'forcepsSmooth'
  | 'forcepsToothed'
  | 'kelly'
  | 'mosquito'
  | 'mayoScissors'
  | 'metzenbaum'
  | 'farabeuf'
  | 'needle';

export interface InstrumentInfo {
  id: InstrumentModelKind;
  name: string;
  aka: string;
  category: InstrumentCategory;
  function: string;
  features: string[];
  handling: string;
  compareWith: InstrumentModelKind[];
  differences: string;
  safety: string;
}

export const INSTRUMENTS: InstrumentInfo[] = [
  {
    id: 'scalpel',
    name: 'Bisturí',
    aka: 'Mango de bisturí con hoja intercambiable',
    category: 'corte',
    function: 'Realizar incisiones precisas en piel y tejidos.',
    features: ['Mango metálico reutilizable y hoja desechable.', 'Las hojas se identifican por número: p. ej., n.º 10 (convexa, incisiones amplias), n.º 11 (punta afilada) y n.º 15 (convexa pequeña).', 'Los mangos n.º 3 aceptan hojas pequeñas (10, 11, 15) y los n.º 4, hojas grandes (serie 20).'],
    handling: 'La forma de sujeción depende del tipo de corte; se enseña en talleres supervisados.',
    compareWith: ['mayoScissors', 'metzenbaum'],
    differences: 'El bisturí corta por deslizamiento de un filo único; las tijeras cortan por cizallamiento entre dos hojas.',
    safety: 'Es un objeto cortopunzante: la colocación y retirada de la hoja y su paso entre personas siguen protocolos específicos (p. ej., zona neutra) para evitar lesiones.',
  },
  {
    id: 'needleHolder',
    name: 'Portaagujas',
    aka: 'Patrón Mayo-Hegar',
    category: 'sutura',
    function: 'Sujetar con firmeza la aguja curva de sutura y conducirla a través del tejido.',
    features: ['Mandíbulas cortas y robustas, a menudo con inserto estriado en cruz.', 'Cremallera (cierre de trinquete) para mantener la presión sobre la aguja.', 'Anillos para los dedos.'],
    handling: 'La aguja suele sujetarse con la punta del portaagujas, aproximadamente en la unión de su tercio medio y posterior.',
    compareWith: ['kelly', 'mosquito'],
    differences: 'A diferencia de las pinzas hemostáticas, sus mandíbulas son más cortas y anchas en proporción al mango, diseñadas para sujetar agujas sin que roten.',
    safety: 'Al terminar, la aguja debe devolverse o depositarse de forma controlada y contabilizarse.',
  },
  {
    id: 'forcepsSmooth',
    name: 'Pinza anatómica',
    aka: 'Pinza de disección sin dientes',
    category: 'prension',
    function: 'Sujetar con delicadeza tejidos y estructuras, así como apósitos o material.',
    features: ['Dos ramas unidas en un extremo, que actúan como resorte.', 'Puntas con estrías transversales, sin dientes.'],
    handling: 'Se sujeta como un lápiz, entre el pulgar y los dedos índice y medio.',
    compareWith: ['forcepsToothed'],
    differences: 'No tiene dientes en la punta; la pinza con dientes ofrece un agarre más firme a costa de ser más traumática sobre tejidos delicados.',
    safety: 'Una presión excesiva puede dañar tejidos aunque no tenga dientes.',
  },
  {
    id: 'forcepsToothed',
    name: 'Pinza de disección con dientes',
    aka: 'Pinza quirúrgica, patrón Adson con dientes',
    category: 'prension',
    function: 'Sujetar tejidos más resistentes (como la piel) con un agarre firme.',
    features: ['Extremos con uno o más dientes que encajan entre sí (p. ej., 1×2).', 'Versión Adson: ramas anchas que se estrechan hacia una punta fina.'],
    handling: 'Se sujeta como un lápiz. En la práctica de sutura se usa para presentar el borde de la piel.',
    compareWith: ['forcepsSmooth'],
    differences: 'Los dientes reducen el deslizamiento, pero aplicados sobre estructuras delicadas pueden lesionarlas.',
    safety: 'No se recomienda para manipular vísceras huecas u órganos delicados.',
  },
  {
    id: 'kelly',
    name: 'Pinza hemostática Kelly',
    aka: 'Pinza de Kelly',
    category: 'hemostasia',
    function: 'Ocluir temporalmente vasos o sujetar tejidos mediante cierre con cremallera.',
    features: ['Mandíbulas rectas o curvas con estrías transversales en la mitad distal.', 'Cremallera y anillos.'],
    handling: 'Se cierra progresivamente por los dientes de la cremallera según la presión necesaria.',
    compareWith: ['mosquito', 'needleHolder'],
    differences: 'Es mayor que la pinza mosquito. A diferencia de la pinza Crile, las estrías de la Kelly suelen ocupar solo la porción distal de la mandíbula.',
    safety: 'Se contabiliza en el recuento de instrumental cuando el protocolo del centro lo establece.',
  },
  {
    id: 'mosquito',
    name: 'Pinza mosquito',
    aka: 'Pinza hemostática de Halsted',
    category: 'hemostasia',
    function: 'Ocluir vasos de pequeño calibre o sujetar estructuras finas.',
    features: ['Más pequeña y fina que la Kelly.', 'Estrías transversales a lo largo de la mandíbula.'],
    handling: 'Igual que otras pinzas con cremallera, con anillos para pulgar y anular.',
    compareWith: ['kelly'],
    differences: 'Menor tamaño y puntas más finas que la Kelly: más precisa, menos robusta.',
    safety: 'Por su tamaño reducido, el control de su ubicación en el campo es especialmente importante.',
  },
  {
    id: 'mayoScissors',
    name: 'Tijera de Mayo',
    aka: 'Tijera de disección robusta',
    category: 'corte',
    function: 'Cortar tejidos resistentes (fascia, aponeurosis) y, en su versión recta, material como hilos.',
    features: ['Hojas gruesas y relativamente cortas.', 'Versiones recta y curva.'],
    handling: 'Se sujeta con el pulgar y el anular en los anillos y el índice estabilizando.',
    compareWith: ['metzenbaum', 'scalpel'],
    differences: 'Más robusta y de hojas más cortas que la Metzenbaum, que se reserva para tejidos delicados.',
    safety: 'Usar tijeras de tejido delicado para cortar hilo o material duro las desgasta.',
  },
  {
    id: 'metzenbaum',
    name: 'Tijera de Metzenbaum',
    aka: 'Tijera de disección fina',
    category: 'corte',
    function: 'Disección y corte de tejidos delicados.',
    features: ['Mango largo en relación con unas hojas finas y cortas.', 'Puntas romas, a menudo curvas.'],
    handling: 'Permite tanto cortar como separar planos abriendo las hojas (disección roma), técnica que se aprende bajo supervisión.',
    compareWith: ['mayoScissors'],
    differences: 'Relación mango/hoja mayor y hojas más finas que la tijera de Mayo.',
    safety: 'No se debe emplear para cortar suturas, gasas ni material duro.',
  },
  {
    id: 'farabeuf',
    name: 'Separador de Farabeuf',
    aka: 'Separador manual',
    category: 'separacion',
    function: 'Separar los bordes de una incisión para mejorar la exposición de planos superficiales.',
    features: ['Lámina metálica plana doblada en ángulo recto en ambos extremos, con valvas de distinto tamaño.', 'Se utiliza habitualmente por pares.'],
    handling: 'Lo sostiene un ayudante; la tracción debe ser controlada y constante.',
    compareWith: [],
    differences: 'Es un separador manual: requiere que alguien lo sostenga, a diferencia de los separadores autoestáticos.',
    safety: 'Una tracción excesiva o prolongada puede lesionar los tejidos de los bordes.',
  },
  {
    id: 'needle',
    name: 'Aguja curva con hilo',
    aka: 'Aguja de sutura de 3/8 de círculo',
    category: 'sutura',
    function: 'Atravesar el tejido arrastrando el hilo de sutura.',
    features: ['La curvatura se expresa como fracción de circunferencia (p. ej., 3/8 o 1/2).', 'Puntas cortantes (habituales en piel) o cilíndricas/ahusadas (tejidos blandos).', 'El hilo suele estar engarzado en el extremo posterior (atraumática).'],
    handling: 'Se conduce siguiendo la curvatura de la aguja, girando la muñeca, nunca empujándola en línea recta.',
    compareWith: ['needleHolder'],
    differences: 'Las agujas cortantes penetran tejidos densos; las cilíndricas separan las fibras con menor riesgo de desgarro en tejidos blandos.',
    safety: 'Las agujas se cuentan antes y después del procedimiento según el protocolo de recuento del centro.',
  },
];

export const INSTRUMENT_BY_ID = Object.fromEntries(INSTRUMENTS.map((i) => [i.id, i])) as Record<InstrumentModelKind, InstrumentInfo>;
