import { Link, useParams } from 'react-router-dom';
import { ARTICLES, getArticle } from '@/data/encyclopedia';
import { getLesson } from '@/data/lessons';
import { getReference, REFERENCES } from '@/data/references';
import { PageHeader, ReviewBadge, Section } from '@/components/ui';

const TYPE = { guia: 'Guía', articulo: 'Artículo', libro: 'Libro', criterio: 'Escala o criterio' } as const;

export default function Biblioteca() {
  const { id } = useParams();
  const a = id ? getArticle(id) : undefined;
  if (id && a) {
    return (
      <article className="mx-auto max-w-3xl">
        <PageHeader title={a.title} subtitle={a.summary} back={{ to: '/biblioteca', label: 'Biblioteca' }} />
        <div className="mb-4 flex gap-2"><span className="chip">{a.discipline}</span><ReviewBadge status="revision-pendiente" /></div>
        {a.sections.map((s) => (
          <section key={s.heading} className="mb-5">
            <h2 className="mb-1 text-lg font-semibold">{s.heading}</h2>
            <p className="leading-relaxed">{s.body}</p>
          </section>
        ))}
        <div className="mb-5 flex flex-wrap gap-2">
          {a.related.map((l) => getLesson(l) && <Link key={l} className="btn btn-sm" to={`/aula/leccion/${l}`}>{getLesson(l)!.title}</Link>)}
        </div>
        <ul className="space-y-1 text-sm text-muted">{a.references.map((r) => <li key={r}>{getReference(r)?.citation}</li>)}</ul>
      </article>
    );
  }
  return (
    <div>
      <PageHeader title="Biblioteca médica" subtitle="Artículos introductorios por disciplina y la bibliografía completa usada en la aplicación." />
      <Section title="Disciplinas">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.map((x) => (
            <li key={x.id}>
              <Link to={`/biblioteca/${x.id}`} className="card flex h-full flex-col gap-1 p-4 hover:border-accent">
                <span className="chip self-start">{x.discipline}</span>
                <span className="font-semibold">{x.title}</span>
                <span className="text-sm text-muted">{x.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section title={`Bibliografía (${REFERENCES.length})`}>
        <p className="mb-2 text-sm text-muted">
          Se citan obras y guías publicadas sin DOI para evitar errores de transcripción: búscalas por título en PubMed o en la web de la sociedad científica.
          Las guías se actualizan con frecuencia; comprueba siempre la versión vigente.
        </p>
        <ul className="space-y-2 text-sm">
          {REFERENCES.map((r) => (
            <li key={r.id} className="card p-3"><span className="chip mr-2">{TYPE[r.type]}</span>{r.citation}</li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
