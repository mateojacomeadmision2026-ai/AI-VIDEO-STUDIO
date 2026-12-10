import { ALL_STRUCTURES, STRUCTURE_BY_ID } from '@/anatomy/registry';
import { isMuscle, type StructureInfo } from '@/types/content';
import { EXERCISES } from '@/data/exercises';
import { INJURIES } from '@/data/injuries';
import { JOINTS } from '@/data/anatomy/joints';
import { search, type SearchItem } from '@/services/search';
import { norm } from '@/utils/text';

/**
 * Tutor local DETERMINISTA. No es un modelo de lenguaje: reconoce intenciones con reglas
 * (palabras clave) y responde con plantillas rellenadas con el contenido estructurado de la app.
 * Si no reconoce la pregunta, lo dice y muestra resultados de búsqueda.
 */
export interface TutorAnswer {
  kind: 'dato' | 'busqueda' | 'sin-respuesta';
  title: string;
  lines: string[];
  links: { label: string; path: string }[];
  source: string;
  results?: SearchItem[];
}

const INTENTS: { id: string; re: RegExp }[] = [
  { id: 'rango', re: /\b(rango|grados|amplitud|rom)/ },
  { id: 'inervacion', re: /\b(inerva|inervaci|nervio|raic|raiz|raíz)/ },
  { id: 'origen', re: /\b(origen|nace|se origina)/ },
  { id: 'insercion', re: /\b(insercion|inserta|se inserta)/ },
  { id: 'accion', re: /\b(accion|funcion|que hace|mueve|movimiento)/ },
  { id: 'irrigacion', re: /\b(irriga|arteria|sangre)/ },
  { id: 'ejercicios', re: /\b(ejercicio|fortalec|entrenar|trabajar)/ },
  { id: 'lesion', re: /\b(lesion|lesiona|rotura|esguince|dolor|tendinopat)/ },
  { id: 'antagonista', re: /\b(antagonist)/ },
  { id: 'sinergista', re: /\b(sinergist)/ },
];

function findStructure(q: string): StructureInfo | undefined {
  const n = norm(q);
  let best: { s: StructureInfo; len: number } | undefined;
  for (const s of ALL_STRUCTURES) {
    const cands = [norm(s.name), norm(s.name).replace(/\(.*\)/, '').trim(), s.id.replace(/_/g, ' '), ...(s.latin ? [norm(s.latin).replace(/^musculus /, '')] : [])];
    for (const c of cands) {
      const core = c.split(' ').filter((w) => w.length > 3).slice(0, 2).join(' ');
      for (const key of [c, core]) if (key && key.length > 3 && n.includes(key) && (!best || key.length > best.len)) best = { s, len: key.length };
    }
  }
  const abbreviations: Record<string, string> = { lca: 'lca', lcp: 'lcp', lcm: 'lcm', lcl: 'lcl', aquiles: 'tendon_calcaneo', 'manguito': 'supraespinoso', cuadriceps: 'recto_femoral', isquiotibiales: 'biceps_femoral', gemelo: 'gastrocnemio' };
  if (!best) for (const [k, id] of Object.entries(abbreviations)) if (new RegExp(`\\b${k}\\b`).test(n)) return STRUCTURE_BY_ID[id];
  return best?.s;
}

export function answer(question: string): TutorAnswer {
  const n = norm(question);
  const intent = INTENTS.find((i) => i.re.test(n))?.id;
  const s = findStructure(question);
  const src = 'Ficha anatómica de PHYSIOVERSE Ω (Moore, 2018; Gray, 2020)';
  if (s && intent && isMuscle(s)) {
    const link = [{ label: `Ver ${s.name} en el atlas 3D`, path: `/atlas/${s.id}` }];
    switch (intent) {
      case 'inervacion': return { kind: 'dato', title: `Inervación del ${s.name.toLowerCase()}`, lines: [`${s.innervation} (raíces ${s.roots}).`], links: link, source: src };
      case 'origen': return { kind: 'dato', title: `Origen del ${s.name.toLowerCase()}`, lines: [s.origin], links: link, source: src };
      case 'insercion': return { kind: 'dato', title: `Inserción del ${s.name.toLowerCase()}`, lines: [s.insertion], links: link, source: src };
      case 'accion': return { kind: 'dato', title: `Acción del ${s.name.toLowerCase()}`, lines: [...s.actionPrimary.map((a) => `Principal: ${a}`), ...s.actionSecondary.map((a) => `Secundaria: ${a}`), `Función: ${s.functional}`], links: link, source: src };
      case 'irrigacion': return { kind: 'dato', title: `Irrigación del ${s.name.toLowerCase()}`, lines: [s.blood ?? 'Dato no incluido en la ficha.'], links: link, source: src };
      case 'antagonista': return { kind: 'dato', title: `Antagonistas del ${s.name.toLowerCase()}`, lines: [s.antagonists.map((x) => STRUCTURE_BY_ID[x]?.name).join(', ') || 'No se indican en la ficha.'], links: link, source: src };
      case 'sinergista': return { kind: 'dato', title: `Sinergistas del ${s.name.toLowerCase()}`, lines: [s.synergists.map((x) => STRUCTURE_BY_ID[x]?.name).join(', ') || 'No se indican en la ficha.'], links: link, source: src };
    }
  }
  if (s && intent === 'ejercicios') {
    const ex = EXERCISES.filter((e) => e.primary.includes(s.id) || e.secondary.includes(s.id) || e.structures?.includes(s.id) || s.exercises?.includes(e.id));
    return { kind: 'dato', title: `Ejercicios relacionados con ${s.name}`, lines: ex.length ? ['Ejemplos educativos de la biblioteca (la indicación real requiere valoración profesional):'] : ['No hay ejercicios vinculados a esta estructura en la biblioteca.'], links: ex.map((e) => ({ label: e.name, path: `/ejercicios/${e.id}` })), source: 'Biblioteca de ejercicios de la app' };
  }
  if (s && intent === 'lesion') {
    const inj = INJURIES.filter((i) => i.affected.includes(s.id) || i.related.includes(s.id));
    return { kind: 'dato', title: `Lesiones relacionadas con ${s.name}`, lines: inj.length ? inj.map((i) => `${i.name}: ${i.summary}`) : ['No hay lesiones vinculadas a esta estructura en el simulador.'], links: inj.map((i) => ({ label: i.name, path: `/lesiones/${i.id}` })), source: 'Simulador de lesiones de la app' };
  }
  if (intent === 'rango') {
    const j = JOINTS.find((jj) => n.includes(norm(jj.name).split(' ')[0]!) || n.includes(jj.id.replace('-', ' ')));
    if (j) return { kind: 'dato', title: `Rangos de referencia: ${j.name}`, lines: j.movements.map((m) => `${m.name}: ${m.rom[0]}° a ${m.rom[1]}°`).concat('Valores de referencia de la AAOS (Norkin y White, 2016); varían entre fuentes y personas.'), links: [{ label: 'Abrir en el simulador articular', path: `/biomecanica?tab=articular&joint=${j.id}` }], source: 'Norkin y White (2016)' };
  }
  if (s) return { kind: 'dato', title: s.name, lines: [s.description, ...(s.clinical ? [`Relevancia clínica: ${s.clinical}`] : [])], links: [{ label: 'Abrir ficha 3D', path: `/atlas/${s.id}` }], source: src };
  const results = search(question, 8);
  if (results.length) return { kind: 'busqueda', title: 'No reconozco una pregunta concreta, pero encontré esto', lines: ['Estos contenidos coinciden con los términos de tu consulta:'], links: [], source: 'Búsqueda local', results };
  return { kind: 'sin-respuesta', title: 'No tengo información sobre eso', lines: ['El tutor solo responde con el contenido incluido en la app. Prueba con el nombre de un músculo, un ligamento, una lesión o un ejercicio.'], links: [], source: '—' };
}

export const FAQ = [
  '¿Qué nervio inerva el deltoides?',
  '¿Dónde se inserta el semitendinoso?',
  '¿Qué hace el tibial anterior?',
  'Ejercicios para el glúteo medio',
  'Lesiones del LCA',
  '¿Cuál es el rango de la rodilla?',
  'Antagonistas del bíceps braquial',
  '¿Qué es el menisco medial?',
];
