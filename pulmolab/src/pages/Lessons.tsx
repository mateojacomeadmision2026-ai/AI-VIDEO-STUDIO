import { LECCIONES, PREGUNTAS, NIVEL_LABEL, TEMA_LABEL, LAB_LABEL } from '../content';
import type { Tema } from '../content/types';
import { useUser } from '../store';
import { Icon } from '../components/Icon';
import { FichaLink, NoteEditor, Progress, FavButton } from '../components/Common';
import { QuestionCard } from '../components/QuestionCard';
import { recommendations } from '../lib/tutor';

export function LearnHub() {
  const user = useUser();
  const recs = recommendations(user);
  const tiles = [
    { href: '#/lecciones', icon: 'book', t: 'Lecciones', d: 'De nivel básico a universitario.' },
    { href: '#/flashcards', icon: 'cards', t: 'Flashcards', d: 'Repetición espaciada.' },
    { href: '#/quiz', icon: 'quiz', t: 'Preguntas', d: 'Opción múltiple con explicación de errores.' },
    { href: '#/identificar', icon: 'target', t: 'Identificación visual', d: 'Localiza estructuras en los diagramas.' },
    { href: '#/casos', icon: 'case', t: 'Casos educativos', d: 'Razonamiento anatomoclínico paso a paso.' },
    { href: '#/tutor', icon: 'tutor', t: 'Tutor offline', d: 'Respuestas preescritas y recomendaciones.' },
    { href: '#/glosario', icon: 'glossary', t: 'Glosario', d: 'Términos y definiciones.' },
    { href: '#/fichas', icon: 'cards', t: 'Fichas', d: 'Estructuras, relaciones y clínica.' },
  ];
  return (
    <div className="stack">
      {recs.length > 0 && (
        <div className="card">
          <h2>Tu siguiente paso</h2>
          <ul className="list">{recs.slice(0, 3).map((r) => <li key={r.href}><a className="list-link" href={r.href}><div><div className="t">{r.title}</div><div className="s">{r.reason}</div></div><span className="chev"><Icon name="chevron" /></span></a></li>)}</ul>
        </div>
      )}
      <div className="grid">
        {tiles.map((t) => (
          <a key={t.href} className="card tile" href={t.href}><span className="icon"><Icon name={t.icon} /></span><strong>{t.t}</strong><p>{t.d}</p></a>
        ))}
      </div>
    </div>
  );
}

export function LessonsPage() {
  const { progress } = useUser();
  const temas = Object.keys(TEMA_LABEL) as Tema[];
  const done = LECCIONES.filter((l) => progress[l.id]?.done).length;
  return (
    <div className="stack">
      <div className="card"><Progress value={done / LECCIONES.length} label={`${done} de ${LECCIONES.length} lecciones completadas`} /></div>
      {temas.map((t) => (
        <section key={t} className="card" aria-labelledby={`tema-${t}`}>
          <h2 id={`tema-${t}`}>{TEMA_LABEL[t]}</h2>
          <ul className="list">
            {LECCIONES.filter((l) => l.tema === t).map((l) => (
              <li key={l.id}>
                <a className="list-link" href={`#/leccion/${l.id}`}>
                  <div><div className="t">{l.titulo}</div><div className="s">{NIVEL_LABEL[l.nivel]} · {l.duracionMin} min{progress[l.id]?.done ? ' · ✓ completada' : ''}</div></div>
                  <span className="chev"><Icon name="chevron" /></span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function LessonPage({ id }: { id: string }) {
  const l = LECCIONES.find((x) => x.id === id);
  const { progress, markLesson, toast } = useUser();
  if (!l) return <div className="card"><h2>Lección no encontrada</h2><a href="#/lecciones">Ver lecciones</a></div>;
  const done = !!progress[l.id]?.done;
  const qs = l.preguntas.map((qid) => PREGUNTAS.find((q) => q.id === qid)!).filter(Boolean);
  const idx = LECCIONES.indexOf(l);
  const next = LECCIONES[idx + 1];
  return (
    <article className="stack prose">
      <div className="card">
        <div className="row"><span className="badge accent">{TEMA_LABEL[l.tema]}</span><span className="badge">{NIVEL_LABEL[l.nivel]}</span><span className="badge">{l.duracionMin} min</span><span className="spacer" /><FavButton id={`leccion:${l.id}`} label={l.titulo} /></div>
        <h2 style={{ marginTop: 10 }}>{l.titulo}</h2>
        <h3>Objetivos</h3>
        <ul>{l.objetivos.map((o) => <li key={o}>{o}</li>)}</ul>
      </div>
      {l.secciones.map((s) => (
        <section key={s.titulo} className="card lesson-section">
          <h3>{s.titulo}</h3>
          {s.texto.map((p, i) => <p key={i}>{p}</p>)}
          {s.puntosClave && <ul className="keypoints" aria-label="Puntos clave">{s.puntosClave.map((k) => <li key={k}>{k}</li>)}</ul>}
        </section>
      ))}
      {(l.fichas.length > 0 || l.laboratorio) && (
        <div className="card">
          <h3>Explora</h3>
          {l.laboratorio && <p><a className="btn small" href={`#/lab/${l.laboratorio}`}><Icon name="flask" /> Laboratorio: {LAB_LABEL[l.laboratorio]}</a></p>}
          {l.fichas.length > 0 && <p className="small">Fichas: {l.fichas.map((f, i) => <span key={f}>{i > 0 && ' · '}<FichaLink id={f} /></span>)}</p>}
        </div>
      )}
      {qs.length > 0 && (
        <section className="stack" aria-label="Comprueba lo aprendido">
          <h2>Comprueba lo aprendido</h2>
          {qs.map((q, i) => <QuestionCard key={q.id} q={q} index={i} total={qs.length} />)}
        </section>
      )}
      <div className="card row">
        <button className={`btn ${done ? 'secondary' : ''}`} onClick={async () => { await markLesson(l.id, !done); toast(done ? 'Lección marcada como pendiente' : 'Lección completada'); }}>
          <Icon name="check" /> {done ? 'Marcar como pendiente' : 'Marcar como completada'}
        </button>
        <span className="spacer" />
        {next && <a className="btn ghost" href={`#/leccion/${next.id}`}>Siguiente: {next.titulo}</a>}
      </div>
      <NoteEditor key={l.id} id={`leccion:${l.id}`} title={l.titulo} />
    </article>
  );
}
