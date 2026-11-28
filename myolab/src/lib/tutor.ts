/**
 * Tutor offline basado en reglas. NO es un modelo generativo: identifica la intención con
 * patrones, consulta los datos locales y compone respuestas con plantillas preescritas.
 */
import { muscles, glossary, nerves, joints, lessons, nerveById, movementLabel, regionById } from '../data';
import type { Muscle } from '../data/types';
import { norm } from './text';
import { rolesFor } from './kinematics';
import { nerveText } from './cards';

export interface TutorLink { label: string; href: string }
export interface TutorReply { intent: string; text: string[]; links: TutorLink[]; hint?: string; rule?: string }

function findMuscles(q: string): Muscle[] {
  const nq = ' ' + norm(q) + ' ';
  const found: { m: Muscle; len: number }[] = [];
  for (const m of muscles) {
    const names = [m.es, m.la, ...m.syn, m.id.replace(/-/g, ' ')].map(norm);
    for (const n of names) {
      if (n.length >= 4 && nq.includes(' ' + n + ' ')) { found.push({ m, len: n.length }); break; }
    }
  }
  if (!found.length) {
    // coincidencia parcial por palabra significativa
    const words = norm(q).split(' ').filter((w) => w.length >= 5);
    for (const m of muscles) {
      const n = norm(m.es);
      if (words.some((w) => n.split(' ').some((x) => x.length >= 5 && (x.startsWith(w) || w.startsWith(x))))) found.push({ m, len: 1 });
    }
  }
  return found.sort((a, b) => b.len - a.len).map((f) => f.m).filter((m, i, arr) => arr.indexOf(m) === i);
}

function findNerve(q: string) {
  const nq = norm(q);
  const keys: [string, string][] = nerves.map((n) => [n.id, norm(n.es.replace(/\(.*?\)/g, '').replace(/^nervios? /, '').replace(/^nervio /, ''))]);
  for (const [id, k] of keys.sort((a, b) => b[1].length - a[1].length)) {
    const main = k.split(' ').slice(0, 2).join(' ');
    if (main.length >= 4 && nq.includes(main)) return nerveById.get(id)!;
  }
  return undefined;
}

function findMovement(q: string): { joint: string; movement: string } | undefined {
  const nq = norm(q);
  const jointWords: Record<string, string[]> = {
    hombro: ['hombro', 'glenohumeral'], codo: ['codo'], muneca: ['muneca'], cadera: ['cadera'], rodilla: ['rodilla'], tobillo: ['tobillo'],
    radioulnar: ['antebrazo', 'radiocubital'], cervical: ['cuello', 'cabeza', 'cervical'], tronco: ['tronco', 'columna', 'lumbar'],
    escapulotoracica: ['escapula', 'omoplato'], atm: ['mandibula', 'boca', 'atm'], subastragalina: ['pie', 'subastragalina'], dedos: ['dedos de la mano', 'dedos'], pulgar: ['pulgar'], ojo: ['ojo', 'mirada'], respiracion: ['respiracion', 'inspiracion', 'espiracion'],
  };
  const jid = Object.entries(jointWords).find(([, ws]) => ws.some((w) => nq.includes(w)))?.[0];
  if (!jid) return undefined;
  const j = joints.find((x) => x.id === jid)!;
  const stems: Record<string, string[]> = {
    flexion: ['flexion', 'flexiona', 'flexionan', 'doblar'], extension: ['extension', 'extiende', 'extienden', 'estirar'], abduccion: ['abduccion', 'abduce', 'abducen', 'separ'], aduccion: ['aduccion', 'aduce', 'aducen', 'acerc'],
    'rotacion-interna': ['rotacion interna', 'rotacion medial', 'rotan hacia dentro'], 'rotacion-externa': ['rotacion externa', 'rotacion lateral'], pronacion: ['prona'], supinacion: ['supina'],
    dorsiflexion: ['dorsiflex', 'flexion dorsal'], 'flexion-plantar': ['flexion plantar', 'puntillas'], inversion: ['invers'], eversion: ['evers'], elevacion: ['elev', 'levant'], depresion: ['depres', 'desc'],
    protraccion: ['protrac'], retraccion: ['retrac'], 'rotacion-superior': ['rotacion superior'], apertura: ['abr', 'apertura'], cierre: ['cierr', 'cerrar', 'morder'], protrusion: ['protrus'], 'flexion-lateral': ['flexion lateral', 'inclin'], rotacion: ['rotacion', 'gir'], inspiracion: ['inspir'], 'espiracion-forzada': ['espir'], oposicion: ['oposicion', 'opon'],
  };
  const ordered = Object.entries(stems).sort((a, b) => Math.max(...b[1].map((x) => x.length)) - Math.max(...a[1].map((x) => x.length)));
  for (const [mid, ws] of ordered) {
    if (j.movements.some((m) => m.id === mid) && ws.some((w) => nq.includes(w))) return { joint: jid, movement: mid };
  }
  return undefined;
}

const has = (q: string, ...ws: string[]) => ws.some((w) => norm(q).includes(w));

export interface TutorContext { weakTopics?: string[]; socratic?: boolean }

export function ask(question: string, ctx: TutorContext = {}): TutorReply {
  const q = question.trim();
  if (!q) return { intent: 'vacío', text: ['Escribe una pregunta, por ejemplo: «¿Qué nervio inerva el deltoides?» o «¿Qué músculos flexionan el codo?»'], links: [] };
  const ms = findMuscles(q);
  const m = ms[0];
  const links: TutorLink[] = [];
  const socraticHint = (h: string) => (ctx.socratic ? h : undefined);

  // Diferencia entre dos músculos
  if (has(q, 'diferencia', 'compar', ' vs ', 'versus') && ms.length >= 2) {
    const [a, b] = ms;
    const rows = [
      `• ${a.es}: ${a.region === b.region ? a.group : regionById.get(a.region)?.es}; nervio ${nerveText(a)}; acción ${a.a1.map(movementLabel).join(', ') || a.aText.join(', ')}.`,
      `• ${b.es}: ${a.region === b.region ? b.group : regionById.get(b.region)?.es}; nervio ${nerveText(b)}; acción ${b.a1.map(movementLabel).join(', ') || b.aText.join(', ')}.`,
    ];
    return { intent: 'comparación', text: ['Comparación basada en las fichas:', ...rows], links: [{ label: a.es, href: `/musculo/${a.id}` }, { label: b.es, href: `/musculo/${b.id}` }], rule: 'Regla: comparar región, inervación y acción.' };
  }

  // Lesión de nervio
  const nv = findNerve(q);
  if (nv && has(q, 'lesion', 'lesiona', 'paralisis', 'daño', 'dano', 'corta', 'pierde')) {
    const affected = muscles.filter((x) => x.n.includes(nv.id) || x.n.some((n) => nerveById.get(n)?.parent === nv.id));
    const lost = Array.from(new Set(affected.flatMap((x) => x.a1))).filter((a) => muscles.filter((x) => x.a1.includes(a)).every((x) => affected.includes(x)));
    return { intent: 'lesión nerviosa', text: [
      `${nv.es}${nv.roots.length ? ` (${nv.roots.join('–')})` : ''} inerva en MyoLab: ${affected.map((x) => x.es).join(', ') || 'ningún músculo registrado'}.`,
      lost.length ? `Movimientos que quedarían sin ningún agonista principal registrado: ${lost.map(movementLabel).join('; ')}.` : 'Ningún movimiento queda sin agonista principal alternativo en los datos (puede haber debilidad).',
      'Advertencia: deducción educativa a partir de los datos; la clínica real depende del nivel de la lesión y de la variabilidad anatómica.',
    ], links: [{ label: 'Abrir mapa de inervación', href: `/labs/inervacion?n=${nv.id}` }], rule: 'Regla: lesión → músculos del nervio → acciones sin suplencia.' };
  }

  // Músculos de un movimiento
  const mv = findMovement(q);
  if (!m && mv && has(q, 'que musculo', 'cuales', 'quien', 'musculos', 'agonista', 'responsable')) {
    const r = rolesFor(mv.joint, mv.movement);
    return { intent: 'movimiento', text: [
      `${movementLabel(`${mv.joint}:${mv.movement}`)}:`,
      `• Agonistas principales: ${r.agonists.map((x) => x.es).join(', ') || '—'}.`,
      `• Sinergistas (acción secundaria): ${r.synergists.map((x) => x.es).join(', ') || '—'}.`,
      `• Antagonistas: ${r.antagonists.map((x) => x.es).join(', ') || '—'}.`,
    ], links: [{ label: 'Ver en el laboratorio de movimientos', href: `/labs/movimientos?j=${mv.joint}&m=${mv.movement}` }], hint: socraticHint('Pista: piensa qué músculos cruzan la articulación por el lado hacia el que se mueve el segmento.'), rule: 'Regla: agonistas = acción primaria registrada en las fichas.' };
  }

  if (m) {
    links.push({ label: `Ficha: ${m.es}`, href: `/musculo/${m.id}` });
    if (has(q, 'inerv', 'nervio', 'raiz', 'raices')) {
      const roots = Array.from(new Set(m.n.flatMap((n) => nerveById.get(n)?.roots ?? [])));
      return { intent: 'inervación', text: [`${m.es}: ${nerveText(m)}.`, ...(m.nNote ? [m.nNote] : []), ...(roots.length ? [`Raíces habituales del nervio: ${roots.join(', ')} (no verificadas contra fuente primaria; variabilidad interindividual).`] : []), ...(m.pitfall ? [`Error frecuente: ${m.pitfall}`] : [])], links, hint: socraticHint(`Pista: ${m.es} pertenece a «${m.group}». ¿Qué nervio inerva ese grupo?`), rule: 'Regla: responder con el nervio de la ficha y señalar errores frecuentes.' };
    }
    if (has(q, 'origen', 'nace', 'inserc', 'se inserta', 'termina')) {
      return { intent: 'origen/inserción', text: [`Origen: ${m.o}.`, `Inserción: ${m.i}.`, ...(m.parts ?? []).map((p) => `• ${p.es}: ${p.o} → ${p.i}.`)], links, rule: 'Regla: incluir porciones si existen.' };
    }
    if (has(q, 'irrig', 'arteria', 'sangre', 'vascular')) {
      return { intent: 'irrigación', text: [`Irrigación del ${m.es.toLowerCase()}: ${m.blood.join('; ')}.`, 'Drenaje venoso: por venas satélites de las arterias homónimas (regla general; no detallado por ficha).'], links };
    }
    if (has(q, 'antagon')) return { intent: 'antagonistas', text: [`Antagonistas del ${m.es.toLowerCase()} en las fichas: ${m.antagonists.map((id) => muscles.find((x) => x.id === id)?.es).join(', ') || 'no registrados'}.`], links };
    if (has(q, 'sinerg')) return { intent: 'sinergistas', text: [`Sinergistas del ${m.es.toLowerCase()}: ${m.synergists.map((id) => muscles.find((x) => x.id === id)?.es).join(', ') || 'no registrados'}.`], links };
    if (has(q, 'clinic', 'lesion', 'patolog', 'enfermedad')) return { intent: 'clínica', text: m.clin.length ? m.clin : ['No hay correlaciones clínicas registradas en esta ficha.'], links };
    // acción por defecto
    return { intent: 'acción', text: [
      `${m.es} (${m.la}).`,
      `Acción principal: ${m.a1.map(movementLabel).join('; ') || m.aText.join('; ')}.`,
      ...(m.a2.length ? [`Acción secundaria: ${m.a2.map(movementLabel).join('; ')}.`] : []),
      `Inervación: ${nerveText(m)}.`,
    ], links, hint: socraticHint('Pista: localiza origen e inserción y piensa qué articulación cruza el músculo.'), rule: 'Regla: sin intención explícita se resume acción + inervación.' };
  }

  // Glosario
  const nq = norm(q.replace(/^(que es|qué es|define|definicion de|definición de|que son|qué son)\s+/i, ''));
  const g = glossary.find((x) => norm(x.term) === nq) ?? glossary.find((x) => nq.length >= 4 && (norm(x.term).includes(nq) || nq.includes(norm(x.term).split(' ')[0])));
  if (g) return { intent: 'definición', text: [`${g.term}: ${g.def}`], links: [{ label: 'Abrir glosario', href: `/glosario?t=${g.id}` }] };

  // Lección relacionada
  const lesson = lessons.find((l) => norm(l.title + ' ' + l.summary).split(' ').some((w) => w.length >= 6 && nq.split(' ').includes(w)));
  const weak = ctx.weakTopics?.length ? [`Según tu historial, conviene repasar: ${ctx.weakTopics.join(', ')}.`] : [];
  return { intent: 'sin coincidencia', text: ['No encontré una respuesta preescrita para esa pregunta.', 'Prueba con: «inervación del bíceps braquial», «¿qué músculos abducen el hombro?», «lesión del nervio radial», «diferencia entre sóleo y gastrocnemio», «qué es el sarcómero».', ...weak],
    links: lesson ? [{ label: `Lección: ${lesson.title}`, href: `/lecciones/${lesson.id}` }] : [{ label: 'Buscar en MyoLab', href: `/buscar?q=${encodeURIComponent(q)}` }], rule: 'Regla: sin coincidencia → sugerir formulaciones y búsqueda.' };
}
