// Esquemas SVG originales de NeuroLab. Coordenadas en viewBox 400×320 (o el indicado por vista).
// Son ESQUEMAS FUNCIONALES SIMPLIFICADOS: no reproducen la morfología exacta ni equivalen a neuroimagen.

export type Fill =
  | 'lobe-1' | 'lobe-2' | 'lobe-3' | 'lobe-4' | 'lobe-5'
  | 'cortex' | 'white' | 'nucleus' | 'nucleus-2' | 'nucleus-3'
  | 'ventricle' | 'brainstem' | 'cerebellum' | 'area';

export interface Shape {
  id: string;
  label: string;
  ficha?: string;
  layer: string;
  fill?: Fill;
  /** Trazado de relleno (comandos absolutos M/L/Q/C/Z). */
  d?: string;
  ellipse?: [number, number, number, number];
  /** Estructura lineal (surco, nervio): se dibuja con trazo. */
  line?: { d: string; width: number; cls: string; dash?: string };
  lx: number;
  ly: number;
  side?: 'izq' | 'der';
  /** Etiqueta corta para el esquema (opcional). */
  short?: string;
}

export interface Layer {
  id: string;
  label: string;
}

export interface View {
  id: string;
  title: string;
  plane: 'sagital' | 'axial' | 'coronal' | 'lateral' | 'ventral' | 'transversal';
  viewBox: string;
  orientation: { top?: string; bottom?: string; left?: string; right?: string };
  note: string;
  layers: Layer[];
  shapes: Shape[];
}

// ——— Utilidades de simetría (convención radiológica: el lado DERECHO del paciente a la IZQUIERDA del observador) ———
export function mirrorPath(d: string, W = 400): string {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? [];
  let out = '';
  let isX = true;
  for (const t of tokens) {
    if (/[A-Za-z]/.test(t)) {
      out += (out ? ' ' : '') + t;
      isX = true;
      continue;
    }
    const n = parseFloat(t);
    out += ' ' + (isX ? +(W - n).toFixed(2) : n);
    isX = !isX;
  }
  return out.trim();
}

function mirror(shapes: Shape[], W = 400): Shape[] {
  const out: Shape[] = [];
  for (const s of shapes) {
    const left: Shape = { ...s, id: s.id + '-der', side: 'der', label: s.label + ' (der.)' };
    const right: Shape = {
      ...s,
      id: s.id + '-izq',
      side: 'izq',
      label: s.label + ' (izq.)',
      d: s.d ? mirrorPath(s.d, W) : undefined,
      ellipse: s.ellipse ? [W - s.ellipse[0], s.ellipse[1], s.ellipse[2], s.ellipse[3]] : undefined,
      line: s.line ? { ...s.line, d: mirrorPath(s.line.d, W) } : undefined,
      lx: W - s.lx,
    };
    out.push(left, right);
  }
  return out;
}

// ——— 1. Vista lateral del hemisferio izquierdo (anterior a la izquierda) ———
const LATERAL: View = {
  id: 'lateral',
  title: 'Vista lateral (hemisferio izquierdo)',
  plane: 'lateral',
  viewBox: '0 0 400 320',
  orientation: { left: 'Anterior', right: 'Posterior', top: 'Superior', bottom: 'Inferior' },
  note: 'Hemisferio izquierdo visto desde la izquierda. Áreas funcionales aproximadas.',
  layers: [
    { id: 'lobulos', label: 'Lóbulos' },
    { id: 'giros', label: 'Giros primarios' },
    { id: 'areas', label: 'Áreas funcionales' },
    { id: 'surcos', label: 'Surcos' },
    { id: 'infra', label: 'Cerebelo y tronco' },
  ],
  shapes: [
    { id: 'cerebelo', label: 'Cerebelo', ficha: 'snc.cerebelo', layer: 'infra', fill: 'cerebellum', ellipse: [300, 262, 50, 26], lx: 318, ly: 272 },
    { id: 'tronco', label: 'Tronco encefálico', ficha: 'snc.tronco', layer: 'infra', fill: 'brainstem', d: 'M 222 240 L 252 240 L 249 316 L 229 316 Z', lx: 238, ly: 300 },
    { id: 'frontal', label: 'Lóbulo frontal', ficha: 'snc.lobulo-frontal', layer: 'lobulos', fill: 'lobe-1', d: 'M 55 170 L 62 130 L 85 95 L 120 68 L 160 52 L 200 46 L 215 45 L 180 184 L 120 200 L 95 205 L 70 195 Z', lx: 120, ly: 98 },
    { id: 'parietal', label: 'Lóbulo parietal', ficha: 'snc.lobulo-parietal', layer: 'lobulos', fill: 'lobe-2', d: 'M 215 45 L 250 48 L 290 60 L 297 170 L 270 165 L 180 184 Z', lx: 255, ly: 105 },
    { id: 'occipital', label: 'Lóbulo occipital', ficha: 'snc.lobulo-occipital', layer: 'lobulos', fill: 'lobe-4', d: 'M 290 60 L 325 85 L 348 120 L 358 160 L 350 195 L 330 218 L 300 232 L 297 170 Z', lx: 325, ly: 150 },
    { id: 'temporal', label: 'Lóbulo temporal', ficha: 'snc.lobulo-temporal', layer: 'lobulos', fill: 'lobe-3', d: 'M 120 200 L 180 184 L 270 165 L 297 170 L 300 232 L 260 248 L 215 258 L 170 258 L 135 250 L 112 232 L 108 215 Z', lx: 200, ly: 230 },
    { id: 'precentral', short: 'M1', label: 'Giro precentral (M1)', ficha: 'snc.giro-precentral', layer: 'giros', fill: 'nucleus-2', d: 'M 196 46 L 215 45 L 180 184 L 162 190 Z', lx: 188, ly: 110 },
    { id: 'poscentral', short: 'S1', label: 'Giro poscentral (S1)', ficha: 'snc.giro-poscentral', layer: 'giros', fill: 'nucleus', d: 'M 215 45 L 234 47 L 199 181 L 180 184 Z', lx: 209, ly: 110 },
    { id: 'prefrontal', short: 'Prefrontal', label: 'Corteza prefrontal', ficha: 'af.prefrontal', layer: 'areas', fill: 'area', ellipse: [100, 140, 30, 32], lx: 100, ly: 146 },
    { id: 'broca', short: 'Broca', label: 'Área de Broca', ficha: 'af.broca', layer: 'areas', fill: 'area', ellipse: [138, 184, 16, 10], lx: 138, ly: 187 },
    { id: 'wernicke', short: 'Wernicke', label: 'Área de Wernicke', ficha: 'af.wernicke', layer: 'areas', fill: 'area', ellipse: [262, 182, 18, 9], lx: 266, ly: 185 },
    { id: 'a1', short: 'A1', label: 'Corteza auditiva primaria', ficha: 'af.a1', layer: 'areas', fill: 'area', ellipse: [214, 188, 13, 5], lx: 214, ly: 202 },
    { id: 'v1', short: 'V1', label: 'Corteza visual primaria (polo)', ficha: 'af.v1', layer: 'areas', fill: 'area', ellipse: [349, 165, 8, 18], lx: 349, ly: 196 },
    { id: 'surco-central', label: 'Surco central', ficha: 'snc.surco-central', layer: 'surcos', line: { d: 'M 215 45 L 180 184', width: 2.2, cls: 's-sulcus' }, lx: 222, ly: 38 },
    { id: 'surco-lateral', label: 'Surco lateral', ficha: 'snc.surco-lateral', layer: 'surcos', line: { d: 'M 120 200 L 180 184 L 270 165', width: 2.2, cls: 's-sulcus' }, lx: 246, ly: 158 },
  ],
};

// ——— 2. Corte mediosagital (anterior a la izquierda) ———
const SAGITAL: View = {
  id: 'sagital',
  title: 'Corte mediosagital',
  plane: 'sagital',
  viewBox: '0 0 400 320',
  orientation: { left: 'Anterior', right: 'Posterior', top: 'Superior', bottom: 'Inferior' },
  note: 'Cara medial del hemisferio derecho y estructuras de la línea media.',
  layers: [
    { id: 'corteza', label: 'Corteza medial' },
    { id: 'blanca', label: 'Sustancia blanca' },
    { id: 'diencefalo', label: 'Diencéfalo' },
    { id: 'ventriculos', label: 'Ventrículos' },
    { id: 'infra', label: 'Tronco y cerebelo' },
  ],
  shapes: [
    { id: 'frontal-m', label: 'Lóbulo frontal (cara medial)', ficha: 'snc.lobulo-frontal', layer: 'corteza', fill: 'lobe-1', d: 'M 55 170 L 62 130 L 85 95 L 120 68 L 160 52 L 205 46 L 205 92 L 140 110 L 110 140 L 112 190 L 95 205 L 70 195 Z', lx: 92, ly: 125 },
    { id: 'parietal-m', label: 'Precúneo (lóbulo parietal)', ficha: 'snc.lobulo-parietal', layer: 'corteza', fill: 'lobe-2', d: 'M 205 46 L 250 48 L 300 64 L 296 128 L 270 118 L 235 100 L 205 92 Z', lx: 252, ly: 76 },
    { id: 'occipital-m', label: 'Lóbulo occipital (cara medial)', ficha: 'snc.lobulo-occipital', layer: 'corteza', fill: 'lobe-4', d: 'M 300 64 L 325 85 L 348 120 L 358 160 L 350 195 L 330 212 L 310 200 L 296 128 Z', lx: 330, ly: 112 },
    { id: 'v1-m', short: 'V1 (calcarino)', label: 'Corteza visual primaria (surco calcarino)', ficha: 'af.v1', layer: 'corteza', fill: 'area', d: 'M 302 166 L 352 176 L 352 186 L 302 176 Z', lx: 322, ly: 160 },
    { id: 'paracentral', short: 'Lobulillo paracentral', label: 'Lobulillo paracentral (pierna, M1/S1)', ficha: 'snc.giro-precentral', layer: 'corteza', fill: 'nucleus-2', ellipse: [206, 58, 18, 10], lx: 206, ly: 40 },
    { id: 'cingulado', label: 'Giro cingulado', ficha: 'snc.giro-cingulado', layer: 'corteza', fill: 'lobe-5', d: 'M 112 168 Q 108 108 200 98 Q 292 100 292 150 L 278 152 Q 276 114 200 112 Q 126 120 126 168 Z', lx: 200, ly: 104 },
    { id: 'cuerpo-calloso', label: 'Cuerpo calloso', ficha: 'snc.cuerpo-calloso', layer: 'blanca', fill: 'white', d: 'M 126 168 Q 126 120 200 114 Q 276 116 278 152 Q 282 166 268 166 Q 262 132 200 130 Q 146 132 142 168 Q 134 176 126 168 Z', lx: 200, ly: 124 },
    { id: 'fornix', label: 'Fórnix', ficha: 'snc.fornix', layer: 'blanca', line: { d: 'M 262 160 Q 240 140 200 142 Q 168 146 170 196', width: 3, cls: 's-nerve' }, lx: 228, ly: 148 },
    { id: 'talamo', short: 'Tálamo', label: 'Tálamo (pared del III ventrículo)', ficha: 'snc.talamo', layer: 'diencefalo', fill: 'nucleus', ellipse: [212, 172, 30, 17], lx: 214, ly: 175 },
    { id: 'hipotalamo', label: 'Hipotálamo', ficha: 'snc.hipotalamo', layer: 'diencefalo', fill: 'nucleus-3', d: 'M 166 186 L 196 188 L 190 206 L 172 212 L 162 200 Z', lx: 172, ly: 222 },
    { id: 'epitalamo', short: 'Pineal', label: 'Glándula pineal (epitálamo)', ficha: 'snc.epitalamo', layer: 'diencefalo', fill: 'nucleus-2', ellipse: [250, 182, 8, 5], lx: 262, ly: 192 },
    { id: 'iii', short: 'III', label: 'Tercer ventrículo', ficha: 'pro.ventriculo-iii', layer: 'ventriculos', fill: 'ventricle', d: 'M 180 156 L 198 154 L 196 190 L 176 186 Z', lx: 160, ly: 160 },
    { id: 'acueducto', label: 'Acueducto mesencefálico', ficha: 'pro.acueducto', layer: 'ventriculos', line: { d: 'M 236 196 L 252 226', width: 3, cls: 's-tract-a' }, lx: 270, ly: 214 },
    { id: 'iv', label: 'Cuarto ventrículo', ficha: 'pro.ventriculo-iv', layer: 'ventriculos', fill: 'ventricle', d: 'M 252 232 L 272 252 L 254 268 Z', lx: 282, ly: 236 },
    { id: 'mesencefalo', label: 'Mesencéfalo', ficha: 'snc.mesencefalo', layer: 'infra', fill: 'brainstem', d: 'M 206 196 L 248 196 L 254 228 L 214 230 Z', lx: 196, ly: 214 },
    { id: 'protuberancia', label: 'Protuberancia', ficha: 'snc.protuberancia', layer: 'infra', fill: 'brainstem', d: 'M 214 230 L 252 232 L 254 268 L 220 272 Q 196 252 214 230 Z', lx: 190, ly: 254 },
    { id: 'bulbo', label: 'Bulbo raquídeo', ficha: 'snc.bulbo', layer: 'infra', fill: 'brainstem', d: 'M 220 272 L 254 268 L 248 312 L 228 314 Z', lx: 214, ly: 300 },
    { id: 'cerebelo-m', label: 'Cerebelo (vermis)', ficha: 'snc.cerebelo', layer: 'infra', fill: 'cerebellum', d: 'M 272 252 Q 278 222 318 222 Q 352 226 352 258 Q 346 290 306 292 Q 270 286 254 268 Z', lx: 316, ly: 262 },
  ],
};

// ——— 3. Corte coronal a nivel del tálamo (vista anterior; convención radiológica) ———
const CORONAL_HALF: Shape[] = [
  { id: 'corteza', label: 'Corteza cerebral', ficha: 'snc.corteza', layer: 'corteza', fill: 'cortex', d: 'M 198 40 Q 120 36 76 90 Q 46 140 60 200 Q 70 246 112 264 Q 150 276 176 252 Q 190 236 198 232 Z', lx: 92, ly: 76 },
  { id: 'blanca', label: 'Sustancia blanca', ficha: 'snc.sustancia-blanca', layer: 'blanca', fill: 'white', d: 'M 198 56 Q 130 52 92 98 Q 66 144 78 196 Q 86 236 118 250 Q 150 258 172 238 Q 188 224 198 220 Z', lx: 104, ly: 110 },
  { id: 'insula', label: 'Ínsula', ficha: 'snc.insula', layer: 'corteza', fill: 'cortex', d: 'M 84 140 L 96 138 L 98 196 L 86 198 Z', lx: 72, ly: 170 },
  { id: 'putamen', label: 'Putamen', ficha: 'snc.putamen', layer: 'nucleos', fill: 'nucleus', ellipse: [122, 165, 13, 26], lx: 120, ly: 166 },
  { id: 'palido', label: 'Globo pálido', ficha: 'snc.globo-palido', layer: 'nucleos', fill: 'nucleus-3', ellipse: [140, 170, 7, 17], lx: 142, ly: 206 },
  { id: 'capsula', label: 'Cápsula interna', ficha: 'snc.capsula-interna', layer: 'blanca', line: { d: 'M 150 118 L 158 156 L 160 200', width: 7, cls: 's-tract-d' }, lx: 150, ly: 110 },
  { id: 'caudado', label: 'Núcleo caudado', ficha: 'snc.caudado', layer: 'nucleos', fill: 'nucleus-2', ellipse: [166, 130, 10, 13], lx: 166, ly: 134 },
  { id: 'ventriculo-lateral', label: 'Ventrículo lateral', ficha: 'pro.ventriculos-laterales', layer: 'ventriculos', fill: 'ventricle', d: 'M 178 118 Q 188 114 196 118 L 196 140 Q 186 144 176 136 Z', lx: 186, ly: 152 },
  { id: 'talamo', label: 'Tálamo', ficha: 'snc.talamo', layer: 'nucleos', fill: 'nucleus', ellipse: [182, 180, 14, 22], lx: 180, ly: 182 },
  { id: 'hipocampo', label: 'Hipocampo', ficha: 'snc.hipocampo', layer: 'nucleos', fill: 'nucleus-3', ellipse: [150, 236, 12, 7], lx: 140, ly: 226 },
];
const CORONAL: View = {
  id: 'coronal',
  title: 'Corte coronal (nivel del tálamo)',
  plane: 'coronal',
  viewBox: '0 0 400 320',
  orientation: { top: 'Superior', bottom: 'Inferior', left: 'Derecha del paciente', right: 'Izquierda del paciente' },
  note: 'Vista desde delante, convención radiológica: el lado derecho del paciente aparece a la izquierda.',
  layers: [
    { id: 'corteza', label: 'Corteza' },
    { id: 'blanca', label: 'Sustancia blanca' },
    { id: 'nucleos', label: 'Núcleos profundos' },
    { id: 'ventriculos', label: 'Ventrículos' },
  ],
  shapes: [
    ...mirror(CORONAL_HALF),
    { id: 'cuerpo-calloso', label: 'Cuerpo calloso', ficha: 'snc.cuerpo-calloso', layer: 'blanca', fill: 'white', d: 'M 160 108 Q 200 96 240 108 L 238 116 Q 200 106 162 116 Z', lx: 200, ly: 94 },
    { id: 'iii', label: 'Tercer ventrículo', ficha: 'pro.ventriculo-iii', layer: 'ventriculos', fill: 'ventricle', d: 'M 197 158 L 203 158 L 203 206 L 197 206 Z', lx: 200, ly: 222 },
  ],
};

// ——— 4. Corte axial a nivel de los núcleos basales (anterior arriba; convención radiológica) ———
const AXIAL_HALF: Shape[] = [
  { id: 'corteza', label: 'Corteza cerebral', ficha: 'snc.corteza', layer: 'corteza', fill: 'cortex', d: 'M 198 18 Q 110 20 74 90 Q 52 150 66 214 Q 84 280 150 304 Q 180 312 198 310 Z', lx: 92, ly: 64 },
  { id: 'blanca', label: 'Sustancia blanca', ficha: 'snc.sustancia-blanca', layer: 'blanca', fill: 'white', d: 'M 198 34 Q 120 36 90 96 Q 70 150 82 210 Q 98 268 152 288 Q 180 296 198 294 Z', lx: 110, ly: 98 },
  { id: 'insula', label: 'Ínsula', ficha: 'snc.insula', layer: 'corteza', fill: 'cortex', d: 'M 100 120 L 110 118 L 112 186 L 102 188 Z', lx: 86, ly: 154 },
  { id: 'putamen', label: 'Putamen', ficha: 'snc.putamen', layer: 'nucleos', fill: 'nucleus', ellipse: [133, 152, 13, 32], lx: 132, ly: 152 },
  { id: 'palido', label: 'Globo pálido', ficha: 'snc.globo-palido', layer: 'nucleos', fill: 'nucleus-3', ellipse: [151, 152, 6, 20], lx: 150, ly: 186 },
  { id: 'capsula', label: 'Cápsula interna', ficha: 'snc.capsula-interna', layer: 'blanca', line: { d: 'M 155 104 L 170 146 L 160 204', width: 7, cls: 's-tract-d' }, lx: 150, ly: 96 },
  { id: 'caudado', label: 'Cabeza del núcleo caudado', ficha: 'snc.caudado', layer: 'nucleos', fill: 'nucleus-2', ellipse: [178, 118, 9, 15], lx: 172, ly: 120 },
  { id: 'asta-frontal', label: 'Asta frontal del ventrículo lateral', ficha: 'pro.ventriculos-laterales', layer: 'ventriculos', fill: 'ventricle', d: 'M 188 100 Q 196 98 198 102 L 198 136 Q 192 138 188 132 Z', lx: 182, ly: 92 },
  { id: 'talamo', label: 'Tálamo', ficha: 'snc.talamo', layer: 'nucleos', fill: 'nucleus', ellipse: [184, 182, 13, 21], lx: 182, ly: 184 },
  { id: 'atrio', label: 'Atrio del ventrículo lateral', ficha: 'pro.ventriculos-laterales', layer: 'ventriculos', fill: 'ventricle', d: 'M 168 230 Q 180 226 186 236 L 178 258 Q 166 254 164 244 Z', lx: 160, ly: 270 },
];
const AXIAL: View = {
  id: 'axial',
  title: 'Corte axial (nivel de núcleos basales)',
  plane: 'axial',
  viewBox: '0 0 400 320',
  orientation: { top: 'Anterior', bottom: 'Posterior', left: 'Derecha del paciente', right: 'Izquierda del paciente' },
  note: 'Visto desde abajo (convención radiológica): el lado derecho del paciente aparece a la izquierda.',
  layers: [
    { id: 'corteza', label: 'Corteza' },
    { id: 'blanca', label: 'Sustancia blanca' },
    { id: 'nucleos', label: 'Núcleos profundos' },
    { id: 'ventriculos', label: 'Ventrículos' },
  ],
  shapes: [
    ...mirror(AXIAL_HALF),
    { id: 'rodilla-cc', label: 'Rodilla del cuerpo calloso', ficha: 'snc.cuerpo-calloso', layer: 'blanca', fill: 'white', d: 'M 178 86 Q 200 78 222 86 L 218 96 Q 200 90 182 96 Z', lx: 200, ly: 76 },
    { id: 'esplenio-cc', label: 'Esplenio del cuerpo calloso', ficha: 'snc.cuerpo-calloso', layer: 'blanca', fill: 'white', d: 'M 176 222 Q 200 214 224 222 L 222 234 Q 200 228 178 234 Z', lx: 200, ly: 246 },
    { id: 'iii', label: 'Tercer ventrículo', ficha: 'pro.ventriculo-iii', layer: 'ventriculos', fill: 'ventricle', d: 'M 197 160 L 203 160 L 203 204 L 197 204 Z', lx: 200, ly: 152 },
  ],
};

// ——— 5. Corte transversal de la médula (posterior arriba; convención radiológica izquierda-derecha) ———
const CORD_HALF: Shape[] = [
  { id: 'grácil', label: 'Fascículo grácil', ficha: 'via.columna-dorsal-lemnisco-medial', layer: 'ascendentes', fill: 'nucleus', d: 'M 198 62 L 198 140 L 186 136 L 180 66 Z', lx: 188, ly: 52 },
  { id: 'cuneiforme', label: 'Fascículo cuneiforme (≥T6)', ficha: 'via.columna-dorsal-lemnisco-medial', layer: 'ascendentes', fill: 'nucleus-3', d: 'M 180 66 L 186 136 L 170 132 L 150 78 Z', lx: 150, ly: 66 },
  { id: 'cel', label: 'Corticoespinal lateral', ficha: 'via.corticoespinal-lateral', layer: 'descendentes', fill: 'nucleus-2', ellipse: [128, 150, 18, 22], lx: 118, ly: 150 },
  { id: 'ecp', label: 'Espinocerebeloso posterior', ficha: 'via.espinocerebelosa-posterior', layer: 'ascendentes', fill: 'area', d: 'M 108 112 Q 98 140 100 166 L 108 166 Q 108 140 116 116 Z', lx: 82, ly: 120 },
  { id: 'eca', label: 'Espinocerebeloso anterior', ficha: 'via.espinocerebelosa-anterior', layer: 'ascendentes', fill: 'area', d: 'M 100 172 Q 102 200 116 220 L 122 214 Q 110 196 108 172 Z', lx: 80, ly: 206 },
  { id: 'et', label: 'Espinotalámico (anterolateral)', ficha: 'via.espinotalamica', layer: 'ascendentes', fill: 'lobe-1', ellipse: [140, 210, 16, 13], lx: 136, ly: 236 },
  { id: 'cea', label: 'Corticoespinal anterior', ficha: 'via.corticoespinal-anterior', layer: 'descendentes', fill: 'nucleus-2', ellipse: [188, 238, 8, 14], lx: 176, ly: 266 },
  { id: 'gris', label: 'Sustancia gris (astas)', ficha: 'snc.sustancia-gris-medular', layer: 'gris', fill: 'cortex', d: 'M 198 150 L 190 150 L 178 100 L 166 96 L 172 110 L 184 156 L 170 180 L 150 200 L 156 218 L 184 196 L 198 194 Z', lx: 150, ly: 190 },
];
const CORD: View = {
  id: 'medula',
  title: 'Corte transversal de la médula (cervical)',
  plane: 'transversal',
  viewBox: '0 0 400 320',
  orientation: { top: 'Posterior (dorsal)', bottom: 'Anterior (ventral)', left: 'Derecha del paciente', right: 'Izquierda del paciente' },
  note: 'Posición aproximada de los principales tractos a nivel cervical. En realidad los límites entre tractos no son nítidos.',
  layers: [
    { id: 'gris', label: 'Sustancia gris' },
    { id: 'ascendentes', label: 'Tractos ascendentes' },
    { id: 'descendentes', label: 'Tractos descendentes' },
  ],
  shapes: [
    { id: 'contorno', label: 'Médula espinal', ficha: 'snc.medula-espinal', layer: 'gris', fill: 'white', d: 'M 200 52 Q 280 52 300 150 Q 304 240 200 268 Q 96 240 100 150 Q 120 52 200 52 Z', lx: 200, ly: 290 },
    ...mirror(CORD_HALF),
    { id: 'canal', label: 'Canal central', ficha: 'snc.medula-espinal', layer: 'gris', fill: 'ventricle', ellipse: [200, 172, 3, 3], lx: 200, ly: 166 },
  ],
};

export const VIEWS: View[] = [LATERAL, SAGITAL, CORONAL, AXIAL, CORD];
export const viewById = new Map(VIEWS.map((v) => [v.id, v]));

// ——— Tronco encefálico, vista ventral, con emergencia de pares craneales (viewBox 400×360) ———
export interface NerveShape {
  roman: string;
  ficha: string;
  d: string; // trazado del nervio derecho del paciente (izquierda del observador)
  lx: number;
  ly: number;
  dorsal?: boolean;
}

export const BRAINSTEM_OUTLINE = {
  hemispheresBase: 'M 40 0 L 360 0 L 360 70 Q 300 60 262 82 L 138 82 Q 100 60 40 70 Z',
  midbrain: 'M 160 82 L 240 82 L 246 126 L 154 126 Z',
  pons: 'M 150 126 Q 200 116 250 126 Q 272 165 250 202 Q 200 212 150 202 Q 128 165 150 126 Z',
  medulla: 'M 168 204 L 232 204 L 224 292 L 176 292 Z',
  cord: 'M 176 292 L 224 292 L 220 360 L 180 360 Z',
  pyramidR: 'M 186 206 L 199 206 L 199 282 L 188 282 Z',
  oliveR: 'M 172 220 Q 166 236 174 256 Q 182 240 180 222 Z',
  chiasm: 'M 172 52 L 228 52 L 220 64 L 180 64 Z',
  infundibulum: 'M 196 64 L 204 64 L 202 76 L 198 76 Z',
  mamillary: [192, 90, 205, 90] as [number, number, number, number],
};

export const NERVES: NerveShape[] = [
  { roman: 'I', ficha: 'nc.I', d: 'M 178 50 L 168 26 Q 164 12 168 6', lx: 150, ly: 14 },
  { roman: 'II', ficha: 'nc.II', d: 'M 176 54 L 140 34', lx: 128, ly: 40 },
  { roman: 'III', ficha: 'nc.III', d: 'M 190 112 Q 170 112 132 100', lx: 116, ly: 98 },
  { roman: 'IV', ficha: 'nc.IV', d: 'M 156 122 Q 140 128 112 122', lx: 96, ly: 124, dorsal: true },
  { roman: 'V', ficha: 'nc.V', d: 'M 146 160 L 96 156', lx: 80, ly: 156 },
  { roman: 'VI', ficha: 'nc.VI', d: 'M 192 204 Q 186 190 176 168', lx: 172, ly: 160 },
  { roman: 'VII', ficha: 'nc.VII', d: 'M 160 202 Q 140 196 106 190', lx: 90, ly: 188 },
  { roman: 'VIII', ficha: 'nc.VIII', d: 'M 156 208 Q 136 210 104 210', lx: 84, ly: 212 },
  { roman: 'IX', ficha: 'nc.IX', d: 'M 170 226 Q 150 230 120 234', lx: 104, ly: 236 },
  { roman: 'X', ficha: 'nc.X', d: 'M 170 238 Q 150 246 118 254 M 170 244 Q 152 250 120 258', lx: 102, ly: 258 },
  { roman: 'XI', ficha: 'nc.XI', d: 'M 178 340 Q 162 310 150 290 Q 136 272 122 274', lx: 104, ly: 282 },
  { roman: 'XII', ficha: 'nc.XII', d: 'M 184 244 Q 172 260 150 278 M 184 252 Q 172 266 152 282', lx: 140, ly: 300 },
];
