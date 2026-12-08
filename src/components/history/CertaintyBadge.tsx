import type { Certainty } from '@/domain/model/types';
import { CERTAINTY_DESCRIPTIONS, CERTAINTY_LABELS } from '@/domain/model/labels';
import { cx } from '../ui/primitives';

const STYLES: Record<Certainty, string> = {
  confirmado: 'bg-success/12 text-success',
  aproximado: 'bg-gold-soft text-gold',
  debatido: 'bg-accent-soft text-accent',
  desconocido: 'bg-surface-2 text-muted',
};

const MARKS: Record<Certainty, string> = { confirmado: '●', aproximado: '◐', debatido: '◇', desconocido: '○' };

export function CertaintyBadge({ certainty, className }: { certainty: Certainty; className?: string }) {
  return (
    <span
      className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold', STYLES[certainty], className)}
      title={CERTAINTY_DESCRIPTIONS[certainty]}
    >
      <span aria-hidden>{MARKS[certainty]}</span>
      {CERTAINTY_LABELS[certainty]}
      <span className="sr-only">: {CERTAINTY_DESCRIPTIONS[certainty]}</span>
    </span>
  );
}
