import { useState } from 'react';
import { lessons, lessonById, muscleById, sourceById } from '../data';
import { useUser } from '../lib/store';
import { Diagram } from '../components/Diagrams';
import { Notice, PageTitle, Segmented } from '../components/ui';
import { levelName } from '../lib/text';
import { Icon } from '../components/Icon';
import type { QuizItem } from '../data/types';

export function Lessons() {
  const { lessons: st, settings } = useUser();
  const [lvl, setLvl] = useState<'todos' | 'basico' | 'intermedio' | 'universitario'>(settings.level);
  const list = lessons.filter((l) => lvl === 'todos' || l.level === lvl);
  const topics = Array.from(new Set(list.map((l) => l.topic)));
  return (
    <>
      <PageTitle title="Lecciones" lead="Contenidos preescritos de nivel básico a universitario: histología, fisiología, anatomía funcional, desarrollo y clínica." />
      <Segmented label="Nivel" value={lvl} onChange={setLvl} options={[{ value: 'todos', label: 'Todos' }, { value: 'basico', label: 'Básico' }, { value: 'intermedio', label: 'Intermedio' }, { value: 'universitario', label: 'Universitario' }]} />
      {topics.map((t) => (
        <section key={t}><h2>{t}</h2>
          <ul className="list">{list.filter((l) => l.topic === t).map((l) => <li key={l.id}><a className="row" href={`#/lecciones/${l.id}`}>
            <span className="grow">{l.title}<div className="sub">{levelName[l.level]} · {l.minutes} min · {l.summary}</div></span>
            {st[l.id]?.done && <span className="badge ok"><Icon name="check" size={14} />Hecha</span>}
            <span className="chev"><Icon name="chevron" size={16} /></span></a></li>)}</ul>
        </section>
      ))}
    </>
  );
}

function MiniQuiz({ items, onDone }: { items: QuizItem[]; onDone: (score: number) => void }) {
  const [ans, setAns] = useState<Record<number, number>>({});
  const all = Object.keys(ans).length === items.length;
  const score = items.filter((q, i) => ans[i] === q.answer).length;
  return (
    <div className="stack">
      {items.map((q, i) => (
        <fieldset key={i} className="card" style={{ border: 0 }}>
          <legend style={{ fontWeight: 650 }}>{q.q}</legend>
          {q.options.map((o, k) => {
            const chosen = ans[i] === k; const done = ans[i] !== undefined;
            return <button key={k} className={`opt ${done && k === q.answer ? 'right' : ''} ${chosen && k !== q.answer ? 'wrong' : ''}`} disabled={done} onClick={() => setAns({ ...ans, [i]: k })}>{o}</button>;
          })}
          {ans[i] !== undefined && <p className="small" role="status">{ans[i] === q.answer ? '✓ Correcto. ' : '✗ Incorrecto. '}{q.explain}</p>}
        </fieldset>
      ))}
      {all && <button className="btn primary" onClick={() => onDone(score / items.length)}>Marcar lección como completada ({score}/{items.length})</button>}
    </div>
  );
}

export function LessonPage({ id }: { id: string }) {
  const l = lessonById.get(id);
  const { markLesson, lessons: st } = useUser();
  if (!l) return <div className="card"><h1 className="large">Lección no encontrada</h1></div>;
  return (
    <article className="stack" style={{ maxWidth: 820 }}>
      <PageTitle title={l.title} lead={`${levelName[l.level]} · ${l.minutes} min · ${l.topic}`} />
      {st[l.id]?.done && <span className="badge ok">Completada {st[l.id].score !== undefined ? `· ${Math.round((st[l.id].score ?? 0) * 100)} %` : ''}</span>}
      {l.sections.map((s) => <section key={s.h}><h2>{s.h}</h2>{s.p.map((p, i) => <p key={i}>{p}</p>)}{s.diagram && <Diagram id={s.diagram} />}</section>)}
      <section className="card"><h2 style={{ marginTop: 0 }}>Puntos clave</h2><ul>{l.keyPoints.map((k) => <li key={k}>{k}</li>)}</ul></section>
      {l.related.length > 0 && <section><h3>Fichas relacionadas</h3><ul className="pill-list">{l.related.map((r) => <li key={r}><a className="pill" href={`#/musculo/${r}`}>{muscleById.get(r)?.es ?? r}</a></li>)}</ul></section>}
      <section><h2>Comprueba lo aprendido</h2><MiniQuiz items={l.quiz} onDone={(s) => markLesson(l.id, s)} /></section>
      <p className="small muted">Fuentes de contraste: {l.src.map((s) => sourceById.get(s)?.title).join('; ')}. Texto de redacción propia, pendiente de revisión experta.</p>
      <Notice kind="info">Contenido educativo; no sustituye la formación clínica supervisada.</Notice>
    </article>
  );
}
