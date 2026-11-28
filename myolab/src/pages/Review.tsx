import { useMemo, useState } from 'react';
import { regions, cases, muscles, joints } from '../data';
import { allCards } from '../lib/cards';
import { isDue, newCard, review, type SrsState } from '../lib/srs';
import { makeQuiz, type Question } from '../lib/quiz';
import { useUser, weakTopics } from '../lib/store';
import { PageTitle, Segmented, Notice, Empty } from '../components/ui';
import { BodyMap, MAP_LABELS } from '../components/BodyMap';
import { SarcomereSVG, BAND_LABELS, type Band } from '../components/SarcomereSVG';
import { JointDiagram } from '../components/JointDiagram';
import { navigate } from '../lib/router';
import { rng, shuffle } from '../lib/rng';

const TABS = [{ value: 'flashcards', label: 'Flashcards' }, { value: 'test', label: 'Test' }, { value: 'identificacion', label: 'Identificación' }, { value: 'casos', label: 'Casos' }] as const;

export function Review({ tab, query }: { tab?: string; query: URLSearchParams }) {
  const t = (TABS.find((x) => x.value === tab)?.value ?? 'flashcards') as (typeof TABS)[number]['value'];
  return (
    <>
      <PageTitle title="Repaso" lead="Repetición espaciada, preguntas con explicación de errores, identificación visual y casos educativos." />
      <Segmented label="Modo de repaso" value={t} onChange={(v) => navigate(`/repaso/${v}`)} options={TABS.map((x) => ({ ...x }))} />
      <div style={{ marginTop: 16 }}>
        {t === 'flashcards' && <Flashcards />}
        {t === 'test' && <Quiz />}
        {t === 'identificacion' && <VisualId />}
        {t === 'casos' && <Cases focus={query.get('c') ?? undefined} />}
      </div>
    </>
  );
}

function Flashcards() {
  const { srs, setSrs } = useUser();
  const [deck, setDeck] = useState('todos');
  const [flip, setFlip] = useState(false);
  const [sessionNew, setSessionNew] = useState(0);
  const cards = useMemo(() => allCards(), []);
  const pool = cards.filter((c) => deck === 'todos' || c.deck === deck);
  const due = pool.filter((c) => srs[c.id] && isDue(srs[c.id]));
  const fresh = pool.filter((c) => !srs[c.id]);
  const queue = [...due, ...(sessionNew < 15 ? fresh.slice(0, 1) : [])];
  const card = queue[0];
  const grade = (g: 0 | 1 | 2 | 3) => {
    if (!card) return;
    const prev: SrsState = srs[card.id] ?? newCard();
    if (!srs[card.id]) setSessionNew((n) => n + 1);
    setSrs(card.id, review(prev, g));
    setFlip(false);
  };
  return (
    <div className="stack" style={{ maxWidth: 680 }}>
      <div className="hstack"><label className="lbl" htmlFor="deck">Mazo</label>
        <select id="deck" value={deck} onChange={(e) => { setDeck(e.target.value); setFlip(false); }} style={{ maxWidth: 320 }}>
          <option value="todos">Todos</option>{regions.map((r) => <option key={r.id} value={r.id}>{r.es}</option>)}<option value="glosario">Glosario</option>
        </select></div>
      <p className="small muted">{due.length} pendientes · {fresh.length} nuevas · {pool.length - fresh.length} iniciadas · límite de 15 nuevas por sesión</p>
      {card ? (
        <div className="card flash" data-testid="flashcard">
          <div className="face" aria-live="polite">
            <div className="small muted" style={{ marginBottom: 8 }}>{srs[card.id] ? 'Repaso' : 'Nueva'}</div>
            <strong>{card.front}</strong>
            {flip && <p style={{ fontSize: '1rem', marginTop: 16 }}>{card.back}</p>}
            {flip && card.href && <a className="small" href={`#${card.href}`}>Abrir ficha</a>}
          </div>
          {!flip ? <button className="btn primary" style={{ width: '100%' }} onClick={() => setFlip(true)}>Mostrar respuesta</button> : (
            <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              <button className="btn small" onClick={() => grade(0)}>Otra vez</button>
              <button className="btn small" onClick={() => grade(1)}>Difícil</button>
              <button className="btn small primary" onClick={() => grade(2)}>Bien</button>
              <button className="btn small" onClick={() => grade(3)}>Fácil</button>
            </div>
          )}
        </div>
      ) : <Empty>No hay tarjetas pendientes en este mazo. ¡Buen trabajo! Vuelve más tarde o elige otro mazo.</Empty>}
      <p className="small muted">Algoritmo: variante de SM-2 (intervalos crecientes según tu calificación). Progreso guardado en este dispositivo.</p>
    </div>
  );
}

function Quiz() {
  const { recordQuiz, quiz } = useUser();
  const [region, setRegion] = useState('');
  const [topic, setTopic] = useState('');
  const [qs, setQs] = useState<Question[] | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<Question[]>([]);
  const start = (list?: Question[]) => { setQs(list ?? makeQuiz({ region: region || undefined, topics: topic ? [topic] : undefined, count: 10 })); setI(0); setPicked(null); setWrong([]); };
  const weak = weakTopics(quiz);
  if (!qs) return (
    <div className="card stack" style={{ maxWidth: 640 }}>
      <div className="field"><label htmlFor="qreg">Región</label><select id="qreg" value={region} onChange={(e) => setRegion(e.target.value)}><option value="">Todas (incluye preguntas de lecciones)</option>{regions.map((r) => <option key={r.id} value={r.id}>{r.es}</option>)}</select></div>
      <div className="field"><label htmlFor="qtop">Tema</label><select id="qtop" value={topic} onChange={(e) => setTopic(e.target.value)}><option value="">Todos</option><option value="inervación">Inervación</option><option value="acción">Acción</option><option value="origen/inserción">Origen / inserción</option><option value="región">Región</option></select></div>
      {weak.length > 0 && <Notice kind="info">Temas con más errores: {weak.join(', ')}.</Notice>}
      <button className="btn primary" onClick={() => start()}>Comenzar test (10 preguntas)</button>
    </div>
  );
  const q = qs[i];
  if (!q) {
    const score = qs.length - wrong.length;
    return (
      <div className="card stack" style={{ maxWidth: 640 }} data-testid="quiz-summary">
        <h2 style={{ margin: 0 }}>Resultado: {score} / {qs.length}</h2>
        {wrong.length > 0 && <><p>Repasa:</p><ul>{wrong.map((w) => <li key={w.id}>{w.prompt} — <a href={`#${w.href}`}>ver</a></li>)}</ul><button className="btn" onClick={() => start(wrong)}>Repetir solo los fallos</button></>}
        <button className="btn primary" onClick={() => setQs(null)}>Nuevo test</button>
      </div>
    );
  }
  const answer = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === q.answer;
    recordQuiz(q.topic, ok);
    if (!ok) setWrong((w) => [...w, q]);
  };
  return (
    <div className="card stack" style={{ maxWidth: 680 }} data-testid="quiz">
      <div className="progress" aria-hidden><span style={{ width: `${(i / qs.length) * 100}%` }} /></div>
      <div className="small muted">Pregunta {i + 1} de {qs.length} · {q.topic}</div>
      <h2 style={{ margin: 0 }}>{q.prompt}</h2>
      <div role="group" aria-label="Opciones">{q.options.map((o, k) => <button key={k} className={`opt ${picked !== null && k === q.answer ? 'right' : ''} ${picked === k && k !== q.answer ? 'wrong' : ''}`} onClick={() => answer(k)} disabled={picked !== null}>{o}</button>)}</div>
      {picked !== null && (
        <div role="status" className="stack">
          <p style={{ margin: 0 }}><strong>{picked === q.answer ? '✓ Correcto.' : '✗ Incorrecto.'}</strong> {q.explain}</p>
          {picked !== q.answer && q.wrongExplain[picked] && <p className="small" style={{ margin: 0 }}><strong>Por qué no:</strong> {q.wrongExplain[picked]}</p>}
          {q.href && <a className="small" href={`#${q.href}`}>Abrir referencia</a>}
          <button className="btn primary" onClick={() => { setI(i + 1); setPicked(null); }}>{i + 1 < qs.length ? 'Siguiente' : 'Ver resultado'}</button>
        </div>
      )}
    </div>
  );
}

const MAP_TO_REGION: Record<string, string[]> = { cabeza: ['cabeza'], cuello: ['cuello'], torax: ['torax'], espalda: ['espalda'], abdomen: ['abdomen'], pelvis: ['pelvis', 'perine'], hombro: ['cintura-escapular'], brazo: ['miembro-superior'], antebrazo: ['miembro-superior'], mano: ['miembro-superior'], cadera: ['miembro-inferior'], muslo: ['miembro-inferior'], pierna: ['miembro-inferior'], pie: ['miembro-inferior'] };
const GROUP_TO_MAP: [RegExp, string[]][] = [[/^Brazo/, ['brazo']], [/^Antebrazo/, ['antebrazo']], [/^Mano/, ['mano']], [/^Región glútea/, ['cadera']], [/^Región anterior de la cadera/, ['abdomen', 'pelvis', 'muslo']], [/^Muslo/, ['muslo']], [/^Pierna/, ['pierna']], [/^Pie$/, ['pie']]];
export function correctMapIds(m: (typeof muscles)[number]): string[] {
  for (const [re, ids] of GROUP_TO_MAP) if (re.test(m.group)) return ids;
  return Object.entries(MAP_TO_REGION).filter(([, r]) => r.includes(m.region)).map(([k]) => k);
}

function VisualId() {
  const [mode, setMode] = useState<'region' | 'sarcomero' | 'movimiento'>('region');
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const [picked, setPicked] = useState<string | null>(null);
  const r = rng(seed);
  const next = () => { setSeed(Math.floor(Math.random() * 1e9)); setPicked(null); };
  const { recordQuiz } = useUser();
  const muscle = muscles[Math.floor(r() * muscles.length)];
  const bands: Band[] = ['z', 'm', 'a', 'i', 'h', 'fino', 'grueso'];
  const band = bands[Math.floor(r() * bands.length)];
  const animated = joints.flatMap((j) => j.movements.filter((m) => m.anim).map((m) => ({ j, m })));
  const target = animated[Math.floor(r() * animated.length)];
  const movOpts = shuffle([target, ...shuffle(animated.filter((x) => x.j.id === target.j.id && x.m.id !== target.m.id), r).slice(0, 2), ...shuffle(animated.filter((x) => x.j.id !== target.j.id), r).slice(0, 1)], r);
  const ok = (good: boolean) => recordQuiz('identificación visual', good);
  return (
    <div className="stack">
      <Segmented label="Tipo de identificación" value={mode} onChange={(v) => { setMode(v); next(); }} options={[{ value: 'region', label: 'Región corporal' }, { value: 'sarcomero', label: 'Bandas del sarcómero' }, { value: 'movimiento', label: 'Movimiento' }]} />
      {mode === 'region' && (
        <div className="split">
          <div className="svgbox"><BodyMap view={muscle.region === 'espalda' || /glútea|posterior/i.test(muscle.group) ? 'posterior' : 'anterior'} selected={picked ?? undefined} highlight={picked ? correctMapIds(muscle) : []} onSelect={(id) => { if (picked) return; setPicked(id); ok(correctMapIds(muscle).includes(id)); }} /></div>
          <div className="card stack">
            <h2 style={{ margin: 0 }}>¿Dónde se localiza el músculo {muscle.es.toLowerCase()}?</h2>
            <p className="small muted">Toca la región en el esquema.</p>
            {picked && <p role="status">{correctMapIds(muscle).includes(picked) ? '✓ Correcto.' : `✗ Elegiste ${MAP_LABELS[picked]}.`} Se sitúa en: {correctMapIds(muscle).map((x) => MAP_LABELS[x]).join(' / ')} ({muscle.group}).</p>}
            {picked && <button className="btn primary" onClick={next}>Siguiente</button>}
          </div>
        </div>
      )}
      {mode === 'sarcomero' && (
        <div className="stack">
          <h2 style={{ margin: 0 }}>Señala: {BAND_LABELS[band]}</h2>
          <div className="svgbox"><SarcomereSVG L={2.5} labels={false} highlight={picked as Band | null} onPick={(b) => { if (picked) return; setPicked(b); ok(b === band); }} /></div>
          {picked && <p role="status">{picked === band ? '✓ Correcto.' : `✗ Seleccionaste ${BAND_LABELS[picked as Band]}.`}</p>}
          {picked && <button className="btn primary" onClick={next}>Siguiente</button>}
        </div>
      )}
      {mode === 'movimiento' && (
        <div className="split">
          <div className="svgbox"><JointDiagram jointId={target.j.id} movement={target.m} angle={target.m.anim!.to} active /></div>
          <div className="card stack">
            <h2 style={{ margin: 0 }}>¿Qué movimiento muestra el esquema? <span className="small muted">({target.j.es})</span></h2>
            {movOpts.map((o) => { const key = `${o.j.id}:${o.m.id}`; const good = key === `${target.j.id}:${target.m.id}`; return <button key={key} className={`opt ${picked && good ? 'right' : ''} ${picked === key && !good ? 'wrong' : ''}`} disabled={!!picked} onClick={() => { setPicked(key); ok(good); }}>{o.m.es} — {o.j.es}</button>; })}
            {picked && <p role="status" className="small">El esquema parte de la posición {target.m.anim!.from}° y termina en {target.m.anim!.to}°.</p>}
            {picked && <button className="btn primary" onClick={next}>Siguiente</button>}
          </div>
        </div>
      )}
    </div>
  );
}

function Cases({ focus }: { focus?: string }) {
  const [open, setOpen] = useState<string | undefined>(focus);
  const [ans, setAns] = useState<Record<string, number>>({});
  const { recordQuiz } = useUser();
  const c = cases.find((x) => x.id === open);
  if (!c) return (
    <ul className="list">{cases.map((x) => <li key={x.id}><button className="row" onClick={() => setOpen(x.id)}><span className="grow">{x.title}<div className="sub">{x.vignette.slice(0, 100)}…</div></span></button></li>)}</ul>
  );
  return (
    <article className="stack" style={{ maxWidth: 760 }}>
      <button className="btn ghost small" onClick={() => setOpen(undefined)} style={{ alignSelf: 'flex-start' }}>← Todos los casos</button>
      <h2 style={{ margin: 0 }}>{c.title}</h2>
      <div className="card"><p style={{ margin: 0 }}>{c.vignette}</p></div>
      {c.questions.map((q, i) => {
        const k = `${c.id}:${i}`; const a = ans[k];
        return (
          <fieldset key={k} className="card" style={{ border: 0 }}>
            <legend style={{ fontWeight: 650 }}>{i + 1}. {q.q}</legend>
            {q.options.map((o, j) => <button key={j} className={`opt ${a !== undefined && j === q.answer ? 'right' : ''} ${a === j && j !== q.answer ? 'wrong' : ''}`} disabled={a !== undefined} onClick={() => { setAns({ ...ans, [k]: j }); recordQuiz('casos clínicos', j === q.answer); }}>{o}</button>)}
            {a !== undefined && <p className="small" role="status">{a === q.answer ? '✓ ' : '✗ '}{q.explain}</p>}
          </fieldset>
        );
      })}
      <section className="card"><h3 style={{ marginTop: 0 }}>Para recordar</h3><ul>{c.takeaways.map((t) => <li key={t}>{t}</li>)}</ul>
        <ul className="pill-list">{c.related.map((r) => <li key={r}><a className="pill" href={`#/musculo/${r}`}>{muscles.find((m) => m.id === r)?.es}</a></li>)}</ul></section>
      <Notice>Caso ficticio con fines educativos. No usar para diagnóstico ni tratamiento.</Notice>
    </article>
  );
}
