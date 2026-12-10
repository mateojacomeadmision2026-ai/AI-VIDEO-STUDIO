import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { answer, FAQ, type TutorAnswer } from '@/tutor/engine';
import { subjectStats, wrongQuestions } from '@/academy/stats';
import { SUBJECTS } from '@/data/academy';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import { useUser } from '@/stores/userStore';
import { Badge, Button, Callout, Card, PageHeader } from '@/design-system/components';
import { Icon } from '@/design-system/Icon';
import { useDocumentTitle } from '@/hooks/useVisit';

interface Msg { q: string; a: TutorAnswer }

export default function TutorPage() {
  useDocumentTitle('Tutor local');
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [log, setLog] = useState<Msg[]>([]);
  const quizzes = useUser((s) => s.data.quizzes);
  const ask = (text: string) => { if (!text.trim()) return; setLog((l) => [{ q: text, a: answer(text) }, ...l].slice(0, 20)); setQ(''); };
  useEffect(() => { const p = params.get('q'); if (p) ask(p); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const recs = useMemo(() => {
    const stats = subjectStats(quizzes);
    const weak = SUBJECTS.map((s) => ({ s, st: stats[s.id] })).filter((x) => x.st && x.st.seen >= 3).sort((a, b) => a.st!.right / a.st!.seen - b.st!.right / b.st!.seen).slice(0, 2);
    const unseen = SUBJECTS.filter((s) => !stats[s.id]?.seen).slice(0, 2);
    const wrongStructs = [...new Set(wrongQuestions(quizzes).map((w) => w.structure).filter(Boolean) as string[])].slice(0, 4);
    return { weak, unseen, wrongStructs, nWrong: wrongQuestions(quizzes).length };
  }, [quizzes]);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader eyebrow="Tutor educativo local" icon="tutor" title="Tutor local" subtitle="Responde a partir del contenido estructurado de la app, sin conexión y sin servicios de pago." />
      <Callout tone="info" title="Transparencia sobre sus capacidades">Este tutor <b>no es un modelo de lenguaje</b>: reconoce preguntas frecuentes mediante reglas (por ejemplo, «inervación», «inserción», «ejercicios para…») y responde con datos de las fichas, citando su origen. Si no reconoce la pregunta, lo indica y muestra resultados de búsqueda. La arquitectura permite conectar en el futuro un modelo local opcional (ver docs/ARCHITECTURE.md).</Callout>
      <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <input className="field flex-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej.: ¿Qué nervio inerva el tibial anterior?" aria-label="Pregunta para el tutor" />
        <Button variant="primary" icon="search" type="submit">Preguntar</Button>
      </form>
      <div className="mt-3 flex flex-wrap gap-1.5">{FAQ.map((f) => <button key={f} className="chip hover:text-fg" onClick={() => ask(f)}>{f}</button>)}</div>
      <div className="mt-5 space-y-3" aria-live="polite">
        {log.map((m, i) => (
          <Card key={i}>
            <p className="text-sm text-fg-3"><Icon name="user" size={14} className="mr-1 inline" />{m.q}</p>
            <p className="mt-2 font-semibold">{m.a.title}</p>
            <ul className="mt-1 space-y-1 text-sm text-fg-2">{m.a.lines.map((l) => <li key={l}>{l}</li>)}</ul>
            {m.a.results && <ul className="mt-2 grid gap-1 sm:grid-cols-2">{m.a.results.map((r) => <li key={r.path}><Link to={r.path} className="block rounded-xl border border-line px-3 py-2 text-sm hover:border-line-strong">{r.title}<span className="block text-xs text-fg-3">{r.subtitle}</span></Link></li>)}</ul>}
            {m.a.links.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{m.a.links.map((l) => <Link key={l.path} to={l.path} className="chip border-accent/40 text-accent">{l.label}</Link>)}</div>}
            <p className="mt-2 text-[11px] text-fg-3">Fuente: {m.a.source}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <p className="font-semibold">Recomendaciones de estudio (según tu historial local)</p>
        {quizzes.length === 0 && <p className="mt-1 text-sm text-fg-2">Aún no hay datos. Empieza con un <Link className="text-accent" to="/academia/quiz?mode=estudio">cuestionario de estudio</Link>.</p>}
        {recs.weak.length > 0 && <p className="mt-2 text-sm">Materias con menor porcentaje de aciertos: {recs.weak.map((w) => <Link key={w.s.id} to={`/academia/${w.s.id}`} className="mr-2 text-accent">{w.s.name} ({Math.round((w.st!.right / w.st!.seen) * 100)} %)</Link>)}</p>}
        {recs.unseen.length > 0 && <p className="mt-2 text-sm">Materias sin practicar: {recs.unseen.map((s) => <Link key={s.id} to={`/academia/${s.id}`} className="mr-2 text-accent">{s.name}</Link>)}</p>}
        {recs.wrongStructs.length > 0 && <p className="mt-2 text-sm">Estructuras para repasar en 3D: {recs.wrongStructs.map((s) => <Link key={s} to={`/atlas/${s}`} className="mr-2 text-accent">{STRUCTURE_BY_ID[s]?.name}</Link>)}</p>}
        {recs.nWrong > 0 && <Link to="/academia/quiz?mode=repaso"><Button className="mt-3" size="sm" icon="history">Repasar {recs.nWrong} errores</Button></Link>}
        <p className="mt-3"><Badge>Reglas deterministas · sin IA generativa</Badge></p>
      </Card>
    </div>
  );
}
