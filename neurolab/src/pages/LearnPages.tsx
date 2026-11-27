import { useEffect, useMemo, useState } from 'react';
import { allFlashcards, BLOCK_LABEL, caseById, cases, glossary, lessonById, lessons, LEVEL_LABEL, quiz } from '../lib/content';
import { LABS } from '../lib/labs';
import { Empty, FavButton, FichaLink, NoteBox, PageHead, ReviewBadge, useToast } from '../components/common';
import { useStore } from '../hooks/useStore';
import { get, put, type ProgressRec } from '../lib/db';
import { dueQueue, newState, review, type Grade, type SrsState } from '../lib/srs';
import { useSettings } from '../lib/settings';
import { norm } from '../lib/search';
import type { Block, QuizQuestion } from '../data/types';
import { VIEWS, type Shape } from '../diagrams/views';
import { Schematic } from '../components/Schematic';

// ——— Lecciones ———
export function LessonsPage() {
  const { items } = useStore<ProgressRec>('progress');
  const { settings } = useSettings();
  const [level, setLevel] = useState<string>(settings.level);
  const done = new Set(items.filter((p) => p.kind === 'lesson' && p.done).map((p) => p.id));
  const list = lessons.filter((l) => level === 'todos' || l.level === level);
  return (
    <div>
      <PageHead title="Lecciones" sub={`${lessons.length} lecciones de nivel básico a universitario. Completadas: ${done.size}.`} />
      <div className="seg" role="group" aria-label="Nivel" style={{ marginBottom: 12 }}>
        {['todos', 'basico', 'intermedio', 'universitario'].map((l) => (
          <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>{l === 'todos' ? 'Todos' : LEVEL_LABEL[l as keyof typeof LEVEL_LABEL]}</button>
        ))}
      </div>
      <div className="grid">
        {list.map((l) => (
          <a key={l.id} href={`#/leccion/${l.id}`} className="card tile">
            <span className="row"><span className="chip">{LEVEL_LABEL[l.level]}</span><span className="chip">{l.minutes} min</span>{done.has('lesson:' + l.id) ? <span className="chip ok">Completada</span> : null}</span>
            <span className="tile-title">{l.title}</span>
            <span className="tile-sub">{l.summary}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function LessonPage({ id }: { id: string }) {
  const l = lessonById.get(id);
  const { items } = useStore<ProgressRec>('progress');
  const toast = useToast();
  if (!l) return <Empty>Lección no encontrada.</Empty>;
  const done = items.some((p) => p.id === 'lesson:' + id && p.done);
  const blockQuiz = quiz.filter((q) => q.block === l.block).length;
  return (
    <article>
      <PageHead title={l.title} sub={l.summary} crumb={{ label: 'Lecciones', to: '#/lecciones' }}>
        <FavButton id={'lesson:' + l.id} title={l.title} to={`#/leccion/${l.id}`} />
      </PageHead>
      <div className="row" style={{ marginBottom: 12 }}>
        <span className="chip">{LEVEL_LABEL[l.level]}</span>
        <span className="chip">{BLOCK_LABEL[l.block]}</span>
        <span className="chip">{l.minutes} min</span>
        <ReviewBadge status={l.review} />
      </div>
      <div className="split">
        <div className="stack">
          <div className="card">
            <h3>Objetivos</h3>
            <ul>{l.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
          </div>
          {l.sections.map((s) => (
            <section key={s.heading} className="card">
              <h2>{s.heading}</h2>
              {s.body.map((p, i) => <p key={i}>{p}</p>)}
              {s.fichas?.length ? <div className="row">{s.fichas.map((f) => <FichaLink key={f} id={f} />)}</div> : null}
            </section>
          ))}
        </div>
        <div className="stack sticky">
          <div className="card stack">
            <button
              className={done ? 'btn' : 'btn primary'}
              onClick={async () => {
                await put('progress', { id: 'lesson:' + id, kind: 'lesson', done: !done, at: Date.now() });
                toast(done ? 'Marcada como pendiente' : 'Lección completada');
              }}
            >
              {done ? 'Marcar como pendiente' : 'Marcar como completada'}
            </button>
            {l.labs?.map((lab) => {
              const m = LABS.find((x) => x.id === lab);
              return m ? <a key={lab} className="btn" href={`#/lab/${lab}`}>Laboratorio: {m.title}</a> : null;
            })}
            {blockQuiz ? <a className="btn" href={`#/quiz?block=${l.block}`}>Practicar {blockQuiz} preguntas del bloque</a> : null}
          </div>
          <NoteBox target={'lesson:' + l.id} targetTitle={l.title} />
        </div>
      </div>
    </article>
  );
}

// ——— Flashcards con repetición espaciada ———
export function FlashcardsPage() {
  const { items, loaded } = useStore<SrsState>('srs');
  const [block, setBlock] = useState<string>('todos');
  const [flipped, setFlipped] = useState(false);
  const [session, setSession] = useState(0);
  const states = useMemo(() => new Map(items.map((s) => [s.id, s])), [items]);
  const pool = allFlashcards.filter((c) => block === 'todos' || c.block === block);
  // Cola congelada por sesión para que no salte al calificar.
  const queue = useMemo(() => (loaded ? dueQueue(pool, states, Date.now(), 15) : []), [loaded, block, session]); // eslint-disable-line react-hooks/exhaustive-deps
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); setFlipped(false); }, [queue]);
  const card = queue[idx];
  const dueCount = allFlashcards.filter((c) => states.get(c.id) && states.get(c.id)!.due <= Date.now()).length;
  const grade = async (g: Grade) => {
    if (!card) return;
    const prev = states.get(card.id) ?? newState(card.id);
    await put('srs', review(prev, g));
    setFlipped(false);
    setIdx((i) => i + 1);
  };
  return (
    <div>
      <PageHead title="Flashcards" sub={`${allFlashcards.length} tarjetas · ${states.size} estudiadas · ${dueCount} vencidas. Algoritmo SM-2.`} />
      <div className="row" style={{ marginBottom: 12 }}>
        <select aria-label="Bloque" value={block} onChange={(e) => { setBlock(e.target.value); setSession((s) => s + 1); }} style={{ maxWidth: 280 }}>
          <option value="todos">Todos los bloques</option>
          {Object.entries(BLOCK_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="btn small" onClick={() => setSession((s) => s + 1)}>Nueva sesión</button>
      </div>
      {!loaded ? null : !card ? (
        <Empty>No quedan tarjetas pendientes en esta sesión. <button className="btn small" onClick={() => setSession((s) => s + 1)}>Cargar más</button></Empty>
      ) : (
        <div className="stack" style={{ maxWidth: 640, margin: '0 auto' }}>
          <div className="tiny">Tarjeta {idx + 1} de {queue.length} · {states.has(card.id) ? 'repaso' : 'nueva'}</div>
          <div className="flash">
            <button className={`flash-inner card ${flipped ? 'flipped' : ''}`} style={{ width: '100%', border: 0, cursor: 'pointer', font: 'inherit', color: 'inherit' }} onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Respuesta: ' + card.back : 'Pregunta: ' + card.front + '. Pulsa para ver la respuesta.'} data-testid="flashcard">
              <span className="flash-face" aria-hidden={flipped}>{card.front}</span>
              <span className="flash-face back" aria-hidden={!flipped}>{card.back}</span>
            </button>
          </div>
          {flipped ? (
            <div className="row" style={{ justifyContent: 'center' }} role="group" aria-label="¿Qué tal la recordabas?">
              <button className="btn" onClick={() => grade(0)}>Otra vez</button>
              <button className="btn" onClick={() => grade(1)}>Difícil</button>
              <button className="btn primary" onClick={() => grade(2)}>Bien</button>
              <button className="btn" onClick={() => grade(3)}>Fácil</button>
            </div>
          ) : (
            <button className="btn primary" onClick={() => setFlipped(true)}>Mostrar respuesta</button>
          )}
          {card.ficha ? <div className="row">Ficha: <FichaLink id={card.ficha} /></div> : null}
        </div>
      )}
    </div>
  );
}

// ——— Preguntas de opción múltiple ———
export function QuizPage({ block }: { block?: string }) {
  const [filter, setFilter] = useState<string>(block ?? 'todos');
  const pool = useMemo(() => quiz.filter((q) => filter === 'todos' || q.block === filter), [filter]);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  useEffect(() => { setI(0); setChosen(null); setScore({ ok: 0, total: 0 }); }, [filter]);
  const q: QuizQuestion | undefined = pool[i];
  const choose = async (k: number) => {
    if (!q || chosen !== null) return;
    setChosen(k);
    const ok = k === q.answer;
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
    const prev = await get('progress', 'quiz:' + q.id);
    await put('progress', { id: 'quiz:' + q.id, kind: 'quiz', correct: (prev?.correct ?? 0) + (ok ? 1 : 0), wrong: (prev?.wrong ?? 0) + (ok ? 0 : 1), lastCorrect: ok, at: Date.now() });
  };
  return (
    <div>
      <PageHead title="Preguntas" sub={`${quiz.length} preguntas de opción múltiple con explicación de cada error.`} />
      <div className="row" style={{ marginBottom: 12 }}>
        <select aria-label="Bloque" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: 280 }}>
          <option value="todos">Todos los bloques</option>
          {Object.entries(BLOCK_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <span className="chip accent">Sesión: {score.ok}/{score.total}</span>
      </div>
      {!q ? (
        <Empty>Has terminado las {pool.length} preguntas. Resultado: {score.ok}/{score.total}. <button className="btn small" onClick={() => { setI(0); setChosen(null); setScore({ ok: 0, total: 0 }); }}>Repetir</button></Empty>
      ) : (
        <div className="card stack" style={{ maxWidth: 760 }}>
          <div className="row"><span className="tiny">Pregunta {i + 1} de {pool.length}</span><span className="chip">{LEVEL_LABEL[q.level]}</span></div>
          <h2 id="q-stem">{q.stem}</h2>
          <div className="stack" role="group" aria-labelledby="q-stem" style={{ gap: 8 }}>
            {q.options.map((o, k) => {
              const cls = chosen === null ? '' : k === q.answer ? 'correct' : k === chosen ? 'wrong' : '';
              return (
                <button key={k} className={`option ${cls}`} disabled={chosen !== null} onClick={() => choose(k)} data-option={k}>
                  <strong>{String.fromCharCode(65 + k)}.</strong> {o}
                </button>
              );
            })}
          </div>
          {chosen !== null ? (
            <div className={`notice ${chosen === q.answer ? 'ok' : 'bad'}`} aria-live="polite" data-testid="quiz-feedback">
              <span>
                <strong>{chosen === q.answer ? 'Correcto.' : 'Incorrecto.'}</strong> {q.explanation}
                {chosen !== q.answer && q.why[chosen] ? <><br /><em>Sobre tu respuesta:</em> {q.why[chosen]}</> : null}
              </span>
            </div>
          ) : null}
          <div className="row">
            {q.ficha ? <FichaLink id={q.ficha} /> : null}
            <span style={{ flex: 1 }} />
            <button className="btn primary" disabled={chosen === null} onClick={() => { setI((x) => x + 1); setChosen(null); }}>Siguiente</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ——— Identificación visual sobre los esquemas ———
export function IdentifyPage() {
  const views = VIEWS;
  const [viewIdx, setViewIdx] = useState(0);
  const view = views[viewIdx];
  const targets = useMemo(() => {
    const seen = new Set<string>();
    return view.shapes.filter((s) => s.ficha && !seen.has(s.label.replace(/ \((der|izq)\.\)$/, '')) && seen.add(s.label.replace(/ \((der|izq)\.\)$/, '')));
  }, [view]);
  const [ti, setTi] = useState(0);
  const [result, setResult] = useState<{ ok: boolean; picked: string } | null>(null);
  const [score, setScore] = useState({ ok: 0, bad: 0 });
  useEffect(() => { setTi(0); setResult(null); }, [viewIdx]);
  const target = targets[ti % targets.length];
  const baseLabel = (s: Shape) => s.label.replace(/ \((der|izq)\.\)$/, '');
  const pick = async (s: Shape) => {
    if (result) return;
    const ok = baseLabel(s) === baseLabel(target);
    setResult({ ok, picked: s.label });
    setScore((x) => ({ ok: x.ok + (ok ? 1 : 0), bad: x.bad + (ok ? 0 : 1) }));
    const id = `ident:${view.id}`;
    const prev = await get('progress', id);
    await put('progress', { id, kind: 'ident', correct: (prev?.correct ?? 0) + (ok ? 1 : 0), wrong: (prev?.wrong ?? 0) + (ok ? 0 : 1), at: Date.now() });
  };
  return (
    <div>
      <PageHead title="Identificación visual" sub="Toca en el esquema la estructura indicada. Las etiquetas están ocultas." />
      <div className="seg" role="group" aria-label="Esquema" style={{ marginBottom: 12 }}>
        {views.map((v, k) => <button key={v.id} aria-pressed={k === viewIdx} onClick={() => setViewIdx(k)}>{v.title.split(' (')[0]}</button>)}
      </div>
      <div className="split">
        <Schematic view={view} showLabels={!!result} onSelect={pick} selectedId={null} focusIds={result ? new Set(view.shapes.filter((s) => baseLabel(s) === baseLabel(target)).map((s) => s.id)) : null} />
        <div className="card stack sticky" aria-live="polite">
          <h2 data-testid="identify-target">Localiza: {baseLabel(target)}</h2>
          <p className="tiny">{view.note}</p>
          {result ? (
            <div className={`notice ${result.ok ? 'ok' : 'bad'}`}><span>{result.ok ? '¡Correcto!' : `Has tocado «${result.picked}». La estructura correcta queda resaltada.`}</span></div>
          ) : null}
          <p>Aciertos: {score.ok} · Errores: {score.bad}</p>
          <button className="btn primary" disabled={!result} onClick={() => { setTi((x) => x + 1); setResult(null); }}>Siguiente</button>
        </div>
      </div>
    </div>
  );
}

// ——— Casos ———
export function CasesPage() {
  const { items } = useStore<ProgressRec>('progress');
  return (
    <div>
      <PageHead title="Casos educativos" sub="Razonamiento anatómico paso a paso. Casos ficticios, sin valor diagnóstico." />
      <div className="grid">
        {cases.map((c) => {
          const p = items.find((x) => x.id === 'case:' + c.id);
          return (
            <a key={c.id} className="card tile" href={`#/caso/${c.id}`}>
              <span className="row"><span className="chip">{LEVEL_LABEL[c.level]}</span>{p?.done ? <span className="chip ok">{Math.round((p.score ?? 0) * 100)} %</span> : null}</span>
              <span className="tile-title">{c.title}</span>
              <span className="tile-sub">{c.vignette.slice(0, 110)}…</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

export function CasePage({ id }: { id: string }) {
  const c = caseById.get(id);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  if (!c) return <Empty>Caso no encontrado.</Empty>;
  const finished = answers.length === c.steps.length;
  const choose = async (k: number) => {
    const next = [...answers, k];
    setAnswers(next);
    if (next.length === c.steps.length) {
      const ok = next.filter((a, i) => a === c.steps[i].answer).length;
      await put('progress', { id: 'case:' + c.id, kind: 'case', done: true, score: ok / c.steps.length, at: Date.now() });
    }
  };
  const answered = answers.length > step;
  return (
    <article>
      <PageHead title={c.title} crumb={{ label: 'Casos', to: '#/casos' }} />
      <div className="split">
        <div className="stack">
          <div className="card"><p>{c.vignette}</p><p className="tiny">{c.disclaimer}</p></div>
          {c.steps.slice(0, step + 1).map((s, i) => (
            <div key={i} className="card stack">
              <h3>Paso {i + 1}. {s.prompt}</h3>
              <div className="stack" style={{ gap: 8 }}>
                {s.options.map((o, k) => {
                  const a = answers[i];
                  const cls = a === undefined ? '' : k === s.answer ? 'correct' : k === a ? 'wrong' : '';
                  return <button key={k} className={`option ${cls}`} disabled={a !== undefined} onClick={() => choose(k)}>{o}</button>;
                })}
              </div>
              {answers[i] !== undefined ? <div className={`notice ${answers[i] === s.answer ? 'ok' : 'bad'}`} aria-live="polite"><span>{s.feedback}</span></div> : null}
            </div>
          ))}
          {answered && !finished ? <button className="btn primary" onClick={() => setStep(step + 1)}>Siguiente paso</button> : null}
          {finished ? (
            <div className="card">
              <h3>Resultado: {answers.filter((a, i) => a === c.steps[i].answer).length}/{c.steps.length}</h3>
              <p>{c.teaching}</p>
              <button className="btn" onClick={() => { setStep(0); setAnswers([]); }}>Repetir caso</button>
            </div>
          ) : null}
        </div>
        <div className="card sticky">
          <h3>Fichas relacionadas</h3>
          <div className="row">{c.fichas.map((f) => <FichaLink key={f} id={f} />)}</div>
        </div>
      </div>
    </article>
  );
}

// ——— Glosario ———
export function GlossaryPage({ term }: { term?: string }) {
  const [q, setQ] = useState(term ?? '');
  const list = glossary.filter((g) => !q || norm(g.term + ' ' + (g.la ?? '') + ' ' + g.def).includes(norm(q))).sort((a, b) => a.term.localeCompare(b.term, 'es'));
  return (
    <div>
      <PageHead title="Glosario" sub={`${glossary.length} términos.`} />
      <input type="search" aria-label="Buscar en el glosario" placeholder="Buscar término" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 360, marginBottom: 12 }} />
      <div className="card">
        <dl className="facts">
          {list.map((g) => (
            <div key={g.term} style={{ display: 'contents' }}>
              <dt>{g.term}{g.la ? <> · <em>{g.la}</em></> : null}</dt>
              <dd>{g.def} {g.ficha ? <FichaLink id={g.ficha} /> : null}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export const BLOCKS = Object.keys(BLOCK_LABEL) as Block[];
