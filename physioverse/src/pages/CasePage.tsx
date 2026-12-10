import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CASE_BY_ID, maxCaseScore } from '@/data/cases';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import { EXERCISE_BY_ID } from '@/data/exercises';
import { INJURY_BY_ID } from '@/data/injuries';
import { structureBounds } from '@/anatomy/model';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { useUser } from '@/stores/userStore';
import { Badge, Button, Callout, Card, ClinicalDisclaimer, PageHeader, RefList } from '@/design-system/components';
import { Icon } from '@/design-system/Icon';
import { useDocumentTitle, useVisit } from '@/hooks/useVisit';
import NotFoundPage from './NotFoundPage';

function L({ items }: { items: string[] }) { return <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">{items.map((x) => <li key={x}>{x}</li>)}</ul>; }

export default function CasePage() {
  const { id } = useParams();
  const c = id ? CASE_BY_ID[id] : undefined;
  useDocumentTitle(c?.title ?? 'Caso');
  useVisit('caso', c?.id, c?.title, `/casos/${c?.id}`);
  const saved = useUser((s) => (id ? s.data.cases[id] : undefined));
  const saveCase = useUser((s) => s.saveCase);
  const [decisions, setDecisions] = useState<Record<string, string>>(() => saved?.decisions ?? {});
  const [step, setStep] = useState(0);
  const b = useMemo(() => (c ? structureBounds(c.structures[0]!) : null), [c]);
  if (!c) return <NotFoundPage />;
  const totalSteps = 4 + c.decisions.length;
  const score = c.decisions.reduce((a, d) => a + (d.options.find((o) => o.id === decisions[d.id])?.score ?? 0), 0);
  const choose = (did: string, oid: string) => {
    const next = { ...decisions, [did]: oid };
    setDecisions(next);
    const complete = c.decisions.every((d) => next[d.id]);
    saveCase({ caseId: c.id, decisions: next, completed: complete, score: c.decisions.reduce((a, d) => a + (d.options.find((o) => o.id === next[d.id])?.score ?? 0), 0), updatedAt: Date.now() });
  };

  const content = (() => {
    if (step === 0) return (
      <>
        <h2 className="text-lg font-semibold">1. Motivo de consulta y antecedentes</h2>
        <p className="mt-2 text-[15px]">{c.reason}</p>
        <p className="eyebrow mb-1 mt-4">Antecedentes (ficticios)</p><L items={c.history} />
        <p className="eyebrow mb-1 mt-4">Objetivos funcionales de la persona</p><L items={c.goals} />
      </>
    );
    if (step === 1) return (
      <>
        <h2 className="text-lg font-semibold">2. Hallazgos de evaluación</h2>
        <L items={c.findings} />
        <p className="eyebrow mb-1 mt-4">Organización según la CIF</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {[['Funciones y estructuras', c.icf.structures], ['Actividades', c.icf.activities], ['Participación', c.icf.participation], ['Factores ambientales', c.icf.environmental], ['Factores personales', c.icf.personal]].map(([k, v]) => (
            <div key={k as string} className="rounded-2xl border border-line p-3"><p className="text-xs font-semibold text-accent">{k as string}</p><L items={v as string[]} /></div>
          ))}
        </div>
      </>
    );
    if (step === 2) return (
      <>
        <h2 className="text-lg font-semibold">3. Hipótesis de trabajo, precauciones y preguntas</h2>
        <p className="eyebrow mb-1">Posibles hipótesis</p><L items={c.hypotheses} />
        <div className="my-3"><Callout tone="warn" title="Precauciones"><L items={c.precautions} /></Callout></div>
        <p className="eyebrow mb-1">Preguntas clínicas para reflexionar</p><L items={c.questions} />
      </>
    );
    const di = step - 3;
    if (di < c.decisions.length) {
      const d = c.decisions[di]!;
      const sel = decisions[d.id];
      return (
        <>
          <p className="eyebrow">Decisión {di + 1} de {c.decisions.length} · {d.stage}</p>
          <h2 className="mt-1 text-lg font-semibold">{d.prompt}</h2>
          <div className="mt-3 grid gap-2">
            {d.options.map((o) => {
              const chosen = sel === o.id;
              const cls = sel ? (chosen ? (o.score === 2 ? 'border-ok bg-ok/10' : o.score === 1 ? 'border-warn bg-warn/10' : 'border-danger bg-danger/10') : o.score === 2 ? 'border-ok/50' : 'border-line opacity-70') : 'border-line hover:border-line-strong';
              return (
                <div key={o.id}>
                  <button onClick={() => choose(d.id, o.id)} className={`w-full rounded-2xl border p-3 text-left text-sm ${cls}`} aria-pressed={chosen}>{o.text}</button>
                  {sel && (chosen || o.score === 2) && <p className="mt-1 px-2 text-[13px] text-fg-2"><b className={o.score === 2 ? 'text-ok' : o.score === 1 ? 'text-warn' : 'text-danger'}>{o.score === 2 ? 'Más adecuada.' : o.score === 1 ? 'Aceptable con matices.' : 'Poco adecuada.'}</b> {o.feedback}</p>}
                </div>
              );
            })}
          </div>
        </>
      );
    }
    return (
      <>
        <h2 className="text-lg font-semibold">Opciones de intervención educativa, evolución simulada y reflexión</h2>
        <p className="eyebrow mb-1 mt-3">Opciones de intervención</p><L items={c.interventions} />
        <div className="my-3"><Callout tone="info" title="Evolución simulada">{c.evolution}</Callout></div>
        <p className="eyebrow mb-1">Reflexión final</p><p className="text-sm text-fg-2">{c.reflection}</p>
        <p className="mt-4 text-sm">Puntuación de decisiones: <b>{score}/{maxCaseScore(c)}</b> <span className="text-fg-3">(educativa, guardada solo en este dispositivo)</span></p>
        <div className="mt-3"><RefList ids={c.refs} /></div>
      </>
    );
  })();

  return (
    <div>
      <Link to="/casos" className="mb-3 inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg"><Icon name="chevronLeft" size={16} />Casos</Link>
      <PageHeader eyebrow={`Caso ficticio · ${c.level}`} icon="cases" title={c.title} subtitle={c.persona} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Progreso del caso" aria-valuenow={step + 1} aria-valuemax={totalSteps}><div className="h-full bg-accent transition-all" style={{ width: `${((step + 1) / totalSteps) * 100}%` }} /></div>
          <Card className="min-h-72">{content}
            <div className="mt-6 flex justify-between">
              <Button icon="chevronLeft" disabled={step === 0} onClick={() => setStep(step - 1)}>Anterior</Button>
              <Button variant="primary" disabled={step === totalSteps - 1 || (step >= 3 && step - 3 < c.decisions.length && !decisions[c.decisions[step - 3]!.id])} onClick={() => setStep(step + 1)}>Siguiente</Button>
            </div>
          </Card>
        </div>
        <div className="space-y-3">
          <div className="card h-72 overflow-hidden p-0">
            <BodyViewer label="Estructuras relevantes del caso" pose={{ angles: { 'shoulder_l.abd': 6, 'shoulder_r.abd': 6 } }} focus={b ? { target: b.center, distance: Math.max(0.9, b.radius * 4.5), view: 'anterior' } : { target: [0, 1, 0], distance: 3, view: 'anterior' }} preset="esqueleto" highlight={Object.fromEntries(c.structures.map((s) => [s, '#ff9f43']))} />
          </div>
          <Card>
            <p className="eyebrow mb-2">Estructuras</p>
            <div className="flex flex-wrap gap-1.5">{c.structures.map((s) => <Link key={s} to={`/atlas/${s}`} className="chip hover:text-fg">{STRUCTURE_BY_ID[s]?.name}</Link>)}</div>
            <p className="eyebrow mb-2 mt-3">Ejercicios relacionados</p>
            <div className="flex flex-wrap gap-1.5">{c.exercises.map((e) => <Link key={e} to={`/ejercicios/${e}`} className="chip hover:text-fg">{EXERCISE_BY_ID[e]?.name}</Link>)}</div>
            {c.injury && <Link to={`/lesiones/${c.injury}`} className="mt-3 inline-flex items-center gap-1 text-sm text-accent"><Icon name="injury" size={14} />{INJURY_BY_ID[c.injury]?.name}</Link>}
            <p className="mt-3 text-xs text-fg-3">{saved?.completed ? <Badge tone="ok">Completado</Badge> : 'Tus decisiones se guardan localmente.'}</p>
          </Card>
        </div>
      </div>
      <div className="mt-6"><ClinicalDisclaimer compact /></div>
    </div>
  );
}
