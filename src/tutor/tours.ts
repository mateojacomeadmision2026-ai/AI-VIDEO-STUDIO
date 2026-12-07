/**
 * Recorridos guiados por el atlas.
 *
 * Cada paso indica QUÉ mirar (estructuras, sistemas visibles y vista de cámara). El texto
 * anatómico que se muestra en cada paso se toma de la ficha correspondiente (resumen y
 * campos citados); aquí sólo hay indicaciones de navegación, no contenido nuevo.
 */
import type { SystemId } from "@/core/types";
import type { ViewPreset } from "@/state/atlasStore";

export interface TourStep {
  /** Claves de ficha / baseEn de las estructuras a resaltar. */
  keys: string[];
  /** Indicación de observación (navegación, no contenido anatómico nuevo). */
  hint: string;
  view?: ViewPreset;
}

export interface Tour {
  id: string;
  title: string;
  description: string;
  systems: SystemId[];
  steps: TourStep[];
}

export const TOURS: Tour[] = [
  {
    id: "lower-limb-bones",
    title: "Huesos del miembro inferior",
    description: "De la cintura pélvica al pie, siguiendo el eje de carga.",
    systems: ["skeletal"],
    steps: [
      { keys: ["hip bone"], hint: "Empieza por la cintura pélvica: localiza el acetábulo, donde se aloja la cabeza femoral.", view: "anterior" },
      { keys: ["femur"], hint: "Sigue el fémur desde la cabeza hasta los cóndilos.", view: "anterior" },
      { keys: ["patella"], hint: "Rota a una vista lateral para ver la rótula delante de la rodilla.", view: "right" },
      { keys: ["tibia", "fibula"], hint: "Compara la tibia (medial, de carga) con el peroné (lateral).", view: "anterior" },
      { keys: ["talus", "calcaneus"], hint: "Observa el retropié desde una vista lateral.", view: "right" },
      { keys: ["navicular bone of foot", "cuboid bone"], hint: "Continúa por el tarso hacia el antepié.", view: "superior" },
    ],
  },
  {
    id: "upper-limb-bones",
    title: "Huesos del miembro superior",
    description: "Cintura escapular, brazo y antebrazo.",
    systems: ["skeletal"],
    steps: [
      { keys: ["clavicle"], hint: "La clavícula une el miembro superior al tronco: localízala bajo la piel del cuello.", view: "anterior" },
      { keys: ["scapula"], hint: "Gira a una vista posterior para ver la escápula sobre las costillas.", view: "posterior" },
      { keys: ["humerus"], hint: "Recorre el húmero desde la cabeza hasta la tróclea y el capítulo.", view: "anterior" },
      { keys: ["radius", "ulna"], hint: "En el antebrazo, el radio queda lateral (lado del pulgar) y el cúbito medial.", view: "anterior" },
    ],
  },
  {
    id: "shoulder-muscles",
    title: "Músculos del hombro y manguito de los rotadores",
    description: "El deltoides y los cuatro músculos del manguito.",
    systems: ["skeletal", "muscular"],
    steps: [
      { keys: ["deltoid"], hint: "Observa las tres porciones del deltoides cubriendo el hombro.", view: "right" },
      { keys: ["supraspinatus"], hint: "Vista posterior: el supraespinoso ocupa la fosa por encima de la espina de la escápula.", view: "posterior" },
      { keys: ["infraspinatus muscle", "teres minor"], hint: "Debajo de la espina: infraespinoso y redondo menor.", view: "posterior" },
      { keys: ["subscapularis"], hint: "El subescapular está en la cara anterior de la escápula, contra la pared torácica.", view: "anterior" },
      { keys: ["teres major", "latissimus dorsi"], hint: "Compara el redondo mayor (no pertenece al manguito) con el dorsal ancho.", view: "posterior" },
    ],
  },
  {
    id: "thigh-muscles",
    title: "Músculos del muslo",
    description: "Compartimentos anterior, medial y posterior.",
    systems: ["skeletal", "muscular"],
    steps: [
      { keys: ["sartorius"], hint: "El sartorio cruza el muslo en diagonal: síguelo de la espina ilíaca a la tibia.", view: "anterior" },
      { keys: ["rectus femoris", "vastus lateralis", "vastus medialis", "vastus intermedius"], hint: "Las cuatro cabezas del cuádriceps convergen hacia la rótula.", view: "anterior" },
      { keys: ["adductor longus", "adductor brevis", "adductor magnus", "gracilis"], hint: "Compartimento medial: los aductores.", view: "anterior" },
      { keys: ["biceps femoris", "semitendinosus", "semimembranosus"], hint: "Vista posterior: los isquiotibiales.", view: "posterior" },
    ],
  },
  {
    id: "heart-vessels",
    title: "Corazón y grandes vasos",
    description: "La salida de la aorta y el retorno venoso al corazón.",
    systems: ["cardiovascular"],
    steps: [
      { keys: ["wall of heart"], hint: "Localiza el corazón en el mediastino.", view: "anterior" },
      { keys: ["ascending aorta", "arch of aorta", "descending aorta"], hint: "Sigue la aorta: ascendente, cayado y descendente.", view: "left" },
      { keys: ["brachiocephalic artery", "common carotid artery", "subclavian artery"], hint: "Ramas que salen del cayado aórtico hacia la cabeza y los miembros superiores.", view: "anterior" },
      { keys: ["superior vena cava", "inferior vena cava"], hint: "Las venas cavas devuelven la sangre al atrio derecho.", view: "anterior" },
      { keys: ["pulmonary artery", "pulmonary vein"], hint: "Circulación pulmonar: arterias y venas pulmonares.", view: "anterior" },
      { keys: ["stem of coronary artery", "anterior interventricular branch of coronary artery", "circumflex branch of coronary artery"], hint: "Las arterias coronarias irrigan el propio corazón.", view: "anterior" },
    ],
  },
  {
    id: "digestive",
    title: "Recorrido del aparato digestivo",
    description: "Del esófago al recto, con las glándulas anexas.",
    systems: ["digestive"],
    steps: [
      { keys: ["esophagus"], hint: "Empieza por el esófago, detrás de la tráquea.", view: "left" },
      { keys: ["stomach"], hint: "El estómago ocupa la parte superior izquierda del abdomen.", view: "anterior" },
      { keys: ["duodenum", "pancreas"], hint: "El duodeno rodea la cabeza del páncreas.", view: "anterior" },
      { keys: ["liver", "gallbladder"], hint: "Glándulas anexas: hígado y vesícula biliar.", view: "anterior" },
      { keys: ["jejunum", "colon", "appendix"], hint: "Intestino delgado y grueso; localiza el apéndice.", view: "anterior" },
      { keys: ["rectum"], hint: "Termina en el recto, en la pelvis.", view: "right" },
    ],
  },
  {
    id: "brain",
    title: "Encéfalo y tronco del encéfalo",
    description: "Estructuras del sistema nervioso central incluidas en el modelo.",
    systems: ["nervous"],
    steps: [
      { keys: ["precentral gyrus", "postcentral gyrus"], hint: "En la superficie cerebral, a ambos lados del surco central.", view: "superior" },
      { keys: ["corpus callosum"], hint: "El cuerpo calloso une ambos hemisferios.", view: "right" },
      { keys: ["thalamus", "hypothalamus"], hint: "Diencéfalo: tálamo e hipotálamo.", view: "right" },
      { keys: ["midbrain", "pons", "medulla oblongata"], hint: "Tronco del encéfalo de arriba abajo.", view: "right" },
      { keys: ["cerebellum"], hint: "El cerebelo, detrás del tronco del encéfalo.", view: "posterior" },
      { keys: ["optic nerve", "optic chiasm", "optic tract"], hint: "Vía óptica: nervio, quiasma y cintilla.", view: "inferior" },
    ],
  },
];

export const TOUR_BY_ID = Object.fromEntries(TOURS.map((t) => [t.id, t]));
