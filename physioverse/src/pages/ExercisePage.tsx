import { Link, useNavigate, useParams } from 'react-router-dom';
import { EXERCISE_BY_ID, POSITION_LABEL, TYPE_LABEL } from '@/data/exercises';
import { ExercisePlayer } from '@/exercises/ExercisePlayer';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import { JOINT_BY_ID } from '@/data/anatomy/joints';
import { SPECIALTY_BY_ID } from '@/data/specialties';
import { REGION_LABEL } from '@/types/content';
import { Badge, Button, Callout, Card, ClinicalDisclaimer, FavoriteButton, PageHeader, RefList } from '@/design-system/components';
import { Icon } from '@/design-system/Icon';
import { useDocumentTitle, useVisit } from '@/hooks/useVisit';
import { uid, useUser } from '@/stores/userStore';
import NotFoundPage from './NotFoundPage';

const LEVEL = { 1: 'Básico', 2: 'Intermedio', 3: 'Avanzado' } as const;

function List({ title, items, icon = 'check', tone }: { title: string; items: string[]; icon?: string; tone?: string }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="eyebrow mb-2">{title}</p>
      <ul className="space-y-1.5">{items.map((s) => <li key={s} className="flex gap-2 text-[14px] leading-snug text-fg-2"><Icon name={icon} size={16} className={`mt-0.5 shrink-0 ${tone ?? 'text-accent'}`} />{s}</li>)}</ul>
    </div>
  );
}

export default function ExercisePage() {
  const { id } = useParams();
  const ex = id ? EXERCISE_BY_ID[id] : undefined;
  useDocumentTitle(ex?.name ?? 'Ejercicio');
  useVisit('ejercicio', ex?.id, ex?.name, `/ejercicios/${ex?.id}`);
  const navigate = useNavigate();
  const sessions = useUser((s) => s.data.sessions);
  const saveSession = useUser((s) => s.saveSession);
  if (!ex) return <NotFoundPage />;

  const addToSession = () => {
    const last = sessions[0];
    const item = { exerciseId: ex.id, sets: 2, reps: '10', restSec: 60, notes: '' };
    if (last) saveSession({ ...last, items: [...last.items, item] });
    else saveSession({ id: uid('ses'), title: 'Sesión educativa', goal: ex.goals[0] ?? '', region: ex.regions[0] ?? '', createdAt: Date.now(), updatedAt: Date.now(), items: [item], notes: '' });
    navigate('/ejercicios?tab=sesiones');
  };

  return (
    <div>
      <PageHeader eyebrow="Biblioteca de ejercicios" icon="exercise" title={ex.name} subtitle={ex.summary}
        actions={<><FavoriteButton item={{ kind: 'ejercicio', id: ex.id, title: ex.name, path: `/ejercicios/${ex.id}` }} /><Button icon="plus" onClick={addToSession}>Añadir a sesión</Button></>} />
      <div className="mb-4 flex flex-wrap gap-1.5">
        <Badge tone="accent">{LEVEL[ex.level]}</Badge>
        <Badge>{POSITION_LABEL[ex.position]}</Badge>
        {ex.types.map((t) => <Badge key={t}>{TYPE_LABEL[t]}</Badge>)}
        {ex.regions.map((r) => <Badge key={r}>{REGION_LABEL[r]}</Badge>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <ExercisePlayer ex={ex} />
          <Card>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="eyebrow mb-2">Músculos principales (ilustrativo)</p>
                <div className="flex flex-wrap gap-1.5">{ex.primary.map((m) => <Link key={m} to={`/atlas/${m}`} className="chip hover:text-fg">{STRUCTURE_BY_ID[m]?.name}</Link>)}</div>
                {ex.secondary.length > 0 && <><p className="eyebrow mb-2 mt-3">Secundarios</p><div className="flex flex-wrap gap-1.5">{ex.secondary.map((m) => <Link key={m} to={`/atlas/${m}`} className="chip hover:text-fg">{STRUCTURE_BY_ID[m]?.name}</Link>)}</div></>}
              </div>
              <div>
                <p className="eyebrow mb-2">Articulaciones implicadas</p>
                <div className="flex flex-wrap gap-1.5">{ex.joints.map((j) => <Link key={j} to={`/biomecanica?tab=articular&joint=${j}`} className="chip hover:text-fg"><Icon name="biomech" size={13} />{JOINT_BY_ID[j]?.name}</Link>)}</div>
                {(ex.structures?.length ?? 0) > 0 && <><p className="eyebrow mb-2 mt-3">Otras estructuras (resaltadas en azul)</p><div className="flex flex-wrap gap-1.5">{ex.structures!.map((m) => <Link key={m} to={`/atlas/${m}`} className="chip hover:text-fg">{STRUCTURE_BY_ID[m]?.name}</Link>)}</div></>}
              </div>
            </div>
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="space-y-5">
            <div>
              <p className="eyebrow mb-2">Técnica</p>
              <ol className="space-y-2">{ex.steps.map((s, i) => <li key={s} className="flex gap-3 text-[14px] leading-snug"><span className="tabular grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent">{i + 1}</span><span className="text-fg-2">{s}</span></li>)}</ol>
            </div>
            <List title="Claves" items={ex.cues} />
            <List title="Errores frecuentes" items={ex.errors} icon="close" tone="text-danger" />
            <div className="grid gap-4 sm:grid-cols-2">
              <List title="Progresiones" items={ex.progressions} icon="plus" />
              <List title="Regresiones" items={ex.regressions} icon="minus" />
            </div>
            <div><p className="eyebrow mb-1">Material</p><p className="text-sm text-fg-2">{ex.equipment.join(' · ')}</p></div>
            <div><p className="eyebrow mb-1">Especialidades</p><div className="flex flex-wrap gap-1.5">{ex.specialties.map((s) => <Link key={s} to={`/especialidades/${s}`} className="chip hover:text-fg">{SPECIALTY_BY_ID[s]?.name}</Link>)}</div></div>
          </Card>
          <Callout tone="info" title="Dosificación (ejemplo educativo)">{ex.dosageExample}</Callout>
          {ex.precautions.length > 0 && <Callout tone="warn" title="Precauciones"><ul className="list-disc pl-4">{ex.precautions.map((p) => <li key={p}>{p}</li>)}</ul></Callout>}
          {ex.consult.length > 0 && <Callout tone="danger" title="Consulta a un profesional antes de realizarlo si…"><ul className="list-disc pl-4">{ex.consult.map((p) => <li key={p}>{p}</li>)}</ul></Callout>}
          <Card><RefList ids={ex.refs} /></Card>
        </div>
      </div>
      <div className="mt-6"><ClinicalDisclaimer compact /></div>
    </div>
  );
}
