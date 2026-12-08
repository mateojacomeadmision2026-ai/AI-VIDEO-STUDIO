import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { db } from '@/data/repository';
import { normalize } from '@/domain/search/normalize';
import { EmptyState, inputClass, PageHeader } from '@/components/ui/primitives';
import { PlaceCard } from '@/components/history/Cards';
import { WorldMiniMap } from '@/components/history/WorldMiniMap';

export default function PlacesPage() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const list = useMemo(() => {
    const nq = normalize(q);
    return db.places.filter((p) => !nq || normalize([p.title, p.modernName, p.modernCountry, p.description].join(' ')).includes(nq));
  }, [q]);
  return (
    <div>
      <PageHeader eyebrow="Biblioteca histórica" title="Lugares históricos" subtitle="Ciudades, sitios arqueológicos y escenarios de acontecimientos. Pulsa un punto del mapa para abrir su ficha." />
      <div className="mb-6">
        <WorldMiniMap points={list.map((p) => ({ id: p.id, lat: p.location.lat, lng: p.location.lng, label: p.title }))} onPick={(id) => navigate(`/lugares/${id}`)} showLabels={false} ariaLabel="Mapa de lugares históricos" />
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar por nombre o país actual" aria-label="Filtrar lugares" className={`${inputClass} mb-6 sm:max-w-sm`} />
      {list.length === 0 ? <EmptyState icon="pin" title="Ningún lugar coincide" /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
      )}
    </div>
  );
}
