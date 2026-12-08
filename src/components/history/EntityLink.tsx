import { Link } from 'react-router';
import type { EntityRef, EntityType } from '@/domain/model/types';
import { ENTITY_LABELS, entityPath } from '@/domain/model/labels';
import { getEntity } from '@/data/repository';
import { Icon, type IconName } from '../ui/Icon';
import { cx } from '../ui/primitives';

export const ENTITY_ICONS: Record<EntityType, IconName> = {
  event: 'bolt',
  civilization: 'landmark',
  person: 'user',
  place: 'pin',
  route: 'route',
  source: 'book',
  period: 'clock',
};

export function EntityLink({ entity, className, compact }: { entity: EntityRef; className?: string; compact?: boolean }) {
  const e = getEntity(entity);
  if (!e) return null;
  return (
    <Link
      to={entityPath(entity.type, entity.id)}
      className={cx(
        'group inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 py-1 pl-2 pr-3 text-sm text-ink transition hover:border-line-strong hover:bg-surface',
        className,
      )}
    >
      <Icon name={ENTITY_ICONS[entity.type]} size={15} className="text-gold" />
      <span className="truncate">{e.title}</span>
      {!compact && <span className="sr-only">({ENTITY_LABELS[entity.type]})</span>}
    </Link>
  );
}

export function EntityLinkList({ title, items }: { title: string; items: EntityRef[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="mb-2.5 text-sm font-semibold uppercase tracking-[0.14em] text-muted">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <EntityLink key={`${it.type}:${it.id}`} entity={it} />
        ))}
      </div>
    </div>
  );
}
