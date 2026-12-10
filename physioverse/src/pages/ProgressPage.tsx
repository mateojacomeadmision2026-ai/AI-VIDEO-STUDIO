import { Link } from 'react-router-dom';
import { SUBJECTS } from '@/data/academy';
import { CASES } from '@/data/cases';
import { subjectStats } from '@/academy/stats';
import { useUser } from '@/stores/userStore';
import { Badge, Button, Callout, Card, EmptyState, PageHeader, Section } from '@/design-system/components';
import { LineChart } from '@/components/LineChart';
import { formatDate } from '@/utils/text';
import { useDocumentTitle } from '@/hooks/useVisit';

export default function ProgressPage() {
  useDocumentTitle('Mi progreso');
  const data = useUser((s) => s.data);
  const clear = useUser((s) => s.clearHistory);
  const stats = subjectStats(data.quizzes);
  const scored = data.quizzes.filter((q) => q.total > 0);
  const series = scored.map((q, i) => ({ x: i + 1, y: Math.round((q.score / q.total) * 100) }));
  return (
    <div>
      <PageHeader eyebrow="Personal" icon="chart" title="Mi progreso" subtitle="Panel de aprendizaje por áreas. Los datos se guardan solo en este dispositivo y no constituyen certificaciones oficiales." />
      <div className="mb-6 grid gap-3 sm:grid-cols-4">
        {[[data.quizzes.length, 'Cuestionarios'], [data.lessonsDone.length, 'Lecciones completadas'], [Object.values(data.cases).filter((c) => c.completed).length + `/${CASES.length}`, 'Casos completados'], [data.favorites.length, 'Favoritos']].map(([v, l]) => (
          <Card key={l as string} className="text-center"><p className="tabular text-3xl font-semibold">{v}</p><p className="text-xs text-fg-3">{l}</p></Card>
        ))}
      </div>
      {series.length >= 2 ? <LineChart title="Porcentaje de aciertos por cuestionario" series={[{ id: 'p', label: 'Aciertos', points: series }]} xLabel="Cuestionario (orden)" yLabel="Aciertos" yUnit="%" yDomain={[0, 100]} height={200} csvName="progreso" caveat="Resultados educativos locales; mezclan materias y modos." /> : <EmptyState title="Aún no hay suficientes cuestionarios" body="Completa al menos dos para ver la evolución." action={<Link to="/academia"><Button>Ir a la Academia</Button></Link>} />}
      <Section title="Por materia" id="materias">
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm tabular">
            <thead><tr className="text-left text-fg-3"><th className="p-3">Materia</th><th className="p-3">Preguntas vistas</th><th className="p-3">Aciertos (último intento)</th><th className="p-3">Lecciones</th></tr></thead>
            <tbody>{SUBJECTS.map((s) => { const st = stats[s.id]!; return (
              <tr key={s.id} className="border-t border-line"><td className="p-3"><Link className="hover:underline" to={`/academia/${s.id}`}>{s.name}</Link></td><td className="p-3">{st?.seen ?? 0}/{st?.total ?? 0}</td><td className="p-3">{st?.seen ? `${Math.round((st.right / st.seen) * 100)} %` : '—'}</td><td className="p-3">{s.lessons.filter((l) => data.lessonsDone.includes(l.id)).length}/{s.lessons.length}</td></tr>
            ); })}</tbody>
          </table>
        </Card>
      </Section>
      <Section title="Historial de aprendizaje" id="historial" actions={data.history.length ? <Button size="sm" variant="ghost" onClick={clear}>Borrar historial</Button> : undefined}>
        {data.history.length ? <ul className="card divide-y divide-line p-0">{data.history.map((h) => <li key={`${h.kind}-${h.id}`}><Link to={h.path} className="flex justify-between px-4 py-2.5 text-sm hover:bg-surface-2"><span>{h.title} <Badge>{h.kind}</Badge></span><span className="text-fg-3">{formatDate(h.at)}</span></Link></li>)}</ul> : <p className="text-sm text-fg-3">Sin historial.</p>}
      </Section>
      <Section title="Cuestionarios recientes" id="quizzes">
        {data.quizzes.length ? <ul className="card divide-y divide-line p-0">{[...data.quizzes].reverse().slice(0, 20).map((q) => <li key={q.id} className="flex justify-between px-4 py-2.5 text-sm"><span>{q.subject} <Badge>{q.mode}</Badge></span><span className="tabular">{q.score}/{q.total} · {formatDate(q.at)}</span></li>)}</ul> : <p className="text-sm text-fg-3">Sin cuestionarios.</p>}
      </Section>
      <Callout tone="info">Puedes exportar, importar o borrar todos tus datos en <Link className="text-accent" to="/ajustes">Ajustes</Link>.</Callout>
    </div>
  );
}
