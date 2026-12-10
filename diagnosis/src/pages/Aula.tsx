import { Link } from 'react-router-dom';
import { LESSONS } from '@/data/lessons';
import { QUESTIONS } from '@/data/questions';
import { getSpecialty } from '@/data/specialties';
import { dueCards } from '@/progress/srs';
import { useProgress } from '@/store/progress';
import { PageHeader, Section } from '@/components/ui';
import { TutorAsk } from './case/Tutor';

export default function Aula() {
  const { quiz, srs } = useProgress();
  const due = dueCards(srs).length;
  const lastByQ = new Map<string, boolean>();
  for (const a of [...quiz].sort((x, y) => x.at - y.at)) lastByQ.set(a.qid, a.correct);
  const failing = [...lastByQ.entries()].filter(([, ok]) => !ok).map(([id]) => id);
  return (
    <div>
      <PageHeader title="Aula médica" subtitle={`${LESSONS.length} lecciones y ${QUESTIONS.length} preguntas con explicación. Texto educativo original, pendiente de revisión médica.`} />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/aula/preguntas?modo=practica" className="card p-4 hover:border-accent"><p className="font-semibold">Práctica</p><p className="text-sm text-muted">10 preguntas al azar con explicación.</p></Link>
        <Link to="/aula/preguntas?modo=contrarreloj" className="card p-4 hover:border-accent"><p className="font-semibold">Contrarreloj</p><p className="text-sm text-muted">90 segundos.</p></Link>
        <Link to="/aula/preguntas?modo=examen" className="card p-4 hover:border-accent"><p className="font-semibold">Examen</p><p className="text-sm text-muted">15 preguntas, corrección al final.</p></Link>
        <Link to="/aula/preguntas?modo=repaso" className="card p-4 hover:border-accent"><p className="font-semibold">Repaso espaciado</p><p className="text-sm text-muted">{due} pendiente(s) hoy.</p></Link>
      </div>
      {failing.length > 0 && (
        <Section title="Revisión de errores">
          <div className="card p-4 text-sm">
            <p className="mb-2">Tienes {failing.length} pregunta(s) cuya última respuesta fue incorrecta.</p>
            <Link className="btn btn-sm" to={`/aula/preguntas?modo=practica&ids=${failing.join(',')}`}>Repasar mis errores</Link>
          </div>
        </Section>
      )}
      <Section title="Pregunta al tutor">
        <div className="card p-4">
          <p className="mb-2 text-sm text-muted">Busca conceptos en el contenido de la aplicación. Es un buscador basado en reglas: si no encuentra nada fiable, te lo dirá.</p>
          <TutorAsk />
        </div>
      </Section>
      <Section title="Lecciones">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LESSONS.map((l) => {
            const nq = QUESTIONS.filter((q) => q.lesson === l.id).length;
            return (
              <li key={l.id}>
                <Link to={`/aula/leccion/${l.id}`} className="card flex h-full flex-col gap-1 p-4 hover:border-accent">
                  <span className="chip self-start">{getSpecialty(l.specialty).short}</span>
                  <span className="font-semibold">{l.title}</span>
                  <span className="text-sm text-muted">{l.summary}</span>
                  <span className="mt-auto pt-1 text-xs text-muted">{l.minutes} min · {nq} pregunta(s)</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}
