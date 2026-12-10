import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { INJURY_BY_ID, NO_TIMELINE } from '@/data/injuries';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { PlaybackBar, usePlayback } from '@/components/Playback';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import { EXERCISE_BY_ID } from '@/data/exercises';
import { CASE_BY_ID } from '@/data/cases';
import { SPECIALTY_BY_ID } from '@/data/specialties';
import { DOF_BY_ID, type Pose } from '@/simulation-engine/rig';
import { Badge, Button, Callout, Card, ClinicalDisclaimer, FavoriteButton, ModelTag, PageHeader, RefList, Segmented } from '@/design-system/components';
import { Icon } from '@/design-system/Icon';
import { useDocumentTitle, useVisit } from '@/hooks/useVisit';
import NotFoundPage from './NotFoundPage';

const STEPS = ['Anatomía', 'Estructura afectada', 'Mecanismo', 'Reparación', 'Consecuencias', 'Movimiento limitado', 'Rehabilitación', 'Señales de alarma', 'Ejercicios', 'Fuentes'] as const;

export default function InjuryPage() {
  const { id } = useParams();
  const inj = id ? INJURY_BY_ID[id] : undefined;
  useDocumentTitle(inj?.name ?? 'Lesión');
  useVisit('lesion', inj?.id, inj?.name, `/lesiones/${inj?.id}`);
  const [step, setStep] = useState(0);
  const [layer, setLayer] = useState<'muscular' | 'esqueleto' | 'profundo'>('esqueleto');
  const pb = usePlayback(true);
  const showMech = step === 2 || step === 5;
  const poseFn = useMemo(() => {
    if (!inj?.mechanismAnim || !showMech) return undefined;
    const { from, to } = inj.mechanismAnim;
    return (t: number): Pose => {
      const k = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
      const a: Record<string, number> = { 'shoulder_r.abd': 6 };
      for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) a[key] = (from[key] ?? 0) + ((to[key] ?? 0) - (from[key] ?? 0)) * k;
      return { angles: a };
    };
  }, [inj, showMech]);
  if (!inj) return <NotFoundPage />;
  const highlight: Record<string, string> = {};
  if (step >= 1) inj.affected.forEach((a) => (highlight[a] = '#ff4d4f'));
  if (step === 0 || step >= 4) inj.related.forEach((a) => (highlight[a] ??= '#4cc3ff'));
  const isolate = step === 1 ? [...inj.affected, ...inj.related] : null;

  const body = (() => {
    switch (STEPS[step]) {
      case 'Anatomía': return <><p className="text-sm text-fg-2">Estructuras relevantes (azul) y afectadas (rojo, a partir del paso 2). Tócalas en el modelo o abre su ficha:</p><div className="mt-2 flex flex-wrap gap-1.5">{[...inj.affected, ...inj.related].map((s) => <Link key={s} to={`/atlas/${s}`} className="chip hover:text-fg">{STRUCTURE_BY_ID[s]?.name}</Link>)}</div></>;
      case 'Estructura afectada': return <><p className="text-sm text-fg-2">{inj.summary}</p><div className="mt-2 flex flex-wrap gap-1.5">{inj.affected.map((s) => <Link key={s} to={`/atlas/${s}`} className="chip border-danger/40 text-danger">{STRUCTURE_BY_ID[s]?.name}</Link>)}</div></>;
      case 'Mecanismo': return <><ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">{inj.mechanism.map((m) => <li key={m}>{m}</li>)}</ul>{inj.mechanismAnim && <p className="mt-2 text-xs text-fg-3">Animación: {inj.mechanismAnim.label} (rango limitado al modelo; no reproduce la velocidad ni la magnitud reales de una lesión).</p>}</>;
      case 'Reparación': return <><p className="text-sm text-fg-2">{inj.repair}</p><Link to="/lesiones?tab=reparacion" className="mt-2 inline-flex items-center gap-1 text-sm text-accent"><Icon name="sparkles" size={14} />Ver la animación conceptual de la reparación tisular</Link></>;
      case 'Consecuencias': return <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">{inj.consequences.map((m) => <li key={m}>{m}</li>)}</ul>;
      case 'Movimiento limitado': return <ul className="space-y-2 text-sm">{inj.limited.map((l) => <li key={l.dof}><b>{DOF_BY_ID[l.dof]?.label}</b><p className="text-fg-2">{l.note}</p></li>)}</ul>;
      case 'Rehabilitación': return <><ol className="space-y-3">{inj.rehab.map((r, i) => <li key={r.phase} className="rounded-2xl border border-line p-3"><p className="text-sm font-semibold">{i + 1}. {r.phase}</p><ul className="mt-1 list-disc pl-5 text-sm text-fg-2">{r.goals.map((g) => <li key={g}>{g}</li>)}</ul></li>)}</ol><p className="mt-2 text-xs text-fg-3">{NO_TIMELINE}</p></>;
      case 'Señales de alarma': return <Callout tone="danger" title="Requieren valoración médica"><ul className="list-disc pl-4">{inj.redFlags.map((r) => <li key={r}>{r}</li>)}</ul></Callout>;
      case 'Ejercicios': return <div className="grid gap-2">{inj.exercises.map((e) => <Link key={e} to={`/ejercicios/${e}`} className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm hover:border-line-strong"><span>{EXERCISE_BY_ID[e]?.name}</span><Icon name="chevronRight" size={16} /></Link>)}<p className="text-xs text-fg-3">Ejemplos educativos; su indicación y dosis dependen de la valoración profesional.</p></div>;
      default: return <RefList ids={inj.refs} />;
    }
  })();

  return (
    <div>
      <PageHeader eyebrow="Simulador de lesiones" icon="injury" title={inj.name} subtitle={inj.summary} actions={<FavoriteButton item={{ kind: 'lesion', id: inj.id, title: inj.name, path: `/lesiones/${inj.id}` }} />} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="space-y-2">
          <div className="card relative h-[56vh] min-h-[380px] overflow-hidden p-0">
            <BodyViewer label={`Modelo 3D: ${inj.name}`} pose={{ angles: { 'shoulder_l.abd': 6, 'shoulder_r.abd': 6 } }} poseFn={poseFn} playbackRef={pb.ref} onPhase={pb.onPhase} durationSec={3} focus={inj.camera} preset={layer} highlight={highlight} isolate={isolate} />
            <div className="absolute inset-x-0 top-0 flex justify-between gap-2 p-3">
              <Segmented label="Capa" value={layer} onChange={setLayer} options={[{ id: 'esqueleto', label: 'Huesos y ligamentos' }, { id: 'profundo', label: 'Profundo' }, { id: 'muscular', label: 'Muscular' }]} />
            </div>
            <div className="absolute bottom-3 left-3 flex gap-1.5"><Badge tone="danger">Afectada</Badge><Badge tone="accent">Relacionadas</Badge>{showMech && <ModelTag kind="simulacion-didactica" />}</div>
          </div>
          {poseFn && <PlaybackBar pb={pb} />}
        </div>
        <div>
          <ol className="no-scrollbar mb-3 flex gap-1 overflow-x-auto" aria-label="Pasos del recorrido">
            {STEPS.map((s, i) => <li key={s}><button onClick={() => setStep(i)} aria-current={i === step} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${i === step ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-fg-2'}`}>{i + 1}. {s}</button></li>)}
          </ol>
          <Card className="min-h-56">
            <p className="eyebrow mb-2">Paso {step + 1} de {STEPS.length}</p>
            <h2 className="mb-3 text-lg font-semibold">{STEPS[step]}</h2>
            {body}
            <div className="mt-5 flex justify-between">
              <Button size="sm" icon="chevronLeft" disabled={step === 0} onClick={() => setStep(step - 1)}>Anterior</Button>
              <Button size="sm" variant="primary" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Siguiente</Button>
            </div>
          </Card>
          <div className="mt-3 flex flex-wrap gap-2">
            {inj.specialties.map((s) => <Link key={s} to={`/especialidades/${s}`} className="chip hover:text-fg">{SPECIALTY_BY_ID[s]?.name}</Link>)}
            {inj.cases?.map((c) => <Link key={c} to={`/casos/${c}`} className="chip border-accent/40 text-accent"><Icon name="cases" size={13} />Caso: {CASE_BY_ID[c]?.title}</Link>)}
          </div>
        </div>
      </div>
      <div className="mt-6"><ClinicalDisclaimer /></div>
    </div>
  );
}
