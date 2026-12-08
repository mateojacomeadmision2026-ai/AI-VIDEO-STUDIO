import { useParams } from 'react-router';
import { db, eventsAtPlace, getPlace } from '@/data/repository';
import { formatRange } from '@/domain/time/dates';
import { Badge } from '@/components/ui/primitives';
import { ConnectionGraph } from '@/components/history/ConnectionGraph';
import { DetailHeader, InfoBlock, LocationCard, NotFoundRecord, UncertaintyNote, useRecordVisit } from '@/components/history/Detail';
import { EntityLinkList } from '@/components/history/EntityLink';
import { SourceList } from '@/components/history/SourceList';

const KIND: Record<string, string> = { ciudad: 'Ciudad', 'sitio-arqueologico': 'Sitio arqueológico', 'campo-de-batalla': 'Campo de batalla', region: 'Región', monumento: 'Monumento' };

export default function PlaceDetail() {
  const { id = '' } = useParams();
  const p = getPlace(id);
  useRecordVisit(p ? { type: 'place', id } : null);
  if (!p) return <NotFoundRecord kind="este lugar" back="/lugares" />;
  const events = eventsAtPlace(p.id);
  const people = db.people.filter((x) => x.places.includes(p.id));
  return (
    <article>
      <DetailHeader entity={{ type: 'place', id: p.id }} eyebrow="Lugares" title={p.title} dateText={p.period ? formatRange(p.period) : KIND[p.kind] ?? ''} certainty={p.certainty} subtitle={p.description} />
      <div className="mb-6 flex flex-wrap gap-1.5">
        <Badge>{KIND[p.kind]}</Badge>
        <Badge className="bg-transparent ring-1 ring-line">Nombre actual: {p.modernName} ({p.modernCountry})</Badge>
      </div>
      <p className="mb-6 max-w-3xl text-sm text-muted">El nombre y el país actuales se indican como referencia geográfica; no equivalen a la unidad política histórica del lugar.</p>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <UncertaintyNote text={p.uncertaintyNotes} />
          <InfoBlock title="Descripción">{p.description}</InfoBlock>
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-ink">Conexiones</h2>
            <ConnectionGraph entity={{ type: 'place', id: p.id }} />
          </section>
          <SourceList ids={p.sources} />
        </div>
        <aside className="space-y-4">
          <LocationCard point={p.location} label={p.title} atlasQuery={`lugar=${p.id}${events[0] ? `&sel=event:${events[0].id}` : ''}`} />
          <EntityLinkList title="Acontecimientos" items={events.map((e) => ({ type: 'event' as const, id: e.id }))} />
          <EntityLinkList title="Civilizaciones" items={p.civilizations.map((cid) => ({ type: 'civilization' as const, id: cid }))} />
          <EntityLinkList title="Personajes" items={people.map((x) => ({ type: 'person' as const, id: x.id }))} />
        </aside>
      </div>
    </article>
  );
}
