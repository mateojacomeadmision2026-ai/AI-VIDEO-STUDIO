import { useMemo, useState } from 'react';
import { db, personRange } from '@/data/repository';
import { normalize } from '@/domain/search/normalize';
import { EmptyState, inputClass, PageHeader } from '@/components/ui/primitives';
import { PersonCard } from '@/components/history/Cards';

export default function PeoplePage() {
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const nq = normalize(q);
    return db.people
      .filter((p) => !nq || normalize([p.title, ...(p.altNames ?? []), ...p.roles, p.summary].join(' ')).includes(nq))
      .sort((a, b) => personRange(a).start.y - personRange(b).start.y);
  }, [q]);
  return (
    <div>
      <PageHeader eyebrow="Biblioteca histórica" title="Personajes históricos"
        subtitle="Biografías con fechas conocidas o estimadas, contexto, legado y debates. Sin diálogos inventados ni citas sin fuente." />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar por nombre o rol" aria-label="Filtrar personajes" className={`${inputClass} mb-6 sm:max-w-sm`} />
      <p className="mb-3 text-sm text-muted" aria-live="polite">{list.length} personajes</p>
      {list.length === 0 ? <EmptyState icon="users" title="Ningún personaje coincide" /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PersonCard key={p.id} p={p} />)}</div>
      )}
    </div>
  );
}
