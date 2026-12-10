import { ORGANS } from '@/data/anatomy';
import { ARTICLES } from '@/data/encyclopedia';
import { LESSONS } from '@/data/lessons';
import { TEST_CATALOG, TEST_CATEGORY_LABEL, getTest } from '@/data/testCatalog';
import { isResultReady, isStepDone } from '@/engine/session';
import type { ClinicalCase, SessionState } from '@/engine/types';

/**
 * Tutor local determinista. No es inteligencia artificial generativa: aplica reglas fijas sobre el
 * estado del caso y busca por palabras clave en el contenido de la aplicación. Cuando no encuentra
 * nada fiable, lo dice.
 */
export interface Hint {
  id: string;
  priority: number;
  title: string;
  detail: string;
}

export function caseHints(def: ClinicalCase, s: SessionState): Hint[] {
  const hints: Hint[] = [];
  const em = def.emergency;
  if (em && s.emergencyOutcome === 'en-curso') {
    const pending = em.criticalActions.filter((a) => !isStepDone(s, a));
    if (pending.length > 0) {
      hints.push({
        id: 'abcde', priority: 100, title: 'Primero estabiliza',
        detail: `Es una urgencia tiempo-dependiente: quedan ${pending.length} paso(s) crítico(s) por hacer. Sigue el orden ABCDE y revisa las acciones de estabilización y las pruebas inmediatas antes de profundizar en el diagnóstico.`,
      });
    }
  }
  if (s.askedHistory.length < Math.min(3, def.history.length)) {
    hints.push({ id: 'anamnesis', priority: 80, title: 'Completa la anamnesis', detail: 'La mayoría de los diagnósticos se orientan con la historia clínica. Pregunta por la enfermedad actual, antecedentes y medicación antes de pedir pruebas.' });
  }
  if (s.performedExam.length < Math.min(2, def.exam.length)) {
    hints.push({ id: 'exploracion', priority: 70, title: 'Explora al paciente', detail: 'Elige las maniobras dirigidas por tus hipótesis. Compara lados y anota lo que no encaja.' });
  }
  const active = s.hypotheses.filter((h) => h.status === 'activa');
  if (active.length < 2 && s.discoveredClues.length >= 4) {
    hints.push({ id: 'diferencial', priority: 60, title: 'Amplía el diferencial', detail: 'Añade al menos dos hipótesis a la pizarra. Incluye la más probable y la más grave que no debes pasar por alto.' });
  }
  if (active.length > 0 && active.every((h) => Object.keys(h.links).length === 0)) {
    hints.push({ id: 'vincular', priority: 50, title: 'Conecta las pistas', detail: 'En la pizarra, marca qué pistas apoyan o contradicen cada hipótesis. Eso te mostrará qué dato falta.' });
  }
  const missingKey = def.tests.filter((t) => t.relevance === 'clave' && !s.orderedTests.some((o) => o.id === t.test));
  if (missingKey.length > 0 && s.askedHistory.length >= 2) {
    const cats = [...new Set(missingKey.map((t) => TEST_CATEGORY_LABEL[getTest(t.test).category]))];
    hints.push({ id: 'pruebas', priority: 40, title: 'Falta información objetiva', detail: `Hay pruebas que cambiarían tu decisión. Piensa en el área de: ${cats.join(', ')}.` });
  }
  const unnecessary = s.orderedTests.filter((o) => {
    const ct = def.tests.find((t) => t.test === o.id);
    return !ct || ct.relevance === 'baja' || ct.relevance === 'inapropiada';
  });
  if (unnecessary.length >= 3) {
    hints.push({ id: 'sobreestudio', priority: 45, title: 'Cuidado con el sobreestudio', detail: 'Cada prueba debería responder a una pregunta concreta. Las pruebas sin indicación generan falsos positivos, retrasos y costes.' });
  }
  const pending = s.orderedTests.filter((o) => !isResultReady(s, o.id));
  if (pending.length > 0) {
    hints.push({ id: 'esperar', priority: 30, title: 'Resultados pendientes', detail: `Tienes ${pending.length} resultado(s) en curso. Puedes seguir explorando o avanzar el reloj para recibirlos.` });
  }
  if (hints.length === 0) {
    hints.push({ id: 'cerrar', priority: 10, title: '¿Puedes formular el diagnóstico?', detail: 'Comprueba que tu hipótesis principal explica todos los datos relevantes y que ningún hallazgo la contradice. Si es así, pasa a la fase de diagnóstico.' });
  }
  return hints.sort((a, b) => b.priority - a.priority);
}

export interface TutorAnswer {
  found: boolean;
  text: string;
  sources: { kind: 'leccion' | 'articulo' | 'prueba' | 'organo'; id: string; title: string; excerpt: string }[];
}

export function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ\s-]/g, ' ');
}

const STOP = new Set('el la los las un una unos unas de del al a en y o que es por para con sin como se su sus lo le les me mi tu que cual cuales cuando donde porque pero mas muy hay ser son esta este esto estos ese esa eso qué cómo cuál'.split(' ').map(normalize));

function tokens(q: string): string[] {
  return normalize(q).split(/\s+/).filter((t) => t.length > 2 && !STOP.has(t));
}

interface Doc { kind: TutorAnswer['sources'][number]['kind']; id: string; title: string; text: string; excerpt: string }

let index: Doc[] | null = null;
function buildIndex(): Doc[] {
  index ??= [
    ...LESSONS.map((l) => ({ kind: 'leccion' as const, id: l.id, title: l.title, text: normalize([l.title, l.summary, ...l.keyPoints, ...l.sections.map((s) => `${s.heading} ${s.body}`)].join(' ')), excerpt: l.summary })),
    ...ARTICLES.map((a) => ({ kind: 'articulo' as const, id: a.id, title: a.title, text: normalize([a.title, a.discipline, a.summary, ...a.sections.map((s) => `${s.heading} ${s.body}`)].join(' ')), excerpt: a.summary })),
    ...TEST_CATALOG.map((t) => ({ kind: 'prueba' as const, id: t.id, title: t.label, text: normalize(`${t.label} ${t.short} ${t.description}`), excerpt: t.description })),
    ...ORGANS.map((o) => ({ kind: 'organo' as const, id: o.id, title: o.name, text: normalize(`${o.name} ${o.description} ${o.function} ${o.clinical}`), excerpt: o.function })),
  ];
  return index;
}

export function askTutor(question: string): TutorAnswer {
  const qs = tokens(question);
  if (qs.length === 0) return { found: false, text: 'Escribe una pregunta con alguna palabra clave (por ejemplo: «anión gap», «CURB-65», «ictus»).', sources: [] };
  const scored = buildIndex()
    .map((d) => {
      const titleN = normalize(d.title);
      let score = 0;
      for (const t of qs) {
        if (titleN.includes(t)) score += 3;
        const re = new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g');
        score += Math.min(3, (d.text.match(re) ?? []).length);
      }
      return { d, score: score / Math.sqrt(qs.length) };
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  if (scored.length === 0) {
    return {
      found: false,
      text: 'No encuentro contenido fiable sobre eso en la base local de la aplicación. Soy un tutor basado en reglas, no una IA generativa, y prefiero no improvisar. Consulta un libro de texto o una guía clínica actualizada.',
      sources: [],
    };
  }
  return {
    found: true,
    text: 'Esto es lo que encontré en el contenido de la aplicación (texto educativo, pendiente de revisión médica):',
    sources: scored.map(({ d }) => ({ kind: d.kind, id: d.id, title: d.title, excerpt: d.excerpt })),
  };
}
