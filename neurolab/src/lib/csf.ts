// Modelo educativo del recorrido del LCR y de la hidrocefalia por obstrucción.
export type CsfNode =
  | 'plexo'
  | 'lateral-izq'
  | 'lateral-der'
  | 'monro-izq'
  | 'monro-der'
  | 'iii'
  | 'acueducto'
  | 'iv'
  | 'aperturas'
  | 'subaracnoideo'
  | 'granulaciones'
  | 'seno';

export interface CsfStep {
  id: CsfNode;
  label: string;
  detail: string;
}

export const CSF_PATH: CsfStep[] = [
  { id: 'plexo', label: 'Plexos coroideos', detail: 'Producción de ~500 mL/día, sobre todo en los ventrículos laterales.' },
  { id: 'lateral-izq', label: 'Ventrículo lateral', detail: 'Asta frontal, cuerpo, atrio, astas occipital y temporal (uno por hemisferio).' },
  { id: 'monro-izq', label: 'Agujeros interventriculares (de Monro)', detail: 'Comunican cada ventrículo lateral con el III ventrículo.' },
  { id: 'iii', label: 'Tercer ventrículo', detail: 'Entre los dos tálamos; tiene plexo coroideo en el techo.' },
  { id: 'acueducto', label: 'Acueducto mesencefálico', detail: 'Punto más estrecho (1–2 mm) del sistema.' },
  { id: 'iv', label: 'Cuarto ventrículo', detail: 'Entre tronco y cerebelo; se continúa con el canal central.' },
  { id: 'aperturas', label: 'Aperturas media (Magendie) y laterales (Luschka)', detail: 'Salida al espacio subaracnoideo (cisterna magna y cisternas pontocerebelosas).' },
  { id: 'subaracnoideo', label: 'Espacio subaracnoideo y cisternas', detail: 'El LCR rodea encéfalo y médula.' },
  { id: 'granulaciones', label: 'Granulaciones aracnoideas', detail: 'Reabsorción hacia la sangre venosa.' },
  { id: 'seno', label: 'Seno sagital superior', detail: 'Drenaje venoso a las yugulares internas.' },
];

export type Obstruction = 'ninguna' | 'monro-izq' | 'monro-ambos' | 'acueducto' | 'aperturas' | 'granulaciones';

export interface HydroResult {
  dilated: ('lateral-izq' | 'lateral-der' | 'iii' | 'iv' | 'subaracnoideo')[];
  type: 'ninguna' | 'obstructiva' | 'comunicante';
  explanation: string;
}

export function hydrocephalus(o: Obstruction): HydroResult {
  switch (o) {
    case 'ninguna':
      return { dilated: [], type: 'ninguna', explanation: 'Flujo libre: producción y reabsorción equilibradas.' };
    case 'monro-izq':
      return { dilated: ['lateral-izq'], type: 'obstructiva', explanation: 'Solo se dilata el ventrículo lateral izquierdo: su único drenaje está bloqueado.' };
    case 'monro-ambos':
      return { dilated: ['lateral-izq', 'lateral-der'], type: 'obstructiva', explanation: 'Se dilatan ambos ventrículos laterales; III y IV normales (p. ej., quiste coloide del III ventrículo).' };
    case 'acueducto':
      return { dilated: ['lateral-izq', 'lateral-der', 'iii'], type: 'obstructiva', explanation: 'Se dilatan laterales y III; el IV es normal (estenosis del acueducto, tumor pineal o tectal).' };
    case 'aperturas':
      return { dilated: ['lateral-izq', 'lateral-der', 'iii', 'iv'], type: 'obstructiva', explanation: 'Se dilatan los cuatro ventrículos (p. ej., malformación de Dandy-Walker, tumor de fosa posterior).' };
    case 'granulaciones':
      return { dilated: ['lateral-izq', 'lateral-der', 'iii', 'iv', 'subaracnoideo'], type: 'comunicante', explanation: 'Fallo de reabsorción: todo el sistema se dilata y los ventrículos siguen comunicados con el espacio subaracnoideo (tras hemorragia subaracnoidea o meningitis).' };
  }
}
