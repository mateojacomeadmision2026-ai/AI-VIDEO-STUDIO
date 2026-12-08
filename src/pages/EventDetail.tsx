import { useParams } from 'react-router';
import { getEvent, getPlace, routesOf } from '@/data/repository';
import { CATEGORY_LABELS, REGION_LABELS } from '@/domain/model/labels';
import { formatRange } from '@/domain/time/dates';
import { Badge } from '@/components/ui/primitives';
import { ConnectionGraph } from '@/components/history/ConnectionGraph';
import { Debates, DetailHeader, InfoBlock, LocationCard, NotFoundRecord, UncertaintyNote, useRecordVisit } from '@/components/history/Detail';
import { EntityLinkList } from '@/components/history/EntityLink';
import { SourceList } from '@/components/history/SourceList';

export default function EventDetail() {
  const { id = '' } = useParams();
  const e = getEvent(id);
  useRecordVisit(e ? { type: 'event', id } : null);
  if (!e) return <NotFoundRecord kind="este acontecimiento" back="/acontecimientos" />;
  const d = e.details;
  const place = e.placeId ? getPlace(e.placeId) : undefined;
  const routes = routesOf('event', e.id);
  return (
    <article>
      <DetailHeader entity={{ type: 'event', id: e.id }} eyebrow="Acontecimientos" title={e.title} dateText={formatRange(e.date)} certainty={e.certainty} subtitle={e.summary} />
      <div className="mb-6 flex flex-wrap gap-1.5">
        {e.categories.map((c) => <Badge key={c}>{CATEGORY_LABELS[c]}</Badge>)}
        {e.regions.map((r) => <Badge key={r} className="bg-transparent ring-1 ring-line">{REGION_LABELS[r]}</Badge>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <UncertaintyNote text={e.uncertaintyNotes} />
          {d?.context && <InfoBlock title="Contexto histórico">{d.context}</InfoBlock>}
          {d?.participants && <InfoBlock title="Participantes"><ul className="list-disc space-y-1 pl-5">{d.participants.map((p) => <li key={p}>{p}</li>)}</ul></InfoBlock>}
          {d?.causes && <InfoBlock title="Causas"><ul className="list-disc space-y-1 pl-5">{d.causes.map((p) => <li key={p}>{p}</li>)}</ul></InfoBlock>}
          {d?.development && <InfoBlock title="Desarrollo">{d.development}</InfoBlock>}
          {d?.result && <InfoBlock title="Resultado">{d.result}</InfoBlock>}
          {d?.consequences && <InfoBlock title="Consecuencias"><ul className="list-disc space-y-1 pl-5">{d.consequences.map((p) => <li key={p}>{p}</li>)}</ul></InfoBlock>}
          {e.categories.includes('guerra') && (
            <p className="text-xs text-faint">TimeAtlas no incluye cifras de combatientes ni de bajas cuando no pueden verificarse con fuentes fiables.</p>
          )}
          <Debates debates={e.debates} />
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-ink">Conexiones</h2>
            <ConnectionGraph entity={{ type: 'event', id: e.id }} />
          </section>
          <SourceList ids={e.sources} />
          <p className="text-xs text-faint">Revisado: {e.reviewedAt}</p>
        </div>
        <aside className="space-y-4">
          <LocationCard point={e.location} label={place?.title ?? e.title} atlasQuery={`sel=event:${e.id}`} />
          <EntityLinkList title="Civilizaciones" items={e.civilizations.map((id) => ({ type: 'civilization' as const, id }))} />
          <EntityLinkList title="Personajes" items={e.people.map((id) => ({ type: 'person' as const, id }))} />
          <EntityLinkList title="Lugar" items={place ? [{ type: 'place', id: place.id }] : []} />
          <EntityLinkList title="Acontecimientos relacionados" items={e.related.map((id) => ({ type: 'event' as const, id }))} />
          <EntityLinkList title="Rutas" items={routes.map((r) => ({ type: 'route' as const, id: r.id }))} />
        </aside>
      </div>
    </article>
  );
}
