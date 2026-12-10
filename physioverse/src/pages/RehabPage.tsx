import { Link } from 'react-router-dom';
import { ROOMS } from '@/data/rehab';
import { Icon } from '@/design-system/Icon';
import { ClinicalDisclaimer, PageHeader } from '@/design-system/components';
import { useDocumentTitle } from '@/hooks/useVisit';

const TOOL = { condiciones: 'Experiencias guiadas', fitts: 'Prueba de Fitts interactiva', aterrizaje: 'Aterrizaje 3D y LSI', respiracion: 'Mecánica respiratoria', equilibrio: 'Integración sensorial', mano: 'Mano 3D articulada', acuatica: 'Calculadoras de física del agua', laboratorio: 'Explorador por región' } as const;

export default function RehabPage() {
  useDocumentTitle('Centro de rehabilitación');
  return (
    <div>
      <PageHeader eyebrow="Rehab Center" icon="rehab" title="Centro de rehabilitación" subtitle="Ocho salas temáticas con simulaciones interactivas y experiencias guiadas que conectan anatomía, principios de rehabilitación y ejercicios." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ROOMS.map((r) => (
          <Link key={r.id} to={`/rehab/${r.id}`} className="card card-hover group flex flex-col p-5">
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-2xl text-xl font-bold" style={{ background: `${r.color}22`, color: r.color }}>{r.letter}</span>
              <Icon name={r.icon} size={22} className="text-fg-3" />
            </div>
            <p className="mt-4 font-semibold leading-snug">{r.name}</p>
            <p className="mt-1 line-clamp-3 text-[13px] text-fg-2">{r.description}</p>
            <p className="mt-auto pt-3 text-xs font-medium text-accent">{TOOL[r.tool]}{r.conditions.length ? ` · ${r.conditions.length} condiciones` : ''}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6"><ClinicalDisclaimer /></div>
    </div>
  );
}
