import { Link } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import { CASES, getCase, STORY, TUTORIAL_CASE_ID } from '@/data/cases';
import { unlockedChapters } from '@/progress/progression';
import { useProgress } from '@/store/progress';
import { PageHeader, Section } from '@/components/ui';

export default function Modos() {
  const results = useProgress((s) => s.results);
  const done = new Set(results.map((r) => r.caseId));
  const unlocked = unlockedChapters(STORY, results);
  const ambiguous = CASES.filter((c) => c.tags.includes('ambiguo'));
  return (
    <div>
      <PageHeader title="Modos de juego" subtitle="El mismo motor clínico con reglas distintas. Ningún modo premia la rapidez por encima de la seguridad." />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link to={`/caso/${TUTORIAL_CASE_ID}?modo=aprendizaje`} className="card p-4 hover:border-accent"><p className="font-semibold">Aprendizaje</p><p className="text-sm text-muted">El tutor sugiere el siguiente paso y cada decisión muestra su justificación al momento.</p></Link>
        <Link to="/casos" className="card p-4 hover:border-accent"><p className="font-semibold">Caso libre</p><p className="text-sm text-muted">Elige cualquier caso del catálogo y juega sin ayudas.</p></Link>
        <a href="#historia" className="card p-4 hover:border-accent"><p className="font-semibold">Historia</p><p className="text-sm text-muted">Seis capítulos de dificultad creciente que se desbloquean en orden.</p></a>
        <a href="#investigador" className="card p-4 hover:border-accent"><p className="font-semibold">Investigador</p><p className="text-sm text-muted">Casos con incertidumbre: exige razonar en la pizarra antes de diagnosticar.</p></a>
        <Link to="/aula/preguntas?modo=contrarreloj" className="card p-4 hover:border-accent"><p className="font-semibold">Contrarreloj</p><p className="text-sm text-muted">Preguntas rápidas durante 90 segundos en el Aula.</p></Link>
        <Link to="/aula/preguntas?modo=examen" className="card p-4 hover:border-accent"><p className="font-semibold">Examen</p><p className="text-sm text-muted">Quince preguntas con corrección al final.</p></Link>
      </div>

      <Section title="Modo historia" id="historia">
        <ol className="space-y-3">
          {STORY.map((ch, i) => {
            const open = i < unlocked;
            return (
              <li key={ch.chapter} className={`card p-4 ${open ? '' : 'opacity-60'}`}>
                <div className="flex items-center gap-2">
                  {!open && <Lock size={16} aria-hidden="true" />}
                  <h3 className="font-semibold">Capítulo {i + 1}: {ch.chapter}</h3>
                </div>
                <p className="text-sm text-muted">{ch.description}</p>
                {open ? (
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {ch.cases.map((id) => {
                      const c = getCase(id)!;
                      return (
                        <li key={id}>
                          <Link to={`/caso/${id}?modo=historia`} className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 text-sm hover:border-accent">
                            {done.has(id) && <CheckCircle2 size={15} className="text-ok" aria-label="Completado" />}
                            {done.has(id) ? c.title : c.teaser}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm">Completa todos los casos del capítulo anterior para desbloquearlo.</p>
                )}
              </li>
            );
          })}
        </ol>
      </Section>

      <Section title="Modo investigador" id="investigador">
        <p className="mb-2 text-sm text-muted">Casos en los que ninguna pista por sí sola es decisiva. Debes mantener al menos dos hipótesis y tres vínculos razonados en la pizarra.</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {ambiguous.map((c) => (
            <li key={c.id}>
              <Link to={`/caso/${c.id}?modo=investigador`} className="flex min-h-11 items-center rounded-lg border border-line px-3 text-sm hover:border-accent">{done.has(c.id) ? c.title : c.teaser}</Link>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
