// Motor EDUCATIVO de localización de lesiones. Las predicciones derivan de los niveles de decusación
// de src/data/tracts.json. Es un modelo simplificado (reglas de manual), no una herramienta clínica.
import { spinalNerves, tractById } from './content';
import type { Tract } from '../data/types';

export type Side = 'izq' | 'der';
export type FSide = Side | 'bil' | '-';
export type BodyRegion = 'cara' | 'ms' | 'tronco' | 'mi' | 'perine';

export type Domain =
  | 'motor-mns'
  | 'motor-mni'
  | 'epicritica'
  | 'termoalgesica'
  | 'facial-central'
  | 'facial-periferica'
  | 'cara-termoalgesica'
  | 'cara-epicritica'
  | 'par-III'
  | 'par-VI'
  | 'par-IX-X'
  | 'par-XII'
  | 'horner'
  | 'ataxia'
  | 'afasia'
  | 'negligencia'
  | 'vertigo'
  | 'esfinteres';

export const DOMAIN_LABEL: Record<Domain, string> = {
  'motor-mns': 'Debilidad de motoneurona superior (espasticidad, hiperreflexia, Babinski)',
  'motor-mni': 'Debilidad de motoneurona inferior (atrofia, hiporreflexia)',
  epicritica: 'Pérdida de tacto fino, vibración y propiocepción',
  termoalgesica: 'Pérdida de dolor y temperatura',
  'facial-central': 'Paresia facial inferior (frente respetada)',
  'facial-periferica': 'Parálisis facial de toda la hemicara',
  'cara-termoalgesica': 'Pérdida de dolor y temperatura facial',
  'cara-epicritica': 'Pérdida de sensibilidad facial',
  'par-III': 'Parálisis del III par (ptosis, ojo abajo-afuera, midriasis)',
  'par-VI': 'Parálisis del VI par (esotropía)',
  'par-IX-X': 'Disfagia y disfonía; úvula desviada al lado sano',
  'par-XII': 'Lengua desviada hacia el lado lesionado al protruir',
  horner: 'Síndrome de Horner (ptosis leve, miosis, anhidrosis)',
  ataxia: 'Ataxia / dismetría',
  afasia: 'Afasia',
  negligencia: 'Heminegligencia',
  vertigo: 'Vértigo y nistagmo',
  esfinteres: 'Disfunción esfinteriana',
};

export const REGION_LABEL: Record<BodyRegion, string> = {
  cara: 'cara',
  ms: 'miembro superior',
  tronco: 'tronco',
  mi: 'miembro inferior',
  perine: 'periné/esfínteres',
};

export interface Finding {
  domain: Domain;
  side: FSide;
  regions: BodyRegion[];
  text: string;
  /** Vía o estructura responsable y razonamiento. */
  because: string;
}

export type SiteId =
  | 'corteza-acm'
  | 'corteza-aca'
  | 'capsula-posterior'
  | 'talamo'
  | 'mesencefalo-ventral'
  | 'protuberancia-ventral'
  | 'bulbo-medial'
  | 'bulbo-lateral'
  | 'cerebelo'
  | 'medula-hemiseccion'
  | 'medula-completa'
  | 'medula-anterior'
  | 'medula-posterior'
  | 'siringomielia'
  | 'raiz'
  | 'nervio-facial'
  | 'nervio-oculomotor';

export interface Lesion {
  site: SiteId;
  side: Side;
  /** Segmento medular (C1..Co1) para lesiones medulares o radiculares. */
  segment?: string;
  /** Segmento final (siringomielia). */
  segmentTo?: string;
}

export interface SiteMeta {
  id: SiteId;
  label: string;
  needsSegment: boolean;
  needsRange?: boolean;
  bilateral?: boolean;
  group: 'Encéfalo' | 'Tronco y cerebelo' | 'Médula espinal' | 'Sistema periférico';
  eponym?: string;
}

export const SITES: SiteMeta[] = [
  { id: 'corteza-acm', label: 'Corteza frontoparietal lateral (territorio ACM)', needsSegment: false, group: 'Encéfalo' },
  { id: 'corteza-aca', label: 'Corteza paracentral medial (territorio ACA)', needsSegment: false, group: 'Encéfalo' },
  { id: 'capsula-posterior', label: 'Brazo posterior de la cápsula interna', needsSegment: false, group: 'Encéfalo', eponym: 'Hemiparesia motora pura (lacunar)' },
  { id: 'talamo', label: 'Tálamo (VPL/VPM)', needsSegment: false, group: 'Encéfalo', eponym: 'Síndrome sensitivo puro' },
  { id: 'mesencefalo-ventral', label: 'Mesencéfalo ventral (pie peduncular)', needsSegment: false, group: 'Tronco y cerebelo', eponym: 'Síndrome de Weber' },
  { id: 'protuberancia-ventral', label: 'Protuberancia ventral caudal', needsSegment: false, group: 'Tronco y cerebelo', eponym: 'Síndrome de Millard-Gubler' },
  { id: 'bulbo-medial', label: 'Bulbo medial', needsSegment: false, group: 'Tronco y cerebelo', eponym: 'Síndrome bulbar medial (Dejerine)' },
  { id: 'bulbo-lateral', label: 'Bulbo lateral', needsSegment: false, group: 'Tronco y cerebelo', eponym: 'Síndrome bulbar lateral (Wallenberg)' },
  { id: 'cerebelo', label: 'Hemisferio cerebeloso', needsSegment: false, group: 'Tronco y cerebelo' },
  { id: 'medula-hemiseccion', label: 'Hemisección medular', needsSegment: true, group: 'Médula espinal', eponym: 'Síndrome de Brown-Séquard' },
  { id: 'medula-completa', label: 'Sección medular completa', needsSegment: true, bilateral: true, group: 'Médula espinal' },
  { id: 'medula-anterior', label: 'Síndrome medular anterior (arteria espinal anterior)', needsSegment: true, bilateral: true, group: 'Médula espinal' },
  { id: 'medula-posterior', label: 'Síndrome cordonal posterior', needsSegment: true, bilateral: true, group: 'Médula espinal' },
  { id: 'siringomielia', label: 'Lesión centromedular (siringomielia)', needsSegment: true, needsRange: true, bilateral: true, group: 'Médula espinal' },
  { id: 'raiz', label: 'Raíz espinal', needsSegment: true, group: 'Sistema periférico', eponym: 'Radiculopatía' },
  { id: 'nervio-facial', label: 'Nervio facial (periférico)', needsSegment: false, group: 'Sistema periférico', eponym: 'Parálisis facial periférica' },
  { id: 'nervio-oculomotor', label: 'Nervio oculomotor (periférico)', needsSegment: false, group: 'Sistema periférico' },
];

export const siteById = new Map(SITES.map((s) => [s.id, s]));

// ——— Niveles del neuroeje (rostral → caudal) ———
const LEVEL: Record<string, number> = {
  corteza: 0,
  capsula: 1,
  talamo: 1.2,
  mesencefalo: 2,
  protuberancia: 3,
  bulbo: 4,
};
const DECUSSATION_LEVEL: Record<Tract['decussation']['level'], number> = {
  mesencefalo: 2.5,
  protuberancia: 3.5,
  bulbo: 4.4, // fibras arcuatas internas (bulbo caudal-medio)
  'bulbo-caudal': 4.6, // decusación piramidal, unión bulbomedular
  'medula-segmentaria': NaN, // depende del segmento
  ninguna: -Infinity, // nunca cruza: toda la vía está en el «lado periférico»
  doble: -Infinity, // efecto neto ipsilateral
  bilateral: NaN,
};
const cordLevel = (segIndex: number) => 10 + segIndex;

export const SEGMENTS = spinalNerves.map((s) => s.segment);
export function segIndex(seg: string): number {
  const i = SEGMENTS.indexOf(seg);
  if (i < 0) throw new Error(`Segmento desconocido: ${seg}`);
  return i + 1;
}

/** Regiones corporales por rango de segmentos (aproximación didáctica). */
const REGION_RANGE: Record<Exclude<BodyRegion, 'cara'>, [number, number]> = {
  ms: [segIndex('C5'), segIndex('T1')],
  tronco: [segIndex('T2'), segIndex('T12')],
  mi: [segIndex('L1'), segIndex('S2')],
  perine: [segIndex('S2'), segIndex('Co1')],
};

/** Regiones con algún segmento ≥ from (por debajo o en el nivel). */
export function regionsFrom(from: number): BodyRegion[] {
  return (Object.keys(REGION_RANGE) as (keyof typeof REGION_RANGE)[]).filter((r) => REGION_RANGE[r][1] >= from);
}
/** Regiones que solapan el intervalo [a, b]. */
export function regionsBetween(a: number, b: number): BodyRegion[] {
  return (Object.keys(REGION_RANGE) as (keyof typeof REGION_RANGE)[]).filter((r) => REGION_RANGE[r][1] >= a && REGION_RANGE[r][0] <= b);
}

const other = (s: Side): Side => (s === 'izq' ? 'der' : 'izq');
const sideName = (s: FSide) => (s === 'izq' ? 'izquierdo' : s === 'der' ? 'derecho' : s === 'bil' ? 'bilateral' : '');

/**
 * Lateralidad del déficit corporal causado por una lesión unilateral en el nivel `L` de una vía
 * que decusa en `D`: si la lesión está en el lado periférico de la decusación (más caudal), el
 * déficit es ipsilateral; si está en el lado cortical (más rostral), contralateral.
 */
export function deficitSide(lesionSide: Side, L: number, D: number): Side {
  return L > D ? lesionSide : other(lesionSide);
}

function tract(id: string): Tract {
  const t = tractById.get(id);
  if (!t) throw new Error(`Vía no encontrada: ${id}`);
  return t;
}

function explainSide(t: Tract, L: number, D: number, res: Side, lesionSide: Side): string {
  const rel = res === lesionSide ? 'IPSILATERAL' : 'CONTRALATERAL';
  const pos = L > D ? 'por debajo (lado periférico) de' : 'por encima (lado cortical) de';
  return `${t.nameEs}: la lesión está ${pos} su decusación (${t.decussation.structure.toLowerCase()}) → déficit ${rel}.`;
}

function bodyTract(
  out: Finding[],
  id: string,
  domain: Domain,
  lesion: Lesion,
  L: number,
  regions: BodyRegion[],
  text: string,
) {
  const t = tract(id);
  const D = DECUSSATION_LEVEL[t.decussation.level];
  const side = deficitSide(lesion.side, L, D);
  out.push({ domain, side, regions, text: `${text} ${regions.map((r) => REGION_LABEL[r]).join(', ')} ${sideName(side)}`, because: explainSide(t, L, D, side, lesion.side) });
}

export function predict(lesion: Lesion): Finding[] {
  const out: Finding[] = [];
  const s = lesion.side;
  const contra = other(s);
  const segI = lesion.segment ? segIndex(lesion.segment) : 0;
  switch (lesion.site) {
    case 'corteza-acm': {
      const L = LEVEL.corteza;
      bodyTract(out, 'via.corticoespinal-lateral', 'motor-mns', lesion, L, ['ms'], 'Debilidad de predominio en');
      out.push({ domain: 'facial-central', side: contra, regions: ['cara'], text: `Paresia facial inferior ${sideName(contra)}`, because: 'Tracto corticobulbar: la parte inferior del núcleo facial recibe sobre todo fibras contralaterales; la frente tiene inervación bilateral.' });
      bodyTract(out, 'via.columna-dorsal-lemnisco-medial', 'epicritica', lesion, L, ['ms'], 'Déficit sensitivo cortical (discriminativo) en');
      out.push({ domain: 'cara-epicritica', side: contra, regions: ['cara'], text: `Déficit sensitivo facial ${sideName(contra)}`, because: 'Vía trigeminotalámica: ya ha cruzado en el tronco → contralateral.' });
      if (s === 'izq') out.push({ domain: 'afasia', side: '-', regions: [], text: 'Afasia (si el hemisferio izquierdo es el dominante, lo habitual)', because: 'Áreas perisilvianas del lenguaje en el territorio de la ACM del hemisferio dominante.' });
      else out.push({ domain: 'negligencia', side: contra, regions: [], text: 'Heminegligencia izquierda', because: 'La atención espacial predomina en el hemisferio derecho (parietal).' });
      break;
    }
    case 'corteza-aca': {
      const L = LEVEL.corteza;
      bodyTract(out, 'via.corticoespinal-lateral', 'motor-mns', lesion, L, ['mi'], 'Debilidad de predominio en');
      bodyTract(out, 'via.columna-dorsal-lemnisco-medial', 'epicritica', lesion, L, ['mi'], 'Déficit sensitivo cortical en');
      break;
    }
    case 'capsula-posterior': {
      const L = LEVEL.capsula;
      bodyTract(out, 'via.corticoespinal-lateral', 'motor-mns', lesion, L, ['ms', 'mi'], 'Hemiparesia proporcionada:');
      out.push({ domain: 'facial-central', side: contra, regions: ['cara'], text: `Paresia facial inferior ${sideName(contra)}`, because: 'Fibras corticobulbares en la rodilla/brazo posterior, antes de llegar al tronco → contralateral.' });
      break;
    }
    case 'talamo': {
      const L = LEVEL.talamo;
      bodyTract(out, 'via.columna-dorsal-lemnisco-medial', 'epicritica', lesion, L, ['ms', 'tronco', 'mi'], 'Hipoestesia (VPL):');
      bodyTract(out, 'via.espinotalamica', 'termoalgesica', lesion, L, ['ms', 'tronco', 'mi'], 'Pérdida termoalgésica (VPL):');
      out.push({ domain: 'cara-epicritica', side: contra, regions: ['cara'], text: `Hipoestesia facial ${sideName(contra)} (VPM)`, because: 'Vía trigeminotalámica: cruza en el tronco antes de llegar al VPM → contralateral.' });
      out.push({ domain: 'cara-termoalgesica', side: contra, regions: ['cara'], text: `Pérdida termoalgésica facial ${sideName(contra)}`, because: 'Vía trigeminotalámica ya cruzada.' });
      break;
    }
    case 'mesencefalo-ventral': {
      const L = LEVEL.mesencefalo;
      out.push({ domain: 'par-III', side: s, regions: ['cara'], text: `Parálisis del III ${sideName(s)}`, because: 'Las fibras del oculomotor atraviesan el pie peduncular antes de emerger: el nervio no cruza → ipsilateral.' });
      bodyTract(out, 'via.corticoespinal-lateral', 'motor-mns', lesion, L, ['ms', 'mi'], 'Hemiparesia:');
      out.push({ domain: 'facial-central', side: contra, regions: ['cara'], text: `Paresia facial inferior ${sideName(contra)}`, because: 'Corticobulbares en el pie peduncular, por encima del núcleo facial → contralateral.' });
      break;
    }
    case 'protuberancia-ventral': {
      const L = LEVEL.protuberancia;
      out.push({ domain: 'par-VI', side: s, regions: ['cara'], text: `Parálisis del VI ${sideName(s)}`, because: 'Fascículo del abducens dentro de la protuberancia: ipsilateral.' });
      out.push({ domain: 'facial-periferica', side: s, regions: ['cara'], text: `Parálisis facial periférica ${sideName(s)} (toda la hemicara)`, because: 'Fibras del facial (motoneurona inferior) antes de salir → ipsilateral.' });
      bodyTract(out, 'via.corticoespinal-lateral', 'motor-mns', lesion, L, ['ms', 'mi'], 'Hemiparesia:');
      break;
    }
    case 'bulbo-medial': {
      const L = LEVEL.bulbo;
      out.push({ domain: 'par-XII', side: s, regions: ['cara'], text: `Lengua desviada hacia la ${s === 'izq' ? 'izquierda' : 'derecha'} (XII ${sideName(s)})`, because: 'Fibras del hipogloso atraviesan el bulbo medial: ipsilateral.' });
      bodyTract(out, 'via.corticoespinal-lateral', 'motor-mns', lesion, L, ['ms', 'mi'], 'Hemiparesia (pirámide) con cara respetada:');
      bodyTract(out, 'via.columna-dorsal-lemnisco-medial', 'epicritica', lesion, L, ['ms', 'tronco', 'mi'], 'Pérdida epicrítica (lemnisco medial):');
      break;
    }
    case 'bulbo-lateral': {
      const L = LEVEL.bulbo;
      out.push({ domain: 'cara-termoalgesica', side: s, regions: ['cara'], text: `Pérdida termoalgésica facial ${sideName(s)}`, because: 'Tracto y núcleo espinal del trigémino: fibras de primer orden aún no cruzadas → ipsilateral.' });
      bodyTract(out, 'via.espinotalamica', 'termoalgesica', lesion, L, ['ms', 'tronco', 'mi'], 'Pérdida termoalgésica corporal:');
      out.push({ domain: 'horner', side: s, regions: [], text: `Horner ${sideName(s)}`, because: 'Vía simpática descendente (hipotálamo → médula T1–T2) por el tegmento lateral, sin cruzar.' });
      out.push({ domain: 'ataxia', side: s, regions: ['ms', 'mi'], text: `Ataxia ${sideName(s)}`, because: 'Pedúnculo cerebeloso inferior / espinocerebelosas: efecto ipsilateral.' });
      out.push({ domain: 'par-IX-X', side: s, regions: [], text: `Disfagia y disfonía; úvula desviada al lado ${s === 'izq' ? 'derecho' : 'izquierdo'}`, because: 'Núcleo ambiguo ipsilateral (IX, X).' });
      out.push({ domain: 'vertigo', side: '-', regions: [], text: 'Vértigo, náuseas y nistagmo', because: 'Núcleos vestibulares.' });
      break;
    }
    case 'cerebelo': {
      out.push({ domain: 'ataxia', side: s, regions: ['ms', 'mi'], text: `Ataxia, dismetría y temblor intencional ${sideName(s)}`, because: 'Doble cruce (dentado → tálamo contralateral → corticoespinal que vuelve a cruzar): ipsilateral.' });
      break;
    }
    case 'medula-hemiseccion': {
      const L = cordLevel(segI);
      const below = regionsFrom(segI + 1);
      if (below.length) bodyTract(out, 'via.corticoespinal-lateral', 'motor-mns', lesion, L, below, 'Debilidad de motoneurona superior por debajo de la lesión:');
      if (below.length) bodyTract(out, 'via.columna-dorsal-lemnisco-medial', 'epicritica', lesion, L, below, 'Pérdida de vibración y propiocepción:');
      const stFrom = Math.min(31, segI + 2);
      const stRegions = regionsFrom(stFrom);
      if (stRegions.length)
        out.push({ domain: 'termoalgesica', side: contra, regions: stRegions, text: `Pérdida termoalgésica desde ${SEGMENTS[stFrom - 1]} hacia abajo: ${stRegions.map((r) => REGION_LABEL[r]).join(', ')} ${sideName(contra)}`, because: `${tract('via.espinotalamica').nameEs}: decusa en la comisura blanca anterior 1–2 segmentos por encima de su entrada; por debajo de ${lesion.segment} las fibras ya han cruzado → CONTRALATERAL, empezando ~2 segmentos por debajo.` });
      out.push({ domain: 'motor-mni', side: s, regions: regionsBetween(segI, segI), text: `En el nivel ${lesion.segment}: debilidad de motoneurona inferior y anestesia segmentaria ${sideName(s)}`, because: 'Asta anterior y raíz del segmento lesionado: ipsilateral.' });
      if (segI <= segIndex('T1')) out.push({ domain: 'horner', side: s, regions: [], text: `Horner ${sideName(s)}`, because: 'Vía simpática descendente hacia el centro cilioespinal (C8–T2), ipsilateral.' });
      break;
    }
    case 'medula-completa': {
      const below = regionsFrom(segI + 1);
      out.push({ domain: 'motor-mns', side: 'bil', regions: below, text: `Paraplejia/tetraplejia por debajo de ${lesion.segment} (tras la fase de shock medular)`, because: 'Ambos tractos corticoespinales interrumpidos.' });
      out.push({ domain: 'epicritica', side: 'bil', regions: below, text: 'Pérdida de todas las modalidades por debajo del nivel', because: 'Columnas dorsales bilaterales.' });
      out.push({ domain: 'termoalgesica', side: 'bil', regions: regionsFrom(Math.min(31, segI + 1)), text: 'Pérdida termoalgésica bilateral bajo el nivel', because: 'Ambos sistemas anterolaterales.' });
      out.push({ domain: 'esfinteres', side: 'bil', regions: ['perine'], text: 'Disfunción vesical, intestinal y sexual', because: 'Interrupción de vías descendentes hacia los centros sacros S2–S4.' });
      if (segI <= segIndex('C5')) out.push({ domain: 'motor-mns', side: 'bil', regions: ['tronco'], text: 'Riesgo de insuficiencia respiratoria (frénico C3–C5)', because: 'Lesiones altas comprometen el diafragma.' });
      break;
    }
    case 'medula-anterior': {
      const below = regionsFrom(segI + 1);
      out.push({ domain: 'motor-mns', side: 'bil', regions: below, text: 'Debilidad bilateral por debajo del nivel', because: 'Tractos corticoespinales (2/3 anteriores, territorio de la arteria espinal anterior).' });
      out.push({ domain: 'termoalgesica', side: 'bil', regions: regionsFrom(Math.min(31, segI + 1)), text: 'Pérdida termoalgésica bilateral', because: 'Sistemas anterolaterales en el territorio anterior.' });
      out.push({ domain: 'motor-mni', side: 'bil', regions: regionsBetween(segI, segI), text: `Motoneurona inferior en el nivel ${lesion.segment}`, because: 'Astas anteriores.' });
      out.push({ domain: 'esfinteres', side: 'bil', regions: ['perine'], text: 'Disfunción esfinteriana', because: 'Vías descendentes autonómicas.' });
      break;
    }
    case 'medula-posterior': {
      const below = regionsFrom(segI + 1);
      out.push({ domain: 'epicritica', side: 'bil', regions: below, text: 'Pérdida bilateral de vibración y propiocepción (Romberg positivo, ataxia sensitiva)', because: 'Columnas dorsales (arterias espinales posteriores; déficit de B12, tabes).' });
      break;
    }
    case 'siringomielia': {
      const a = segI;
      const b = lesion.segmentTo ? segIndex(lesion.segmentTo) : segI;
      const [lo, hi] = a <= b ? [a, b] : [b, a];
      out.push({ domain: 'termoalgesica', side: 'bil', regions: regionsBetween(lo, hi), text: `Pérdida termoalgésica bilateral «suspendida» ${SEGMENTS[lo - 1]}–${SEGMENTS[hi - 1]} con tacto conservado`, because: 'La cavidad central interrumpe las fibras espinotalámicas que cruzan por la comisura blanca anterior en esos segmentos; las columnas dorsales se respetan.' });
      break;
    }
    case 'raiz': {
      const sn = spinalNerves[segI - 1];
      out.push({ domain: 'epicritica', side: s, regions: regionsBetween(segI, segI), text: `Hipoestesia en el dermatoma ${sn.segment} ${sideName(s)}: ${sn.dermatome}`, because: 'Raíz posterior: fibras de primer orden aún no han cruzado.' });
      if (sn.myotome) out.push({ domain: 'motor-mni', side: s, regions: regionsBetween(segI, segI), text: `Debilidad: ${sn.myotome}`, because: 'Raíz anterior: motoneurona inferior → ipsilateral.' });
      break;
    }
    case 'nervio-facial': {
      out.push({ domain: 'facial-periferica', side: s, regions: ['cara'], text: `Parálisis facial periférica ${sideName(s)} incluida la frente`, because: 'Motoneurona inferior del VII: ipsilateral.' });
      break;
    }
    case 'nervio-oculomotor': {
      out.push({ domain: 'par-III', side: s, regions: ['cara'], text: `Parálisis del III ${sideName(s)}`, because: 'Nervio periférico: ipsilateral.' });
      break;
    }
  }
  return out;
}

// ——— Modo inverso: hallazgos → localizaciones compatibles ———
export function keysOf(findings: Finding[]): Set<string> {
  const keys = new Set<string>();
  for (const f of findings) {
    if (!f.regions.length || f.domain === 'afasia' || f.domain === 'negligencia' || f.domain === 'horner' || f.domain === 'vertigo' || f.domain === 'par-IX-X') {
      keys.add(`${f.domain}|${f.side}`);
      continue;
    }
    for (const r of f.regions) {
      if (r === 'perine' && f.domain !== 'esfinteres') continue;
      keys.add(`${f.domain}|${f.side}|${r}`);
    }
  }
  return keys;
}

const CANDIDATE_SEGMENTS = ['C2', 'C4', 'C6', 'C8', 'T2', 'T4', 'T6', 'T8', 'T10', 'T12', 'L2', 'L4', 'S1'];
const ROOT_SEGMENTS = ['C5', 'C6', 'C7', 'C8', 'T1', 'L2', 'L3', 'L4', 'L5', 'S1'];

export function candidateLesions(): Lesion[] {
  const out: Lesion[] = [];
  for (const site of SITES) {
    const sides: Side[] = site.bilateral ? ['izq'] : ['izq', 'der'];
    for (const side of sides) {
      if (site.id === 'siringomielia') {
        out.push({ site: site.id, side, segment: 'C4', segmentTo: 'C8' }, { site: site.id, side, segment: 'T2', segmentTo: 'T8' });
      } else if (site.id === 'raiz') {
        for (const seg of ROOT_SEGMENTS) out.push({ site: site.id, side, segment: seg });
      } else if (site.needsSegment) {
        for (const seg of CANDIDATE_SEGMENTS) out.push({ site: site.id, side, segment: seg });
      } else out.push({ site: site.id, side });
    }
  }
  return out;
}

export interface Candidate {
  lesion: Lesion;
  score: number;
  matched: string[];
  missing: string[];
  extra: string[];
}

export function localize(observed: Set<string>, top = 6): Candidate[] {
  if (!observed.size) return [];
  const res: Candidate[] = [];
  for (const lesion of candidateLesions()) {
    const pred = keysOf(predict(lesion));
    const matched = [...observed].filter((k) => pred.has(k));
    if (!matched.length) continue;
    const union = new Set([...observed, ...pred]);
    const score = matched.length / union.size;
    res.push({ lesion, score, matched, missing: [...observed].filter((k) => !pred.has(k)), extra: [...pred].filter((k) => !observed.has(k)) });
  }
  res.sort((a, b) => b.score - a.score);
  return res.slice(0, top);
}

export function describeLesion(l: Lesion): string {
  const meta = siteById.get(l.site)!;
  const side = meta.bilateral ? '' : ` ${l.side === 'izq' ? 'izquierdo/a' : 'derecho/a'}`;
  const seg = l.segment ? (l.segmentTo ? ` (${l.segment}–${l.segmentTo})` : ` (segmento ${l.segment})`) : '';
  return `${meta.label}${side}${seg}`;
}

export function keyLabel(k: string): string {
  const [domain, side, region] = k.split('|') as [Domain, FSide, BodyRegion | undefined];
  const parts = [DOMAIN_LABEL[domain]?.split(' (')[0] ?? domain];
  if (region) parts.push(REGION_LABEL[region]);
  if (side && side !== '-') parts.push(sideName(side));
  return parts.join(' · ');
}

/** Hallazgos ofrecidos en el modo inverso (claves gruesas). */
export const FINDING_OPTIONS: { key: string; label: string; group: string }[] = (() => {
  const opts: { key: string; label: string; group: string }[] = [];
  const sides: Side[] = ['izq', 'der'];
  const add = (key: string, group: string) => opts.push({ key, label: keyLabel(key), group });
  for (const side of sides) {
    for (const r of ['ms', 'mi'] as BodyRegion[]) add(`motor-mns|${side}|${r}`, 'Motor');
    add(`facial-central|${side}|cara`, 'Pares craneales');
    add(`facial-periferica|${side}|cara`, 'Pares craneales');
    add(`par-III|${side}|cara`, 'Pares craneales');
    add(`par-VI|${side}|cara`, 'Pares craneales');
    add(`par-XII|${side}|cara`, 'Pares craneales');
    add(`par-IX-X|${side}`, 'Pares craneales');
    for (const r of ['ms', 'tronco', 'mi'] as BodyRegion[]) add(`termoalgesica|${side}|${r}`, 'Sensibilidad');
    for (const r of ['ms', 'tronco', 'mi'] as BodyRegion[]) add(`epicritica|${side}|${r}`, 'Sensibilidad');
    add(`cara-termoalgesica|${side}|cara`, 'Sensibilidad');
    add(`horner|${side}`, 'Otros');
    add(`ataxia|${side}|ms`, 'Otros');
  }
  for (const r of ['ms', 'mi'] as BodyRegion[]) add(`motor-mns|bil|${r}`, 'Motor');
  for (const r of ['ms', 'tronco', 'mi'] as BodyRegion[]) add(`termoalgesica|bil|${r}`, 'Sensibilidad');
  add('epicritica|bil|mi', 'Sensibilidad');
  add('esfinteres|bil|perine', 'Otros');
  add('afasia|-', 'Corticales');
  add('negligencia|izq', 'Corticales');
  return opts;
})();
