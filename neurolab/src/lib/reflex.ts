// Modelo educativo del reflejo miotático rotuliano.
export interface ReflexConfig {
  afferentCut: boolean; // sección de la raíz posterior / fibra Ia
  efferentCut: boolean; // lesión de motoneurona α / raíz anterior / nervio
  umnLesion: boolean; // lesión de motoneurona superior crónica
  spinalShock: boolean; // fase aguda tras lesión medular
  interneuronBlock: boolean; // bloqueo de la interneurona inhibidora (p. ej., estricnina, didáctico)
}

export const REFLEX_STEPS = [
  { id: 'golpe', label: 'Percusión del tendón rotuliano', detail: 'Estira bruscamente el cuádriceps.' },
  { id: 'huso', label: 'Huso neuromuscular', detail: 'Las fibras intrafusales detectan el estiramiento.' },
  { id: 'ia', label: 'Fibra aferente Ia', detail: 'Soma en el ganglio de la raíz posterior (L2–L4); entra por la raíz posterior.' },
  { id: 'sinapsis', label: 'Sinapsis en el asta anterior', detail: 'Sinapsis excitadora directa (monosináptica) sobre la motoneurona α del cuádriceps.' },
  { id: 'alfa', label: 'Motoneurona α', detail: 'Su axón sale por la raíz anterior y el nervio femoral.' },
  { id: 'cuadriceps', label: 'Contracción del cuádriceps', detail: 'Extensión de la rodilla.' },
  { id: 'inter', label: 'Interneurona inhibidora', detail: 'Inhibición recíproca de la motoneurona de los isquiotibiales (antagonistas).' },
] as const;

export type ReflexGrade = 0 | 1 | 2 | 3 | 4;

export interface ReflexResult {
  grade: ReflexGrade; // 0 ausente, 1 disminuido, 2 normal, 3 vivo, 4 clonus
  label: string;
  antagonistRelaxes: boolean;
  explanation: string;
  brokenAt?: string;
}

export function evaluateReflex(c: ReflexConfig): ReflexResult {
  if (c.afferentCut) return { grade: 0, label: 'Arreflexia', antagonistRelaxes: false, brokenAt: 'ia', explanation: 'Sin aferencia no hay reflejo. Sin pérdida de fuerza voluntaria si la vía motora está intacta.' };
  if (c.efferentCut) return { grade: 0, label: 'Arreflexia con debilidad (motoneurona inferior)', antagonistRelaxes: true, brokenAt: 'alfa', explanation: 'Lesión de motoneurona inferior: arreflexia, hipotonía, atrofia y fasciculaciones con el tiempo.' };
  if (c.spinalShock) return { grade: 0, label: 'Arreflexia transitoria (shock medular)', antagonistRelaxes: true, explanation: 'En las primeras horas o semanas tras una lesión medular aguda puede haber flacidez y arreflexia por debajo de la lesión.' };
  if (c.umnLesion) return { grade: c.interneuronBlock ? 4 : 3, label: c.interneuronBlock ? 'Hiperreflexia con clonus' : 'Hiperreflexia', antagonistRelaxes: !c.interneuronBlock, explanation: 'La pérdida del control descendente inhibidor libera el arco segmentario: reflejos vivos, espasticidad, posible clonus y signo de Babinski.' };
  if (c.interneuronBlock) return { grade: 3, label: 'Respuesta exagerada con cocontracción', antagonistRelaxes: false, brokenAt: 'inter', explanation: 'Sin inhibición recíproca, agonista y antagonista se contraen a la vez (modelo didáctico).' };
  return { grade: 2, label: 'Normal (2+)', antagonistRelaxes: true, explanation: 'Arco íntegro con modulación descendente normal.' };
}
