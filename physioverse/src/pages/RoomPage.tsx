import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ROOM_BY_ID, type Room, type RoomCondition } from '@/data/rehab';
import { EXERCISES, EXERCISE_BY_ID } from '@/data/exercises';
import { INJURY_BY_ID } from '@/data/injuries';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import { structureBounds } from '@/anatomy/model';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { ExercisePlayer } from '@/exercises/ExercisePlayer';
import { AquaticLab, BreathingLab, FittsTask, HandLab, LandingLab, SensoryBalance } from '@/rehabilitation/tools';
import { Badge, Card, ClinicalDisclaimer, LinkCard, PageHeader, RefList, Tabs } from '@/design-system/components';
import { Icon } from '@/design-system/Icon';
import { REGION_LABEL, type Region } from '@/types/content';
import { REGION_CAMERA } from '@/anatomy/regions';
import { useDocumentTitle, useVisit } from '@/hooks/useVisit';
import NotFoundPage from './NotFoundPage';

function GuidedCondition({ c }: { c: RoomCondition }) {
  const [ex, setEx] = useState(c.exercises[0]!);
  const b = structureBounds(c.structures[0]!);
  const highlight = useMemo(() => Object.fromEntries(c.structures.map((s, i) => [s, i === 0 ? '#ff6b6b' : '#4cc3ff'])), [c]);
  const exercise = EXERCISE_BY_ID[ex]!;
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card relative h-[46vh] min-h-[320px] overflow-hidden p-0">
          <BodyViewer label={`Anatomía relevante: ${c.name}`} pose={{ angles: { 'shoulder_l.abd': 6, 'shoulder_r.abd': 6 } }} focus={b ? { target: b.center, distance: Math.max(0.8, b.radius * 4.5), view: 'anterior' } : { target: [0, 1, 0], distance: 3, view: 'anterior' }} preset="profundo" highlight={highlight} />
          <div className="absolute bottom-3 left-3"><Badge>Estructuras clave resaltadas</Badge></div>
        </div>
        <div className="space-y-3">
          <Card>
            <p className="eyebrow mb-1">1 · Explicación</p>
            <p className="text-sm text-fg-2">{c.summary}</p>
            {c.injury && <Link to={`/lesiones/${c.injury}`} className="mt-2 inline-flex items-center gap-1 text-sm text-accent"><Icon name="injury" size={14} />Recorrido completo de la lesión: {INJURY_BY_ID[c.injury]?.name}</Link>}
          </Card>
          <Card>
            <p className="eyebrow mb-1">2 · Estructuras anatómicas</p>
            <div className="flex flex-wrap gap-1.5">{c.structures.map((s) => <Link key={s} to={`/atlas/${s}`} className="chip hover:text-fg">{STRUCTURE_BY_ID[s]?.name}</Link>)}</div>
          </Card>
          <Card>
            <p className="eyebrow mb-1">3 · Principios de rehabilitación</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">{c.principles.map((p) => <li key={p}>{p}</li>)}</ul>
            <div className="mt-2"><RefList ids={c.refs} /></div>
          </Card>
        </div>
      </div>
      <div>
        <p className="eyebrow mb-2">4 · Ejercicios demostrativos</p>
        <div className="mb-3 flex flex-wrap gap-1.5">{c.exercises.map((e) => <button key={e} onClick={() => setEx(e)} className={`chip ${e === ex ? 'border-accent bg-accent-soft text-accent' : ''}`}>{EXERCISE_BY_ID[e]?.name}</button>)}</div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <ExercisePlayer key={ex} ex={exercise} height="h-[44vh] min-h-[300px]" compact />
          <Card>
            <p className="font-semibold">{exercise.name}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-fg-2">{exercise.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <p className="mt-2 text-xs text-fg-3">{exercise.dosageExample}</p>
            <Link to={`/ejercicios/${exercise.id}`} className="mt-3 inline-flex items-center gap-1 text-sm text-accent">Ficha completa del ejercicio<Icon name="chevronRight" size={14} /></Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Conditions({ room }: { room: Room }) {
  const [params, setParams] = useSearchParams();
  const sel = room.conditions.find((c) => c.id === params.get('c'));
  if (sel) return (
    <div>
      <button className="mb-3 inline-flex items-center gap-1 text-sm text-accent" onClick={() => setParams({})}><Icon name="chevronLeft" size={16} />Todas las condiciones</button>
      <h2 className="mb-4 text-2xl font-semibold">{sel.name}</h2>
      <GuidedCondition c={sel} />
    </div>
  );
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {room.conditions.map((c) => <LinkCard key={c.id} to={`/rehab/${room.id}?c=${c.id}`} title={c.name} subtitle={c.summary} icon={room.icon} accent={room.color} meta={<Badge>{c.exercises.length} ejercicios</Badge>} />)}
    </div>
  );
}

function ExerciseLab() {
  const [region, setRegion] = useState<Region>('muslo-rodilla');
  const list = EXERCISES.filter((e) => e.regions.includes(region));
  const [ex, setEx] = useState(list[0]?.id);
  const exercise = ex && EXERCISE_BY_ID[ex] && EXERCISE_BY_ID[ex]!.regions.includes(region) ? EXERCISE_BY_ID[ex]! : list[0];
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="p-3">
          <p className="eyebrow mb-2">1 · Región corporal</p>
          <div className="mb-2 h-48 overflow-hidden rounded-2xl"><BodyViewer label="Selector de región" pose={{ angles: { 'shoulder_l.abd': 8, 'shoulder_r.abd': 8 } }} focus={{ ...REGION_CAMERA[region], distance: REGION_CAMERA[region].distance * 1.8 }} preset="muscular" interactive={false} /></div>
          <div className="flex flex-col gap-1">{(Object.keys(REGION_LABEL) as Region[]).map((r) => <button key={r} onClick={() => setRegion(r)} className={`rounded-xl px-3 py-1.5 text-left text-sm ${r === region ? 'bg-accent-soft text-accent' : 'hover:bg-surface-2'}`}>{REGION_LABEL[r]} <span className="text-fg-3">({EXERCISES.filter((e) => e.regions.includes(r)).length})</span></button>)}</div>
        </Card>
        <div>
          <p className="eyebrow mb-2">2 · Ejercicios de la región</p>
          <div className="mb-3 flex flex-wrap gap-1.5">{list.map((e) => <button key={e.id} onClick={() => setEx(e.id)} className={`chip ${exercise?.id === e.id ? 'border-accent bg-accent-soft text-accent' : ''}`}>{e.name}</button>)}</div>
          {exercise ? (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <ExercisePlayer key={exercise.id} ex={exercise} height="h-[46vh] min-h-[320px]" compact />
              <Card>
                <p className="eyebrow mb-1">3 · Estructuras implicadas</p>
                <div className="flex flex-wrap gap-1.5">{[...exercise.primary, ...exercise.secondary, ...(exercise.structures ?? [])].map((s) => <Link key={s} to={`/atlas/${s}`} className="chip hover:text-fg">{STRUCTURE_BY_ID[s]?.name}</Link>)}</div>
                <p className="mt-3 text-sm text-fg-2">{exercise.summary}</p>
                <Link to={`/ejercicios/${exercise.id}`} className="mt-3 inline-flex items-center gap-1 text-sm text-accent">Técnica, progresiones y precauciones<Icon name="chevronRight" size={14} /></Link>
              </Card>
            </div>
          ) : <p className="text-sm text-fg-3">No hay ejercicios para esta región todavía.</p>}
        </div>
      </div>
    </div>
  );
}

export default function RoomPage() {
  const { id } = useParams();
  const room = id ? ROOM_BY_ID[id] : undefined;
  useDocumentTitle(room ? `Sala ${room.letter}: ${room.name}` : 'Sala');
  useVisit('sala', room?.id, room ? `Sala ${room.letter}: ${room.name}` : undefined, `/rehab/${room?.id}`);
  const [tab, setTab] = useState<'herramienta' | 'condiciones'>('herramienta');
  if (!room) return <NotFoundPage />;
  const hasTool = room.tool !== 'condiciones';
  const tool = (() => {
    switch (room.tool) {
      case 'fitts': return <FittsTask />;
      case 'aterrizaje': return <LandingLab />;
      case 'respiracion': return <BreathingLab />;
      case 'equilibrio': return <SensoryBalance />;
      case 'mano': return <HandLab />;
      case 'acuatica': return <AquaticLab />;
      case 'laboratorio': return <ExerciseLab />;
      default: return null;
    }
  })();
  return (
    <div>
      <Link to="/rehab" className="mb-3 inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg"><Icon name="chevronLeft" size={16} />Centro de rehabilitación</Link>
      <PageHeader eyebrow={`Sala ${room.letter}`} icon={room.icon} title={room.name} subtitle={room.description}
        actions={hasTool && room.conditions.length > 0 ? <Tabs label="Contenido de la sala" value={tab} onChange={setTab} tabs={[{ id: 'herramienta', label: 'Simulación' }, { id: 'condiciones', label: 'Condiciones' }]} /> : undefined} />
      {hasTool && tab === 'herramienta' ? tool : <Conditions room={room} />}
      <div className="mt-6"><Card><RefList ids={room.refs} /></Card></div>
      <div className="mt-4"><ClinicalDisclaimer compact /></div>
    </div>
  );
}
