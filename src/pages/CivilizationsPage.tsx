import { useMemo, useState } from 'react';
import { db } from '@/data/repository';
import { MACRO_REGIONS } from '@/domain/model/labels';
import { normalize } from '@/domain/search/normalize';
import { Chip, EmptyState, inputClass, PageHeader } from '@/components/ui/primitives';
import { CivilizationCard } from '@/components/history/Cards';

type Sort = 'cronologico' | 'alfabetico';

export default function CivilizationsPage() {
  const [q, setQ] = useState('');
  const [macro, setMacro] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('cronologico');
  const list = useMemo(() => {
    const regions = MACRO_REGIONS.find((m) => m.id === macro)?.regions;
    const nq = normalize(q);
    return db.civilizations
      .filter((c) => !regions || c.regions.some((r) => regions.includes(r)))
      .filter((c) => !nq || normalize([c.title, ...(c.altNames ?? []), c.summary, c.locationText].join(' ')).includes(nq))
      .sort((a, b) => (sort === 'alfabetico' ? a.title.localeCompare(b.title, 'es') : a.period.start.y - b.period.start.y));
  }, [q, macro, sort]);
  return (
    <div>
      <PageHeader eyebrow="Biblioteca histórica" title="Civilizaciones, reinos e imperios"
        subtitle="Sociedades de todos los continentes, con sus transformaciones, relaciones y fuentes. Las fechas marcan hitos convencionales: ninguna sociedad fue una entidad invariable." />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar por nombre o lugar" aria-label="Filtrar civilizaciones" className={`${inputClass} sm:max-w-xs`} />
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="group" aria-label="Filtrar por región">
          <Chip active={macro === null} onClick={() => setMacro(null)}>Todas</Chip>
          {MACRO_REGIONS.map((m) => <Chip key={m.id} active={macro === m.id} onClick={() => setMacro(macro === m.id ? null : m.id)}>{m.label}</Chip>)}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Ordenar" className="h-9 rounded-full border border-line bg-surface-2 px-3 text-sm text-ink sm:ml-auto">
          <option value="cronologico">Orden cronológico</option>
          <option value="alfabetico">Orden alfabético</option>
        </select>
      </div>
      <p className="mb-3 text-sm text-muted" aria-live="polite">{list.length} {list.length === 1 ? 'sociedad' : 'sociedades'}</p>
      {list.length === 0 ? <EmptyState icon="landmark" title="Ninguna sociedad coincide con los filtros" /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <CivilizationCard key={c.id} c={c} />)}</div>
      )}
    </div>
  );
}
