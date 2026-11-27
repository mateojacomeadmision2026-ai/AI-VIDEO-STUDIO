// Catálogo de laboratorios interactivos (todos implementados; no hay entradas inertes).
export interface LabMeta {
  id: string;
  title: string;
  summary: string;
  keywords: string[];
  level: 'basico' | 'intermedio' | 'universitario';
}

export const LABS: LabMeta[] = [
  { id: 'cortes', title: 'Cortes axial, sagital y coronal', summary: 'Explora esquemas de cortes del encéfalo por capas, selecciona estructuras y abre su ficha.', keywords: ['corte', 'axial', 'sagital', 'coronal', 'plano', 'capas', 'atlas'], level: 'basico' },
  { id: 'lcr', title: 'Recorrido del LCR', summary: 'Sigue el líquido cefalorraquídeo paso a paso y simula obstrucciones para ver qué ventrículos se dilatan.', keywords: ['lcr', 'liquido', 'ventriculos', 'hidrocefalia', 'acueducto'], level: 'basico' },
  { id: 'pares', title: 'Pares craneales', summary: 'Vista ventral esquemática del tronco con la emergencia de los 12 pares; modo explorar y modo identificar.', keywords: ['pares', 'craneales', 'nervios', 'tronco', 'emergencia'], level: 'intermedio' },
  { id: 'reflejo', title: 'Arco reflejo', summary: 'Animación del reflejo rotuliano con inhibición recíproca y simulación de lesiones del arco y de la vía descendente.', keywords: ['reflejo', 'rotuliano', 'arco', 'huso', 'miotatico'], level: 'basico' },
  { id: 'potencial', title: 'Potencial de acción', summary: 'Simulador de Hodgkin-Huxley con gráfica, fármacos (TTX, TEA) y calculadora de Nernst/Goldman.', keywords: ['potencial', 'accion', 'hodgkin', 'huxley', 'nernst', 'goldman', 'membrana'], level: 'intermedio' },
  { id: 'sinapsis', title: 'Sinapsis química', summary: 'Secuencia de la transmisión sináptica con sumación y efecto de toxinas y fármacos.', keywords: ['sinapsis', 'neurotransmisor', 'acetilcolina', 'botulinica', 'curare', 'neostigmina'], level: 'intermedio' },
  { id: 'vias', title: 'Vías sensitivas y motoras', summary: 'Recorrido de las vías con sus decusaciones a través de los niveles del neuroeje.', keywords: ['vias', 'decusacion', 'corticoespinal', 'espinotalamica', 'lemnisco', 'columna dorsal'], level: 'universitario' },
  { id: 'lesiones', title: 'Localización educativa de lesiones', summary: 'Coloca una lesión y observa los déficits previstos, o marca hallazgos y obtén localizaciones compatibles.', keywords: ['lesion', 'localizacion', 'brown-sequard', 'wallenberg', 'weber', 'sindrome'], level: 'universitario' },
];
