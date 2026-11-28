/**
 * Inventario de cobertura del temario: esperado / implementado / verificado / pendiente.
 * "Implementado" se comprueba automáticamente (las referencias existen en el contenido).
 * "Verificado" significa cubierto por una validación automática o prueba e2e, NO revisión experta.
 */
import { FICHA_BY_ID, LECCIONES, CASOS } from './index';

export interface CoverageItem {
  area: string;
  tema: string;
  refs: string[]; // ficha:<id> | leccion:<id> | lab:<id> | caso:<id> | diagrama:<id>
  verificacion?: string; // id de validación o prueba que lo cubre
  pendiente?: string;
}

const LABS = ['ventilacion', 'espirometria', 'difusion', 'transporte', 'vq', 'acidobase'];
const DIAGS = ['atlas-anterior', 'vias-superiores', 'laringe', 'arbol-bronquial', 'segmentos', 'hilio', 'pleura', 'mecanica', 'acino', 'barrera', 'circulaciones', 'control'];

export const COVERAGE: CoverageItem[] = [
  { area: 'Vías respiratorias', tema: 'Nariz y cavidades nasales', refs: ['ficha:nariz', 'ficha:cavidad-nasal', 'ficha:cornetes-nasales', 'diagrama:vias-superiores', 'leccion:l-vias-superiores'] },
  { area: 'Vías respiratorias', tema: 'Senos paranasales', refs: ['ficha:senos-paranasales', 'diagrama:vias-superiores'] },
  { area: 'Vías respiratorias', tema: 'Faringe', refs: ['ficha:faringe', 'diagrama:vias-superiores'] },
  { area: 'Vías respiratorias', tema: 'Laringe, cartílagos y pliegues vocales', refs: ['ficha:laringe', 'ficha:cartilago-tiroides', 'ficha:cartilago-cricoides', 'ficha:epiglotis', 'ficha:cartilagos-aritenoides', 'ficha:pliegues-vocales', 'diagrama:laringe', 'leccion:l-laringe-avanzada'] },
  { area: 'Vías respiratorias', tema: 'Tráquea y carina', refs: ['ficha:traquea', 'ficha:carina', 'leccion:l-arbol-bronquial'] },
  { area: 'Vías respiratorias', tema: 'Árbol bronquial (principales, lobares, segmentarios)', refs: ['ficha:bronq-principal-d', 'ficha:bronq-principal-i', 'ficha:bronq-lobar-sup-d', 'ficha:bronq-seg-d-1', 'diagrama:arbol-bronquial'], verificacion: 'arbol-*' },
  { area: 'Vías respiratorias', tema: 'Bronquiolos y zona respiratoria', refs: ['ficha:bronquiolos', 'ficha:bronquiolo-terminal', 'ficha:bronquiolo-respiratorio', 'ficha:conductos-alveolares', 'diagrama:acino'] },
  { area: 'Pulmones y tórax', tema: 'Lóbulos y cisuras', refs: ['ficha:pulmon-derecho', 'ficha:pulmon-izquierdo', 'ficha:lobulo-medio', 'ficha:cisura-horizontal', 'ficha:cisura-oblicua-i', 'diagrama:atlas-anterior', 'leccion:l-pulmones-lobulos'], verificacion: 'lobulos-*, cisuras-*' },
  { area: 'Pulmones y tórax', tema: 'Segmentos broncopulmonares y variantes', refs: ['ficha:seg-d-1', 'ficha:seg-i-1-2', 'ficha:seg-i-7-8', 'diagrama:segmentos', 'leccion:l-segmentos'], verificacion: 'seg-*' },
  { area: 'Pulmones y tórax', tema: 'Hilio y raíces', refs: ['ficha:hilio-pulmonar', 'ficha:raiz-pulmonar', 'ficha:ligamento-pulmonar', 'diagrama:hilio', 'leccion:l-hilio-circulaciones'], verificacion: 'hilio-*' },
  { area: 'Pulmones y tórax', tema: 'Pleuras y cavidad pleural', refs: ['ficha:pleura-visceral', 'ficha:pleura-parietal', 'ficha:cavidad-pleural', 'ficha:receso-costodiafragmatico', 'ficha:receso-costomediastinico', 'diagrama:pleura'] },
  { area: 'Pulmones y tórax', tema: 'Diafragma y músculos intercostales', refs: ['ficha:diafragma', 'ficha:intercostales-externos', 'ficha:intercostales-internos', 'ficha:musculos-accesorios', 'ficha:musculos-espiratorios', 'diagrama:mecanica', 'lab:ventilacion'] },
  { area: 'Pulmones y tórax', tema: 'Irrigación pulmonar y bronquial', refs: ['ficha:tronco-pulmonar', 'ficha:arteria-pulmonar-d', 'ficha:venas-pulmonares-d', 'ficha:arterias-bronquiales', 'ficha:venas-bronquiales', 'diagrama:circulaciones'], verificacion: 'circulaciones' },
  { area: 'Pulmones y tórax', tema: 'Drenaje linfático', refs: ['ficha:ganglios-broncopulmonares', 'ficha:ganglios-traqueobronquiales'] },
  { area: 'Pulmones y tórax', tema: 'Inervación', refs: ['ficha:plexo-pulmonar', 'ficha:nervio-vago', 'ficha:nervio-frenico'] },
  { area: 'Microanatomía y fisiología', tema: 'Epitelios respiratorios', refs: ['ficha:epitelio-respiratorio', 'leccion:l-histologia'], pendiente: 'Sin microfotografías reales (solo esquemas propios y enlace externo).' },
  { area: 'Microanatomía y fisiología', tema: 'Neumocitos I y II, surfactante, barrera alveolocapilar', refs: ['ficha:neumocito-1', 'ficha:neumocito-2', 'ficha:surfactante', 'ficha:barrera-alveolocapilar', 'diagrama:barrera'] },
  { area: 'Microanatomía y fisiología', tema: 'Ventilación, presiones y distensibilidad', refs: ['leccion:l-mecanica', 'lab:ventilacion'] },
  { area: 'Microanatomía y fisiología', tema: 'Volúmenes y capacidades', refs: ['leccion:l-volumenes', 'lab:espirometria'], verificacion: 'vol-*, cv-vs-vr' },
  { area: 'Microanatomía y fisiología', tema: 'Difusión', refs: ['leccion:l-intercambio', 'lab:difusion'] },
  { area: 'Microanatomía y fisiología', tema: 'Perfusión y relación V/Q', refs: ['leccion:l-intercambio', 'lab:vq'], verificacion: 'vq-*' },
  { area: 'Microanatomía y fisiología', tema: 'Transporte de O2 y CO2', refs: ['leccion:l-transporte', 'lab:transporte'], verificacion: 'hb-*, cao2, co2-fracciones' },
  { area: 'Microanatomía y fisiología', tema: 'Control respiratorio', refs: ['ficha:centros-respiratorios', 'ficha:quimiorreceptores', 'diagrama:control', 'leccion:l-control-acidobase'] },
  { area: 'Microanatomía y fisiología', tema: 'Ácido–base', refs: ['lab:acidobase', 'leccion:l-control-acidobase'], verificacion: 'hh' },
  { area: 'Desarrollo y clínica', tema: 'Desarrollo del árbol respiratorio y maduración alveolar', refs: ['leccion:l-desarrollo'], pendiente: 'Sin diagrama específico de las fases del desarrollo.' },
  { area: 'Desarrollo y clínica', tema: 'Asma', refs: ['caso:c-asma', 'leccion:l-clinica'] },
  { area: 'Desarrollo y clínica', tema: 'Neumonía', refs: ['caso:c-neumonia', 'leccion:l-clinica'] },
  { area: 'Desarrollo y clínica', tema: 'EPOC', refs: ['caso:c-epoc', 'leccion:l-clinica'] },
  { area: 'Desarrollo y clínica', tema: 'Neumotórax', refs: ['caso:c-neumotorax', 'lab:ventilacion'] },
  { area: 'Desarrollo y clínica', tema: 'Alteraciones de ventilación/perfusión', refs: ['caso:c-tep', 'lab:vq'] },
  { area: 'Atlas 3D', tema: 'Modelo 3D con lóbulos, segmentos, cisuras, bronquios, vasos y diafragma', refs: [], verificacion: 'modelo-*', pendiente: 'Modelo esquemático procedural; no hay mallas anatómicas reales importadas (BodyParts3D/Z-Anatomy pendientes).' },
  { area: 'Revisión', tema: 'Revisión experta del contenido', refs: [], pendiente: 'Ninguna ficha ha sido revisada por un experto; todas están marcadas como borrador.' },
];

export function refExists(ref: string): boolean {
  const [k, id] = ref.split(':');
  switch (k) {
    case 'ficha': return FICHA_BY_ID.has(id);
    case 'leccion': return LECCIONES.some((l) => l.id === id);
    case 'caso': return CASOS.some((c) => c.id === id);
    case 'lab': return LABS.includes(id);
    case 'diagrama': return DIAGS.includes(id);
    default: return false;
  }
}
