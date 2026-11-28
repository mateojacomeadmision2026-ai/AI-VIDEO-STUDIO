/**
 * Tutor offline basado en reglas y contenidos preescritos. No genera texto: selecciona
 * respuestas redactadas de antemano y recomienda pasos según el progreso local.
 */
import { LECCIONES, PREGUNTAS, TUTOR, TEMA_LABEL, LAB_LABEL } from '../content';
import type { Tema, TutorEntry } from '../content/types';
import { normalize, search, type SearchHit } from './search';
import type { CardState } from './srs';
import { buildDeck } from './deck';

export interface Recommendation { title: string; reason: string; href: string; priority: number }

interface UserLike {
  progress: Record<string, { done: boolean; at: number }>;
  attempts: Record<string, { correct: number; wrong: number; last: boolean; at: number }>;
  srs: Record<string, CardState>;
  settings: { lastBackup?: number };
}

export function topicStats(attempts: UserLike['attempts']) {
  const stats: Record<Tema, { correct: number; wrong: number }> = {
    vias: { correct: 0, wrong: 0 }, 'pulmones-torax': { correct: 0, wrong: 0 }, 'micro-fisio': { correct: 0, wrong: 0 }, 'desarrollo-clinica': { correct: 0, wrong: 0 },
  };
  for (const q of PREGUNTAS) {
    const a = attempts[q.id];
    if (!a) continue;
    stats[q.tema].correct += a.correct;
    stats[q.tema].wrong += a.wrong;
  }
  return stats;
}

export function dueCount(srs: Record<string, CardState>, now = Date.now()): number {
  return buildDeck().filter((c) => srs[c.id] && srs[c.id].due <= now).length;
}

export function recommendations(u: UserLike, now = Date.now()): Recommendation[] {
  const recs: Recommendation[] = [];
  const done = (id: string) => !!u.progress[id]?.done;
  const order = ['basico', 'intermedio', 'avanzado'] as const;

  // 1. Progresión por niveles
  for (const lvl of order) {
    const pending = LECCIONES.filter((l) => l.nivel === lvl && !done(l.id));
    if (pending.length) {
      const l = pending[0];
      const firstTime = !LECCIONES.some((x) => done(x.id));
      recs.push({ title: `Lección: ${l.titulo}`, reason: firstTime ? 'Empieza por los fundamentos de nivel básico.' : `Siguiente lección pendiente de nivel ${lvl === 'avanzado' ? 'universitario' : lvl}.`, href: `#/leccion/${l.id}`, priority: firstTime ? 100 : 60 });
      break;
    }
  }
  // 2. Repaso espaciado pendiente
  const due = dueCount(u.srs, now);
  if (due > 0) recs.push({ title: `Repasar ${due} flashcard${due === 1 ? '' : 's'}`, reason: 'La repetición espaciada funciona mejor si repasas cuando toca.', href: '#/flashcards', priority: 90 });
  else if (Object.keys(u.srs).length === 0) recs.push({ title: 'Empieza con las flashcards', reason: 'Diez tarjetas nuevas al día consolidan la terminología.', href: '#/flashcards', priority: 40 });

  // 3. Temas débiles según preguntas falladas
  const stats = topicStats(u.attempts);
  for (const [tema, s] of Object.entries(stats) as [Tema, { correct: number; wrong: number }][]) {
    const total = s.correct + s.wrong;
    if (s.wrong >= 2 && s.wrong / total > 0.4) {
      const l = LECCIONES.find((x) => x.tema === tema && !done(x.id)) ?? LECCIONES.find((x) => x.tema === tema)!;
      recs.push({ title: `Refuerza: ${TEMA_LABEL[tema]}`, reason: `Has fallado ${s.wrong} de ${total} respuestas en este tema. Repasa «${l.titulo}» y vuelve a intentarlo.`, href: `#/leccion/${l.id}`, priority: 80 });
      recs.push({ title: `Preguntas de ${TEMA_LABEL[tema]}`, reason: 'Practica de nuevo las preguntas de este tema.', href: `#/quiz?tema=${tema}`, priority: 70 });
    }
  }
  // 4. Lecciones completadas con laboratorio no visitado
  for (const l of LECCIONES) {
    if (done(l.id) && l.laboratorio && !u.progress[`lab:${l.laboratorio}`]) {
      recs.push({ title: `Laboratorio: ${LAB_LABEL[l.laboratorio]}`, reason: `Complementa la lección «${l.titulo}» manipulando el modelo.`, href: `#/lab/${l.laboratorio}`, priority: 50 });
      break;
    }
  }
  // 5. Respaldo
  const anyData = Object.keys(u.progress).length + Object.keys(u.attempts).length + Object.keys(u.srs).length > 0;
  if (anyData && (!u.settings.lastBackup || now - u.settings.lastBackup > 14 * 86_400_000)) {
    recs.push({ title: 'Exporta una copia de seguridad', reason: 'El navegador puede liberar el almacenamiento local; guarda tu progreso y tus notas en un archivo.', href: '#/progreso', priority: 30 });
  }
  return recs.sort((a, b) => b.priority - a.priority);
}

const PERSONAL = ['tengo ', 'me duele', 'mi hijo', 'mi hija', 'mis sintomas', 'diagnostica', 'diagnosticar', 'que me pasa', 'tratamiento para mi', 'dosis', 'medicamento', 'debo tomar', 'urgencias'];

export interface TutorAnswer { safety: boolean; entries: TutorEntry[]; hits: SearchHit[] }

export function answer(question: string): TutorAnswer {
  const q = ` ${normalize(question)} `;
  const safety = PERSONAL.some((p) => q.includes(` ${p}`) || q.includes(p));
  const words = new Set(q.trim().split(' ').filter((w) => w.length > 2));
  const scored = TUTOR.map((t) => {
    let s = 0;
    for (const k of t.claves) { const nk = normalize(k); if (q.includes(` ${nk} `) || q.includes(nk)) s += 3 + nk.length / 4; }
    for (const w of normalize(t.pregunta).split(' ')) if (w.length > 3 && words.has(w)) s += 1;
    return { t, s };
  }).filter((x) => x.s >= 2).sort((a, b) => b.s - a.s);
  const entries = scored.slice(0, 3).map((x) => x.t);
  if (safety) {
    const diag = TUTOR.find((t) => t.id === 't-espirometria-diagnostico');
    if (diag && !entries.includes(diag)) entries.unshift(diag);
  }
  const hits = search(question, 6, ['ficha', 'glosario', 'leccion', 'laboratorio']);
  return { safety, entries, hits };
}
