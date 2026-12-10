import { Link } from 'react-router-dom';
import { casesBySpecialty } from '@/data/cases';
import { SPECIALTIES } from '@/data/specialties';
import { masteredSpecialties } from '@/progress/progression';
import { useProgress } from '@/store/progress';
import { Icon } from '@/components/Icon';
import { PageHeader } from '@/components/ui';

export default function Especialidades() {
  const mastered = new Set(masteredSpecialties(useProgress((s) => s.results)));
  return (
    <div>
      <PageHeader title="Especialidades" subtitle="Número real de casos por especialidad (como principal o secundaria). Las especialidades con menos de tres casos están marcadas como catálogo en expansión." />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SPECIALTIES.map((s) => {
          const cases = casesBySpecialty(s.id);
          const expanding = cases.length < 3;
          return (
            <li key={s.id} className="card flex flex-col gap-2 p-4">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-lg" style={{ background: `hsl(${s.hue} 60% 50% / 0.18)`, color: `hsl(${s.hue} 70% 62%)` }}>
                  <Icon name={s.icon} />
                </span>
                <h2 className="font-semibold">{s.name}</h2>
              </div>
              <p className="text-sm text-muted">{s.description}</p>
              <div className="flex flex-wrap gap-1.5">
                <span className="chip">{cases.length} caso(s)</span>
                {expanding && <span className="chip text-warn">Catálogo en expansión</span>}
                {mastered.has(s.id) && <span className="chip text-ok">Dominada</span>}
              </div>
              {cases.length > 0 && (
                <ul className="mt-1 space-y-1 text-sm">
                  {cases.map((c) => <li key={c.id}><Link className="text-info underline" to={`/caso/${c.id}`}>{c.teaser}</Link></li>)}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
