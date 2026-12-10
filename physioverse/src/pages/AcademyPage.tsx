import { Link } from 'react-router-dom';
import { QUESTIONS, SUBJECTS } from '@/data/academy';
import { subjectStats, wrongQuestions } from '@/academy/stats';
import { useUser } from '@/stores/userStore';
import { Badge, Button, Card, PageHeader, Section } from '@/design-system/components';
import { Icon } from '@/design-system/Icon';
import { useDocumentTitle } from '@/hooks/useVisit';

const LEVEL_TONE = { principiante: 'ok', intermedio: 'info', avanzado: 'warn' } as const;

export default function AcademyPage() {
  useDocumentTitle('Academia');
  const data = useUser((s) => s.data);
  const stats = subjectStats(data.quizzes);
  const wrong = wrongQuestions(data.quizzes).length;
  return (
    <div>
      <PageHeader eyebrow="Physio Academy" icon="academy" title="Academia de fisioterapia" subtitle={`${SUBJECTS.length} materias, de principiante a universitario avanzado. Banco local de ${QUESTIONS.length} preguntas (redactadas y generadas de forma determinista a partir de las fichas anatómicas).`} />
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { to: '/academia/quiz?mode=estudio&n=10', icon: 'book', t: 'Modo estudio', d: 'Retroalimentación razonada tras cada respuesta.' },
          { to: '/academia/quiz?mode=examen&n=20', icon: 'timer', t: 'Modo examen', d: '20 preguntas corregidas al final.' },
          { to: '/academia/identificar', icon: 'atlas', t: 'Identificación 3D', d: 'Reconoce estructuras en el modelo.' },
          { to: '/academia/quiz?mode=repaso', icon: 'history', t: 'Repaso de errores', d: wrong ? `${wrong} preguntas pendientes.` : 'Sin errores pendientes.' },
        ].map((x) => (
          <Link key={x.t} to={x.to} className="card card-hover flex flex-col gap-2 p-4">
            <Icon name={x.icon} className="text-accent" />
            <span className="font-semibold">{x.t}</span>
            <span className="text-[13px] text-fg-2">{x.d}</span>
          </Link>
        ))}
      </div>
      <Section title="Materias">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {SUBJECTS.map((s) => {
            const st = stats[s.id] ?? { seen: 0, right: 0, total: 0 };
            const done = s.lessons.filter((l) => data.lessonsDone.includes(l.id)).length;
            return (
              <Card key={s.id} className="flex flex-col">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent"><Icon name={s.icon} /></span>
                  <div className="min-w-0"><Link to={`/academia/${s.id}`} className="font-semibold hover:underline">{s.name}</Link><p className="mt-0.5 text-[13px] text-fg-2">{s.description}</p></div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5"><Badge tone={LEVEL_TONE[s.level]}>{s.level}</Badge><Badge>{s.lessons.length} lecciones · {done} completadas</Badge><Badge>{st.total} preguntas</Badge></div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={st.total} aria-valuenow={st.seen} aria-label={`Preguntas vistas: ${st.seen} de ${st.total}`}><div className="h-full bg-accent" style={{ width: `${st.total ? (st.seen / st.total) * 100 : 0}%` }} /></div>
                <div className="mt-auto flex gap-2 pt-3"><Link to={`/academia/${s.id}`}><Button size="sm">Lecciones</Button></Link><Link to={`/academia/quiz?subject=${s.id}`}><Button size="sm" variant="primary" disabled={!st.total}>Cuestionario</Button></Link></div>
              </Card>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
