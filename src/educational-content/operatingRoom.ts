export interface ORItem {
  id: string;
  name: string;
  description: string;
  detail: string;
  /** Posición de la cámara y objetivo para enfocar el elemento. */
  camera: [number, number, number];
  target: [number, number, number];
}

export const OR_ITEMS: ORItem[] = [
  {
    id: 'table',
    name: 'Mesa de operaciones',
    description: 'Mesa articulada que permite colocar al paciente en distintas posiciones.',
    detail: 'Sus secciones (cabeza, tronco, piernas) se inclinan y elevan para facilitar la exposición. La posición del paciente es responsabilidad compartida del equipo y se verifica para prevenir lesiones por presión o por estiramiento.',
    camera: [3.2, 2.6, 3.2],
    target: [0, 0.9, 0],
  },
  {
    id: 'lamps',
    name: 'Lámparas quirúrgicas',
    description: 'Iluminación orientable, intensa y con poca sombra sobre el campo.',
    detail: 'Combinan varias fuentes para reducir sombras. Sus asas pueden cubrirse con fundas estériles para que el equipo estéril las oriente. En esta escena la luz puede encenderse o apagarse.',
    camera: [2.4, 3.4, 2.6],
    target: [0, 2.3, 0],
  },
  {
    id: 'monitor',
    name: 'Monitor de constantes (simulado)',
    description: 'Muestra curvas y valores ficticios: ECG, SpO₂, presión arterial y respiración.',
    detail: 'Los valores de esta escena se generan con curvas matemáticas educativas y pertenecen a un paciente ficticio. Toca el monitor para ver la explicación de cada parámetro en el panel.',
    camera: [-1.2, 1.8, 2.0],
    target: [-2.1, 1.5, -1.4],
  },
  {
    id: 'anesthesia',
    name: 'Máquina de anestesia',
    description: 'Equipo con el que el equipo de anestesia administra gases y ventila al paciente.',
    detail: 'Incluye el sistema de ventilación, vaporizadores y monitorización asociada. Se sitúa habitualmente en la cabecera del paciente. Su manejo corresponde exclusivamente a profesionales de anestesia.',
    camera: [-0.6, 2.0, 1.6],
    target: [-2.1, 1.0, -1.0],
  },
  {
    id: 'mayo',
    name: 'Mesa de Mayo',
    description: 'Mesa auxiliar móvil con el instrumental de uso inmediato.',
    detail: 'Se coloca sobre o junto al paciente, cubierta con un paño estéril. La instrumentista la organiza para entregar el instrumental de forma rápida y segura. Toca cada instrumento para identificarlo.',
    camera: [1.9, 2.2, 1.9],
    target: [1.1, 1.2, 0.6],
  },
  {
    id: 'back-table',
    name: 'Mesa auxiliar de instrumental',
    description: 'Mesa amplia donde se dispone el conjunto del instrumental y el material.',
    detail: 'Su superficie cubierta con paños estériles forma parte del campo estéril. Solo el personal vestido de forma estéril toca su superficie.',
    camera: [3.6, 2.3, -0.2],
    target: [2.4, 0.9, -1.4],
  },
  {
    id: 'esu',
    name: 'Unidad de electrocirugía',
    description: 'Generador que alimenta instrumentos de corte y coagulación eléctrica.',
    detail: 'Su uso seguro incluye, entre otros aspectos, la correcta colocación del electrodo de retorno cuando se emplea el modo monopolar. Se maneja según protocolos específicos del centro.',
    camera: [3.4, 1.4, 1.6],
    target: [2.6, 0.7, 1.4],
  },
  {
    id: 'iv',
    name: 'Soporte de sueros',
    description: 'Pie con ganchos para sueros y fluidos intravenosos.',
    detail: 'Se sitúa cerca de la cabecera y del equipo de anestesia.',
    camera: [-0.4, 2.0, 2.4],
    target: [-1.2, 1.4, 0.9],
  },
  {
    id: 'mannequin',
    name: 'Maniquí de prácticas (paciente ficticio)',
    description: 'Figura simplificada que representa a un paciente ficticio.',
    detail: 'Es un maniquí esquemático sin rasgos anatómicos detallados. Cubierto con paños, deja expuesto el campo abdominal. No representa a ninguna persona real.',
    camera: [1.6, 2.6, 1.4],
    target: [0, 1.0, 0.2],
  },
  {
    id: 'sharps',
    name: 'Contenedores de residuos',
    description: 'Contenedor rígido para objetos cortopunzantes y recipientes para otros residuos.',
    detail: 'Hojas de bisturí y agujas se desechan en contenedores rígidos específicos. La segregación de residuos sigue la normativa aplicable.',
    camera: [2.6, 1.4, -2.4],
    target: [3.2, 0.4, -2.6],
  },
];

export const OR_TOUR: { itemId: string; text: string }[] = [
  { itemId: 'table', text: 'En el centro, la mesa de operaciones. Todo se organiza alrededor del paciente.' },
  { itemId: 'mannequin', text: 'Sobre la mesa, un maniquí que representa a un paciente ficticio, cubierto con paños.' },
  { itemId: 'lamps', text: 'Encima, las lámparas quirúrgicas iluminan el campo con mínima sombra.' },
  { itemId: 'anesthesia', text: 'En la cabecera, la máquina de anestesia y su equipo.' },
  { itemId: 'monitor', text: 'El monitor muestra constantes simuladas, aquí con fines educativos.' },
  { itemId: 'mayo', text: 'La mesa de Mayo acerca el instrumental de uso inmediato.' },
  { itemId: 'back-table', text: 'La mesa auxiliar reúne el resto del instrumental dentro del campo estéril.' },
  { itemId: 'esu', text: 'La unidad de electrocirugía alimenta los instrumentos de corte y coagulación eléctrica.' },
  { itemId: 'sharps', text: 'Los residuos, en especial los cortopunzantes, se desechan de forma segura.' },
];
