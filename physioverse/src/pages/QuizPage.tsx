import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QUESTIONS, SUBJECT_BY_ID, type Question } from '@/data/academy';
import { SPECIALTY_BY_ID } from '@/data/specialties';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import { seededShuffle, wrongQuestions } from '@/academy/stats';
import { uid, useUser } from '@/stores/userStore';
import { Badge, Button, Callout, Card, EmptyState, PageHeader, RefList } from '@/design-system/components';
import { Icon } from '@/design-system/Icon';
import { useDocumentTitle } from '@/hooks/useVisit';

type Mode = 'estudio' | 'examen' | 'repaso';

export default function QuizPage() {
  const [params] = useSearchParams();
  const mode = (['estudio', 'examen', 'repaso'].includes(params.get('mode') ?? '') ? params.get('mode') : 'estudio') as Mode;
  const subject = params.get('subject');
  const specialty = params.get('specialty');
  const n = Math.min(40, Number(params.get('n') ?? (mode === 'examen' ? 20 : 10)) || 10);
  const quizzes = useUser((s) => s.data.quizzes);
  const addQuiz = useUser((s) => s.addQuiz);
  const loaded = useUser((s) => s.loaded);
  const title = subject ? SUBJECT_BY_ID[subject]?.name : specialty ? SPECIALTY_BY_ID[specialty]?.name : mode === 'repaso' ? 'Repaso de errores' : 'Todas las materias';
  useDocumentTitle(`Cuestionario · ${title ?? ''}`);
  const [seed] = useState(() => Date.now() % 100000);

  const questions: Question[] = useMemo(() => {
    if (!loaded) return [];
    let pool = mode === 'repaso' ? wrongQuestions(quizzes) : QUESTIONS;
    if (subject) pool = pool.filter((q) => q.subject === subject);
    if (specialty) { const sp = SPECIALTY_BY_ID[specialty]; pool = pool.filter((q) => q.specialties?.includes(specialty) || (q.structure && sp?.structures.includes(q.structure))); }
    return seededShuffle(pool, seed).slice(0, n);
  }, [loaded, mode, subject, specialty, n, seed]); // eslint-disable-line react-hooks/exhaustive-deps

  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const t0 = useRef(Date.now());
  const saved = useRef(false);
  useEffect(() => { setI(0); setAnswers({}); setFinished(false); saved.current = false; t0.current = Date.now(); }, [questions]);

  const q = questions[i];
  const answered = q ? answers[q.id] : undefined;
  const score = questions.filter((x) => answers[x.id] === x.answer).length;

  const finish = () => {
    setFinished(true);
    if (saved.current || !questions.length) return;
    saved.current = true;
    addQuiz({ id: uid('quiz'), at: Date.now(), mode, subject: subject ?? specialty ?? 'mixto', score, total: questions.length,
      right: questions.filter((x) => answers[x.id] === x.answer).map((x) => x.id), wrong: questions.filter((x) => answers[x.id] !== x.answer).map((x) => x.id), durationSec: Math.round((Date.now() - t0.current) / 1000) });
  };

  if (!loaded) return <p className="p-6 text-sm text-fg-3">Cargando…</p>;
  if (!questions.length) return (
    <div><PageHeader eyebrow="Academia" icon="academy" title="Cuestionario" />
      <EmptyState title={mode === 'repaso' ? 'No tienes errores pendientes de repaso' : 'No hay preguntas para este filtro'} body={mode === 'repaso' ? 'Cuando falles una pregunta aparecerá aquí hasta que la respondas bien.' : undefined} action={<Link to="/academia"><Button>Volver a la Academia</Button></Link>} />
    </div>
  );

  if (finished) {
    const wrong = questions.filter((x) => answers[x.id] !== x.answer);
    return (
      <div>
        <PageHeader eyebrow="Resultado" icon="academy" title={`${score} de ${questions.length} correctas`} subtitle={`${Math.round((score / questions.length) * 100)} % · ${title}. Resultado educativo guardado en este dispositivo; no es una certificación.`}
          actions={<><Link to="/academia"><Button>Academia</Button></Link><Button variant="primary" icon="reset" onClick={() => window.location.reload()}>Nuevo cuestionario</Button></>} />
        {wrong.length > 0 ? (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Revisa tus errores</h2>
            {wrong.map((x) => (
              <Card key={x.id}>
                <p className="font-medium">{x.prompt}</p>
                <p className="mt-1 text-sm text-danger">Tu respuesta: {answers[x.id] != null ? x.options[answers[x.id]!] : 'sin responder'}</p>
                <p className="text-sm text-ok">Correcta: {x.options[x.answer]}</p>
                <p className="mt-1 text-sm text-fg-2">{x.explanation}</p>
                {x.structure && <Link to={`/atlas/${x.structure}`} className="mt-1 inline-flex items-center gap-1 text-sm text-accent"><Icon name="atlas" size={14} />Ver {STRUCTURE_BY_ID[x.structure]?.name} en 3D</Link>}
              </Card>
            ))}
            <Link to="/academia/quiz?mode=repaso"><Button icon="history">Repasar errores más tarde</Button></Link>
          </div>
        ) : <Callout tone="ok">¡Todas correctas!</Callout>}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow={`${mode === 'examen' ? 'Modo examen' : mode === 'repaso' ? 'Repaso de errores' : 'Modo estudio'} · ${title}`} icon="academy" title={`Pregunta ${i + 1} de ${questions.length}`} />
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Progreso del cuestionario" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={questions.length}><div className="h-full bg-accent transition-all" style={{ width: `${((i + 1) / questions.length) * 100}%` }} /></div>
      <Card>
        <div className="mb-2 flex flex-wrap gap-1.5"><Badge>{SUBJECT_BY_ID[q!.subject]?.name}</Badge><Badge tone="accent">Dificultad {q!.difficulty}</Badge>{q!.id.startsWith('gen-') && <Badge>Generada de la ficha anatómica</Badge>}</div>
        <p className="text-lg font-medium leading-snug">{q!.prompt}</p>
        <div className="mt-4 grid gap-2" role="radiogroup" aria-label="Opciones">
          {q!.options.map((o, k) => {
            const chosen = answered === k;
            const showFb = mode !== 'examen' && answered != null;
            const cls = showFb ? (k === q!.answer ? 'border-ok bg-ok/10' : chosen ? 'border-danger bg-danger/10' : 'border-line opacity-70') : chosen ? 'border-accent bg-accent-soft' : 'border-line hover:border-line-strong';
            return (
              <button key={k} role="radio" aria-checked={chosen} disabled={mode !== 'examen' && answered != null} onClick={() => setAnswers((a) => ({ ...a, [q!.id]: k }))} className={`flex min-h-12 items-start gap-3 rounded-2xl border p-3 text-left text-[14.5px] transition ${cls}`}>
                <span className="tabular grid size-6 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold">{String.fromCharCode(65 + k)}</span>{o}
              </button>
            );
          })}
        </div>
        {mode !== 'examen' && answered != null && (
          <div className="mt-4"><Callout tone={answered === q!.answer ? 'ok' : 'warn'} title={answered === q!.answer ? 'Correcto' : 'Respuesta razonada'}>{q!.explanation}{q!.structure && <> <Link className="text-accent" to={`/atlas/${q!.structure}`}>Ver en el atlas 3D</Link>.</>}</Callout>{q!.refs && <div className="mt-2"><RefList ids={q!.refs} /></div>}</div>
        )}
        <div className="mt-5 flex justify-between gap-2">
          <Button icon="chevronLeft" disabled={i === 0} onClick={() => setI(i - 1)}>Anterior</Button>
          {i < questions.length - 1 ? <Button variant="primary" disabled={mode !== 'examen' && answered == null} onClick={() => setI(i + 1)}>Siguiente</Button> : <Button variant="primary" icon="check" disabled={answered == null} onClick={finish}>Terminar</Button>}
        </div>
      </Card>
      {mode === 'examen' && <p className="mt-3 text-center text-xs text-fg-3">En modo examen las respuestas se corrigen al final. Respondidas: {Object.keys(answers).length}/{questions.length}.</p>}
    </div>
  );
}
