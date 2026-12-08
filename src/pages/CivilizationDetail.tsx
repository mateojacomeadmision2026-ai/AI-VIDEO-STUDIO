import { Link, useParams } from 'react-router';
import { eventsOfCivilization, getCivilization, peopleOfCivilization, placesOfCivilization, routesOf } from '@/data/repository';
import { REGION_LABELS } from '@/domain/model/labels';
import { formatRange } from '@/domain/time/dates';
import { Badge } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';
import { ConnectionGraph } from '@/components/history/ConnectionGraph';
import { Debates, DetailHeader, InfoBlock, LocationCard, NotFoundRecord, UncertaintyNote, useRecordVisit } from '@/components/history/Detail';
import { EntityLink, EntityLinkList } from '@/components/history/EntityLink';
import { SourceList } from '@/components/history/SourceList';

export default function CivilizationDetail() {
  const { id = '' } = useParams();
  const c = getCivilization(id);
  useRecordVisit(c ? { type: 'civilization', id } : null);
  if (!c) return <NotFoundRecord kind="esta civilización" back="/civilizaciones" />;
  const events = eventsOfCivilization(c.id);
  const people = peopleOfCivilization(c.id);
  const places = placesOfCivilization(c);
  const routes = routesOf('civilization', c.id);
  const facets: [string, string][] = [
    ['Contexto de origen', c.origin],
    ['Organización política', c.politics],
    ['Economía', c.economy],
    ['Sociedad', c.society],
    ['Cultura', c.culture],
    ['Religión y cosmovisión', c.religion],
    ['Ciencia y tecnología', c.science],
    ['Cambios y transformaciones', c.transformations],
  ];
  return (
    <article>
      <DetailHeader entity={{ type: 'civilization', id: c.id }} eyebrow="Civilizaciones" title={c.title} dateText={formatRange(c.period)} certainty={c.certainty} subtitle={c.summary} accent={c.color} />
      <div className="mb-6 flex flex-wrap items-center gap-1.5">
        {c.altNames?.map((n) => <Badge key={n}>También: {n}</Badge>)}
        {c.regions.map((r) => <Badge key={r} className="bg-transparent ring-1 ring-line">{REGION_LABELS[r]}</Badge>)}
        <Link to={`/comparar?a=${c.id}`} className="ml-auto inline-flex h-9 items-center gap-2 rounded-full border border-line px-3 text-sm font-medium text-ink hover:border-line-strong">
          <Icon name="columns" size={15} /> Comparar
        </Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <UncertaintyNote text={c.uncertaintyNotes} />
          <InfoBlock title="Localización">{c.locationText}</InfoBlock>
          <div className="grid gap-4 md:grid-cols-2">
            {facets.map(([t, v]) => <InfoBlock key={t} title={t}>{v}</InfoBlock>)}
          </div>
          {c.relations.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-ink">Relaciones con otras sociedades</h2>
              <ul className="space-y-2">
                {c.relations.map((r) => (
                  <li key={r.civilizationId} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface-solid p-3">
                    <EntityLink entity={{ type: 'civilization', id: r.civilizationId }} />
                    <span className="text-sm text-muted">{r.description}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {events.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-ink">Cronología</h2>
              <ol className="relative space-y-3 border-l border-line pl-5">
                {events.map((e) => (
                  <li key={e.id} className="relative">
                    <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full" style={{ background: c.color }} aria-hidden />
                    <div className="text-xs font-semibold text-gold">{formatRange(e.date)}</div>
                    <Link to={`/acontecimientos/${e.id}`} className="font-medium text-ink hover:text-accent">{e.title}</Link>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <Debates debates={c.debates} />
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-ink">Conexiones</h2>
            <ConnectionGraph entity={{ type: 'civilization', id: c.id }} />
          </section>
          <SourceList ids={c.sources} />
          <p className="text-xs text-faint">Revisado: {c.reviewedAt}</p>
        </div>
        <aside className="space-y-4">
          <LocationCard point={c.center} label={c.title} atlasQuery={`sel=civilization:${c.id}`}
            extraPoints={places.map((p) => ({ id: p.id, lat: p.location.lat, lng: p.location.lng, label: p.title }))} />
          <EntityLinkList title="Personajes destacados" items={people.map((p) => ({ type: 'person' as const, id: p.id }))} />
          <EntityLinkList title="Lugares" items={places.map((p) => ({ type: 'place' as const, id: p.id }))} />
          <EntityLinkList title="Rutas" items={routes.map((r) => ({ type: 'route' as const, id: r.id }))} />
        </aside>
      </div>
    </article>
  );
}
