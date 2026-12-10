import { Link, useParams } from 'react-router-dom';
import { CASES } from '@/data/cases';
import { getLesson } from '@/data/lessons';
import { questionsForLesson } from '@/data/questions';
import { getReference } from '@/data/references';
import { PageHeader, ReviewBadge } from '@/components/ui';

export default function Leccion() {
  const { id = '' } = useParams();
  const l = getLesson(id);
  if (!l) return <div className="card p-6">Lección no encontrada. <Link className="underline" to="/aula">Volver al Aula</Link></div>;
  const cases = CASES.filter((c) => c.relatedLessons.includes(l.id));
  const nq = questionsForLesson(l.id).length;
  return (
    <article className="mx-auto max-w-3xl">
      <PageHeader title={l.title} subtitle={l.summary} back={{ to: '/aula', label: 'Aula' }} />
      <div className="mb-4 flex flex-wrap gap-2"><span className="chip">{l.minutes} min de lectura</span><ReviewBadge status="revision-pendiente" /></div>
      {l.sections.map((s) => (
        <section key={s.heading} className="mb-5">
          <h2 className="mb-1 text-lg font-semibold">{s.heading}</h2>
          <p className="leading-relaxed">{s.body}</p>
        </section>
      ))}
      <section className="card mb-5 p-4">
        <h2 className="mb-1 font-semibold">Puntos clave</h2>
        <ul className="list-disc space-y-1 pl-5">{l.keyPoints.map((k) => <li key={k}>{k}</li>)}</ul>
      </section>
      <div className="mb-5 flex flex-wrap gap-2">
        {nq > 0 && <Link className="btn btn-primary" to={`/aula/preguntas?modo=practica&leccion=${l.id}`}>Practicar ({nq} preguntas)</Link>}
        {cases.map((c) => <Link key={c.id} className="btn" to={`/caso/${c.id}?modo=aprendizaje`}>Caso: {c.teaser}</Link>)}
      </div>
      <section className="text-sm text-muted">
        <h2 className="mb-1 font-semibold text-ink">Referencias</h2>
        <ul className="space-y-1">{l.references.map((r) => <li key={r}>{getReference(r)?.citation ?? r}</li>)}</ul>
        <p className="mt-2">Contenido educativo general. Las guías se actualizan: consulta siempre la versión vigente.</p>
      </section>
    </article>
  );
}
