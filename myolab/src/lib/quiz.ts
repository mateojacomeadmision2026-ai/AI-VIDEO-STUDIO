import { muscles, nerves, nerveById, regionById, movementLabel, lessons, muscleById } from '../data';
import type { Muscle } from '../data/types';
import { rng, shuffle } from './rng';
import { nerveText } from './cards';

export interface Question {
  id: string; topic: string; region?: string; prompt: string; options: string[]; answer: number;
  explain: string; /** explicación específica por opción incorrecta */
  wrongExplain: Record<number, string>; href?: string;
}

function primaryNerve(m: Muscle) { return m.n[0]; }

function nerveQuestion(m: Muscle, r: () => number): Question {
  const correct = nerveText(m);
  const pool = nerves.filter((n) => !m.n.includes(n.id) && !(m.n.some((x) => nerveById.get(x)?.parent === n.id || nerveById.get(n.id)?.parent === x)));
  const sameGroup = pool.filter((n) => n.group === nerveById.get(primaryNerve(m))?.group);
  const distractors = shuffle(sameGroup.length >= 3 ? sameGroup : pool, r).slice(0, 3);
  const opts = shuffle([correct, ...distractors.map((d) => d.es)], r);
  const answer = opts.indexOf(correct);
  const wrongExplain: Record<number, string> = {};
  opts.forEach((o, i) => {
    if (i === answer) return;
    const nv = distractors.find((d) => d.es === o)!;
    const inn = muscles.filter((x) => x.n.includes(nv.id)).slice(0, 4).map((x) => x.es);
    wrongExplain[i] = `${nv.es} ${inn.length ? `inerva, entre otros: ${inn.join(', ')}` : 'no inerva músculos incluidos en esta ficha'}.`;
  });
  return { id: `q:n:${m.id}`, topic: 'inervación', region: m.region, prompt: `¿Qué nervio inerva el músculo ${m.es.toLowerCase()}?`, options: opts, answer,
    explain: `${m.es}: ${correct}.${m.nNote ? ' ' + m.nNote : ''}${m.pitfall ? ' ' + m.pitfall : ''}`, wrongExplain, href: `/musculo/${m.id}` };
}

function actionQuestion(m: Muscle, r: () => number): Question | null {
  if (!m.a1.length) return null;
  const correctKey = m.a1[0];
  const mine = new Set([...m.a1, ...m.a2]);
  const candidates = Array.from(new Set(muscles.flatMap((x) => x.a1))).filter((a) => !mine.has(a));
  const sameJoint = candidates.filter((a) => a.split(':')[0] === correctKey.split(':')[0]);
  const distract = shuffle(sameJoint, r).slice(0, 2);
  const rest = shuffle(candidates.filter((a) => !distract.includes(a)), r).slice(0, 3 - distract.length);
  const keys = shuffle([correctKey, ...distract, ...rest], r);
  const opts = keys.map(movementLabel);
  const answer = keys.indexOf(correctKey);
  const wrongExplain: Record<number, string> = {};
  keys.forEach((k, i) => {
    if (i === answer) return;
    const doers = muscles.filter((x) => x.a1.includes(k)).slice(0, 3).map((x) => x.es);
    wrongExplain[i] = `«${movementLabel(k)}» no es acción registrada del ${m.es.toLowerCase()}; la realizan, p. ej.: ${doers.join(', ')}.`;
  });
  return { id: `q:a:${m.id}`, topic: 'acción', region: m.region, prompt: `¿Cuál es una acción principal del ${m.es.toLowerCase()}?`, options: opts, answer,
    explain: `Acciones principales: ${m.a1.map(movementLabel).join('; ')}.${m.a2.length ? ' Secundarias: ' + m.a2.map(movementLabel).join('; ') + '.' : ''}`, wrongExplain, href: `/musculo/${m.id}` };
}

function insertionQuestion(m: Muscle, r: () => number): Question {
  const others = shuffle(muscles.filter((x) => x.region === m.region && x.id !== m.id && x.i !== m.i), r).slice(0, 3);
  const opts = shuffle([m.i, ...others.map((o) => o.i)], r);
  const answer = opts.indexOf(m.i);
  const wrongExplain: Record<number, string> = {};
  opts.forEach((o, i) => { if (i !== answer) { const who = others.find((x) => x.i === o)!; wrongExplain[i] = `Esa es la inserción del ${who.es.toLowerCase()}.`; } });
  return { id: `q:i:${m.id}`, topic: 'origen/inserción', region: m.region, prompt: `¿Dónde se inserta el ${m.es.toLowerCase()}?`, options: opts, answer,
    explain: `Origen: ${m.o}. Inserción: ${m.i}.`, wrongExplain, href: `/musculo/${m.id}` };
}

function regionQuestion(m: Muscle, r: () => number): Question {
  const correct = regionById.get(m.region)!.es;
  const pool = Array.from(regionById.values()).filter((x) => x.id !== m.region).map((x) => x.es);
  const opts = shuffle([correct, ...shuffle(pool, r).slice(0, 3)], r);
  return { id: `q:r:${m.id}`, topic: 'región', region: m.region, prompt: `¿En qué región se clasifica el ${m.es.toLowerCase()}?`, options: opts, answer: opts.indexOf(correct),
    explain: `${m.es}: ${correct} — ${m.group}.`, wrongExplain: {}, href: `/musculo/${m.id}` };
}

export interface QuizOptions { region?: string; topics?: string[]; count?: number; seed?: number; includeLessons?: boolean }

export function makeQuiz(opts: QuizOptions = {}): Question[] {
  const r = rng(opts.seed ?? Date.now());
  const pool = muscles.filter((m) => !opts.region || m.region === opts.region);
  const qs: Question[] = [];
  for (const m of pool) {
    qs.push(nerveQuestion(m, r));
    const a = actionQuestion(m, r); if (a) qs.push(a);
    qs.push(insertionQuestion(m, r));
    qs.push(regionQuestion(m, r));
  }
  if (opts.includeLessons !== false && !opts.region) {
    for (const l of lessons) l.quiz.forEach((q, i) => qs.push({ id: `q:l:${l.id}:${i}`, topic: l.topic.toLowerCase(), prompt: q.q, options: q.options, answer: q.answer, explain: q.explain, wrongExplain: {}, href: `/lecciones/${l.id}` }));
  }
  const filtered = opts.topics?.length ? qs.filter((q) => opts.topics!.includes(q.topic)) : qs;
  return shuffle(filtered, r).slice(0, opts.count ?? 10);
}

export function questionMuscle(q: Question) {
  const m = q.id.match(/^q:[nair]:(.+)$/);
  return m ? muscleById.get(m[1]) : undefined;
}
