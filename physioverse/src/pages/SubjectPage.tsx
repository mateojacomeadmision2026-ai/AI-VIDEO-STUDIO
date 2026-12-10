import { Link, useParams } from 'react-router-dom';
import { QUESTIONS, SUBJECT_BY_ID } from '@/data/academy';
import { useUser } from '@/stores/userStore';
import { Badge, Button, Card, PageHeader, RefList } from '@/design-system/components';
import { Icon } from '@/design-system/Icon';
import { useDocumentTitle, useVisit } from '@/hooks/useVisit';
import NotFoundPage from './NotFoundPage';

export default function SubjectPage() {
  const { id } = useParams();
  const s = id ? SUBJECT_BY_ID[id] : undefined;
  useDocumentTitle(s?.name ?? 'Materia');
  useVisit('leccion', s?.id, s?.name, `/academia/${s?.id}`);
  const done = useUser((st) => st.data.lessonsDone);
  const mark = useUser((st) => st.markLesson);
  if (!s) return <NotFoundPage />;
  const nq = QUESTIONS.filter((q) => q.subject === s.id).length;
  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/academia" className="mb-3 inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg"><Icon name="chevronLeft" size={16} />Academia</Link>
      <PageHeader eyebrow={`Materia · ${s.level}`} icon={s.icon} title={s.name} subtitle={s.description} actions={<Link to={`/academia/quiz?subject=${s.id}`}><Button variant="primary" icon="target" disabled={!nq}>Cuestionario ({nq})</Button></Link>} />
      <Card className="mb-5">
        <p className="eyebrow mb-2">Temario</p>
        <ol className="grid list-decimal gap-1 pl-5 text-sm text-fg-2 sm:grid-cols-2">{s.syllabus.map((t) => <li key={t}>{t}</li>)}</ol>
      </Card>
      <div className="space-y-4">
        {s.lessons.map((l) => {
          const isDone = done.includes(l.id);
          return (
            <Card key={l.id} as="article">
              <div id={l.id} className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-xl font-semibold">{l.title}</h2>
                <Badge>{l.minutes} min</Badge>
              </div>
              <div className="prose-pv mt-2">{l.body.map((p) => <p key={p}>{p}</p>)}</div>
              <div className="mt-3 rounded-2xl bg-surface-2 p-3"><p className="eyebrow mb-1">Ideas clave</p><ul className="list-disc pl-5 text-sm">{l.keyPoints.map((k) => <li key={k}>{k}</li>)}</ul></div>
              {l.links.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{l.links.map((k) => <Link key={k.path} to={k.path}><Button size="sm" icon="play">{k.label}</Button></Link>)}</div>}
              <div className="mt-3"><RefList ids={l.refs} /></div>
              <Button className="mt-3" size="sm" variant={isDone ? 'secondary' : 'primary'} icon="check" disabled={isDone} onClick={() => mark(l.id)}>{isDone ? 'Lección completada' : 'Marcar como completada'}</Button>
            </Card>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-fg-3">Las lecciones son resúmenes introductorios; se apoyan en la bibliografía citada y en los módulos interactivos enlazados.</p>
    </div>
  );
}
