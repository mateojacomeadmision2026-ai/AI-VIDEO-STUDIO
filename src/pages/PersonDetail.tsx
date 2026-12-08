import { useParams } from 'react-router';
import { eventsOfPerson, getPerson, personRange } from '@/data/repository';
import { formatDate, formatRange } from '@/domain/time/dates';
import { Badge } from '@/components/ui/primitives';
import { ConnectionGraph } from '@/components/history/ConnectionGraph';
import { Debates, DetailHeader, InfoBlock, LocationCard, NotFoundRecord, UncertaintyNote, useRecordVisit } from '@/components/history/Detail';
import { EntityLinkList } from '@/components/history/EntityLink';
import { SourceList } from '@/components/history/SourceList';

export default function PersonDetail() {
  const { id = '' } = useParams();
  const p = getPerson(id);
  useRecordVisit(p ? { type: 'person', id } : null);
  if (!p) return <NotFoundRecord kind="este personaje" back="/personajes" />;
  const events = eventsOfPerson(p.id);
  const life = p.birth || p.death ? `${p.birth ? formatDate(p.birth) : '¿?'} – ${p.death ? formatDate(p.death) : '¿?'}` : formatRange(personRange(p));
  return (
    <article>
      <DetailHeader entity={{ type: 'person', id: p.id }} eyebrow="Personajes" title={p.title} dateText={life} certainty={p.certainty} subtitle={p.summary} />
      <div className="mb-6 flex flex-wrap gap-1.5">
        {p.roles.map((r) => <Badge key={r}>{r}</Badge>)}
        {p.active && <Badge className="bg-transparent ring-1 ring-line">Actividad / reinado: {formatRange(p.active)}</Badge>}
        {p.altNames?.map((n) => <Badge key={n} className="bg-transparent ring-1 ring-line">También: {n}</Badge>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <UncertaintyNote text={p.uncertaintyNotes} />
          <InfoBlock title="Biografía">{p.biography}</InfoBlock>
          <InfoBlock title="Contexto">{p.context}</InfoBlock>
          <InfoBlock title="Legado">{p.legacy}</InfoBlock>
          {p.timeline.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-ink">Cronología personal</h2>
              <ol className="relative space-y-3 border-l border-line pl-5">
                {p.timeline.map((t) => (
                  <li key={t.text} className="relative">
                    <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold" aria-hidden />
                    <div className="text-xs font-semibold text-gold">{formatDate(t.date)}</div>
                    <div className="text-ink">{t.text}</div>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <Debates debates={p.debates} />
          <p className="rounded-2xl bg-surface-2 p-3 text-xs text-muted">Política editorial: TimeAtlas no reproduce diálogos ni citas atribuidas sin una fuente primaria verificable.</p>
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-ink">Conexiones</h2>
            <ConnectionGraph entity={{ type: 'person', id: p.id }} />
          </section>
          <SourceList ids={p.sources} />
          <p className="text-xs text-faint">Revisado: {p.reviewedAt}</p>
        </div>
        <aside className="space-y-4">
          <LocationCard point={p.location} label={p.title} atlasQuery={`anio=${personRange(p).start.y}${events[0] ? `&sel=event:${events[0].id}` : ''}`} />
          <EntityLinkList title="Civilizaciones" items={p.civilizations.map((id) => ({ type: 'civilization' as const, id }))} />
          <EntityLinkList title="Acontecimientos" items={events.map((e) => ({ type: 'event' as const, id: e.id }))} />
          <EntityLinkList title="Lugares" items={p.places.map((id) => ({ type: 'place' as const, id }))} />
        </aside>
      </div>
    </article>
  );
}
