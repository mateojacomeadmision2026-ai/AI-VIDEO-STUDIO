import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EXERCISES, POSITION_LABEL, TYPE_LABEL, type ExerciseType, type Position } from '@/data/exercises';
import { SPECIALTIES } from '@/data/specialties';
import { REGION_LABEL, type Region } from '@/types/content';
import { Badge, LinkCard, PageHeader, Tabs } from '@/design-system/components';
import { SessionBuilder } from '@/exercises/SessionBuilder';
import { useDocumentTitle } from '@/hooks/useVisit';
import { norm } from '@/utils/text';

const LEVEL = { 1: 'Básico', 2: 'Intermedio', 3: 'Avanzado' } as const;

export default function ExercisesPage() {
  useDocumentTitle('Biblioteca de ejercicios');
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as 'biblioteca' | 'sesiones') ?? 'biblioteca';
  const [q, setQ] = useState('');
  const [region, setRegion] = useState<Region | ''>((params.get('region') as Region) ?? '');
  const [type, setType] = useState<ExerciseType | ''>('');
  const [spec, setSpec] = useState('');
  const [level, setLevel] = useState('');
  const [equip, setEquip] = useState('');
  const [pos, setPos] = useState<Position | ''>('');

  const equipment = useMemo(() => [...new Set(EXERCISES.flatMap((e) => e.equipment))].sort(), []);
  const list = useMemo(() => EXERCISES.filter((e) =>
    (!q || norm(`${e.name} ${e.summary} ${e.goals.join(' ')} ${e.precautions.join(' ')}`).includes(norm(q))) &&
    (!region || e.regions.includes(region)) && (!type || e.types.includes(type)) && (!spec || e.specialties.includes(spec)) &&
    (!level || String(e.level) === level) && (!equip || e.equipment.includes(equip)) && (!pos || e.position === pos)), [q, region, type, spec, level, equip, pos]);

  const sel = 'field h-11 text-sm';
  return (
    <div>
      <PageHeader eyebrow="Exercise Universe" icon="exercise" title="Biblioteca de ejercicios" subtitle="Ejercicio terapéutico organizado por región, objetivo, tipo, especialidad, nivel, material, posición y precauciones. Cada ejercicio incluye una demostración 3D."
        actions={<Tabs label="Sección" value={tab} onChange={(t) => setParams({ tab: t })} tabs={[{ id: 'biblioteca', label: 'Biblioteca', icon: 'exercise' }, { id: 'sesiones', label: 'Sesiones', icon: 'cases' }]} />} />
      {tab === 'sesiones' ? <SessionBuilder /> : (
        <>
          <div className="card mb-4 grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-4">
            <input className="field lg:col-span-4" placeholder="Buscar por nombre, objetivo o precaución…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar ejercicio" />
            <select className={sel} value={region} onChange={(e) => setRegion(e.target.value as Region)} aria-label="Región"><option value="">Todas las regiones</option>{Object.entries(REGION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <select className={sel} value={type} onChange={(e) => setType(e.target.value as ExerciseType)} aria-label="Tipo / objetivo funcional"><option value="">Todos los tipos</option>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <select className={sel} value={spec} onChange={(e) => setSpec(e.target.value)} aria-label="Especialidad"><option value="">Todas las especialidades</option>{SPECIALTIES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            <select className={sel} value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Nivel"><option value="">Todos los niveles</option>{Object.entries(LEVEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <select className={sel} value={equip} onChange={(e) => setEquip(e.target.value)} aria-label="Material"><option value="">Cualquier material</option>{equipment.map((e) => <option key={e} value={e}>{e}</option>)}</select>
            <select className={sel} value={pos} onChange={(e) => setPos(e.target.value as Position)} aria-label="Posición corporal"><option value="">Cualquier posición</option>{Object.entries(POSITION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </div>
          <p className="mb-3 text-sm text-fg-3" aria-live="polite">{list.length} ejercicios</p>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {list.map((e) => (
              <LinkCard key={e.id} to={`/ejercicios/${e.id}`} title={e.name} subtitle={e.summary} icon="exercise"
                meta={<><Badge tone="accent">{LEVEL[e.level]}</Badge><Badge>{POSITION_LABEL[e.position]}</Badge>{e.types.slice(0, 2).map((t) => <Badge key={t}>{TYPE_LABEL[t]}</Badge>)}{e.consult.length > 0 && <Badge tone="warn">Precauciones</Badge>}</>} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
