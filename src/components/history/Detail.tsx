import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { Certainty, Debate, EntityRef, GeoPoint } from '@/domain/model/types';
import { ENTITY_LABELS } from '@/domain/model/labels';
import { useLibrary } from '@/store/library';
import { Icon } from '../ui/Icon';
import { EmptyState } from '../ui/primitives';
import { CertaintyBadge } from './CertaintyBadge';
import { CollectionMenu, FavoriteButton } from './FavoriteButton';
import { WorldMiniMap, type MiniMapPoint } from './WorldMiniMap';

export function useRecordVisit(ref: EntityRef | null) {
  const record = useLibrary((s) => s.recordVisit);
  const key = ref ? `${ref.type}:${ref.id}` : '';
  useEffect(() => {
    if (ref) record(ref);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

export function DetailHeader({ entity, eyebrow, title, dateText, certainty, subtitle, accent }: {
  entity: EntityRef;
  eyebrow?: string;
  title: string;
  dateText: string;
  certainty: Certainty;
  subtitle?: string;
  accent?: string;
}) {
  return (
    <header className="mb-8">
      <nav aria-label="Ruta de navegación" className="mb-4 text-sm text-muted">
        <Link to={`/${{ event: 'acontecimientos', civilization: 'civilizaciones', person: 'personajes', place: 'lugares' }[entity.type as 'event'] ?? ''}`} className="inline-flex items-center gap-1 hover:text-ink">
          <Icon name="chevronLeft" size={16} /> {eyebrow ?? ENTITY_LABELS[entity.type]}
        </Link>
      </nav>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-sm font-semibold text-gold" style={accent ? { color: accent } : undefined}>{dateText}</span>
        <CertaintyBadge certainty={certainty} />
      </div>
      <h1 className="mt-2 font-display text-[32px] font-semibold leading-tight tracking-tight text-ink text-balance sm:text-[44px]">{title}</h1>
      {subtitle && <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-muted text-pretty">{subtitle}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <FavoriteButton entity={entity} />
        <CollectionMenu entity={entity} />
      </div>
    </header>
  );
}

export function InfoBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-surface-solid p-5">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-faint">{title}</h2>
      <div className="text-[15px] leading-relaxed text-ink">{children}</div>
    </section>
  );
}

export function UncertaintyNote({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <div className="flex gap-3 rounded-2xl border border-gold/30 bg-gold-soft p-4 text-sm leading-relaxed text-ink" role="note">
      <Icon name="info" size={18} className="mt-0.5 shrink-0 text-gold" />
      <div><strong>Nota de incertidumbre.</strong> {text}</div>
    </div>
  );
}

export function Debates({ debates }: { debates?: Debate[] }) {
  if (!debates?.length) return null;
  return (
    <section>
      <h2 className="mb-3 font-display text-xl font-semibold text-ink">Debates historiográficos</h2>
      <div className="space-y-3">
        {debates.map((d) => (
          <div key={d.topic} className="rounded-3xl border border-line bg-surface-solid p-5">
            <h3 className="font-semibold text-ink">{d.topic}</h3>
            <ul className="mt-2 space-y-1.5 text-[15px] leading-relaxed text-muted">
              {d.positions.map((p) => (
                <li key={p} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />{p}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function LocationCard({ point, label, atlasQuery, extraPoints = [] }: { point?: GeoPoint; label: string; atlasQuery: string; extraPoints?: MiniMapPoint[] }) {
  if (!point) {
    return <EmptyState icon="pin" title="Sin ubicación registrada">No se dispone de una localización fiable para este registro.</EmptyState>;
  }
  return (
    <section className="rounded-3xl border border-line bg-surface-solid p-4">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-faint">Localización</h2>
      <WorldMiniMap points={[{ id: 'main', lat: point.lat, lng: point.lng, label, state: 'selected' }, ...extraPoints]} focus={{ lat: point.lat, lng: point.lng, zoom: 3 }} ariaLabel={`Localización de ${label}`} />
      <p className="mt-2 text-xs text-muted">
        {point.precision === 'exacta' ? 'Ubicación identificada.' : point.precision === 'aproximada' ? 'Ubicación aproximada.' : 'Ubicación debatida.'}
        {point.note && ` ${point.note}`}
      </p>
      <Link to={`/atlas?${atlasQuery}`} className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-white">
        <Icon name="map" size={16} /> Ver en el atlas
      </Link>
    </section>
  );
}

export function NotFoundRecord({ kind, back }: { kind: string; back: string }) {
  return (
    <div className="py-16">
      <EmptyState icon="search" title={`No encontramos ${kind}`}>
        Puede que el enlace sea antiguo o que el registro aún no exista. <Link className="text-accent underline" to={back}>Volver al listado</Link>
      </EmptyState>
    </div>
  );
}
