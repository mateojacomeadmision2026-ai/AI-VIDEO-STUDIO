import { Link } from 'react-router';
import type { Civilization, HistoricalEvent, HistoricalPerson, HistoricalPlace } from '@/domain/model/types';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '@/domain/model/labels';
import { formatRange } from '@/domain/time/dates';
import { personRange } from '@/data/repository';
import { CertaintyBadge } from './CertaintyBadge';
import { Icon } from '../ui/Icon';

export function CivilizationCard({ c }: { c: Civilization }) {
  return (
    <Link to={`/civilizaciones/${c.id}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-float">
      <div className="h-1.5" style={{ background: c.color }} aria-hidden />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 text-xs font-semibold text-gold">{formatRange(c.period)}</div>
        <h3 className="font-display text-lg font-semibold text-ink group-hover:text-accent">{c.title}</h3>
        <p className="mt-1.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{c.summary}</p>
        <div className="mt-3"><CertaintyBadge certainty={c.certainty} /></div>
      </div>
    </Link>
  );
}

export function EventRow({ e }: { e: HistoricalEvent }) {
  return (
    <Link to={`/acontecimientos/${e.id}`} className="group flex gap-4 rounded-2xl border border-line bg-surface-solid p-4 transition hover:border-line-strong">
      <div className="flex w-28 shrink-0 flex-col text-xs font-semibold text-gold sm:w-36">{formatRange(e.date)}</div>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-ink group-hover:text-accent">{e.title}</h3>
        <p className="mt-0.5 line-clamp-2 text-sm text-muted">{e.summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {e.categories.slice(0, 3).map((c) => (
            <span key={c} className="inline-flex items-center gap-1.5 text-xs text-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: CATEGORY_COLORS[c] }} aria-hidden />{CATEGORY_LABELS[c]}
            </span>
          ))}
          <CertaintyBadge certainty={e.certainty} />
        </div>
      </div>
    </Link>
  );
}

export function PersonCard({ p }: { p: HistoricalPerson }) {
  return (
    <Link to={`/personajes/${p.id}`} className="card group flex items-start gap-4 p-4 transition hover:shadow-float">
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-soft font-display text-lg font-semibold text-gold" aria-hidden>
        {p.title.replace(/^K’/, 'K').charAt(0)}
      </div>
      <div className="min-w-0">
        <h3 className="font-semibold text-ink group-hover:text-accent">{p.title}</h3>
        <div className="text-xs font-medium text-gold">{formatRange(personRange(p))}</div>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{p.summary}</p>
      </div>
    </Link>
  );
}

export function PlaceCard({ p }: { p: HistoricalPlace }) {
  return (
    <Link to={`/lugares/${p.id}`} className="card group flex items-start gap-3 p-4 transition hover:shadow-float">
      <Icon name="pin" className="mt-0.5 shrink-0 text-gold" />
      <div className="min-w-0">
        <h3 className="font-semibold text-ink group-hover:text-accent">{p.title}</h3>
        <div className="text-xs text-muted">{p.modernName} · {p.modernCountry}</div>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{p.description}</p>
      </div>
    </Link>
  );
}
