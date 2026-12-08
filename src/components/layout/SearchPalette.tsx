import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { search } from '@/data/repository';
import { ENTITY_LABELS, entityPath } from '@/domain/model/labels';
import { parseYearInput, formatYear } from '@/domain/time/dates';
import { useTime } from '@/store/time';
import { Icon } from '../ui/Icon';
import { ENTITY_ICONS } from '../history/EntityLink';
import { cx } from '../ui/primitives';

/** Buscador universal: entidades y saltos a años ("1492", "117 d. C."). */
export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const setYear = useTime((s) => s.setYear);
  const inputRef = useRef<HTMLInputElement>(null);

  const year = parseYearInput(q);
  const results = useMemo(() => search(q, 12), [q]);
  const items = useMemo(() => {
    const list: { key: string; label: string; sub: string; icon: Parameters<typeof Icon>[0]['name']; go: () => void }[] = [];
    if (year !== null) {
      list.push({
        key: 'year', label: `Ir al año ${formatYear(year, { explicitEra: true })} en el atlas`, sub: 'Máquina del tiempo', icon: 'clock',
        go: () => { setYear(year); navigate('/atlas'); },
      });
    }
    for (const r of results) {
      list.push({ key: `${r.type}:${r.id}`, label: r.title, sub: `${ENTITY_LABELS[r.type]} · ${r.subtitle}`, icon: ENTITY_ICONS[r.type], go: () => navigate(entityPath(r.type, r.id)) });
    }
    return list;
  }, [results, year, navigate, setYear]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);
  useEffect(() => setActive(0), [q]);

  if (!open) return null;
  const choose = (i: number) => {
    items[i]?.go();
    onClose();
  };
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/40 px-3 pt-[10vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar en TimeAtlas"
        className="glass w-full max-w-xl overflow-hidden rounded-3xl shadow-float"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Icon name="search" className="text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              if (e.key === 'Enter') { e.preventDefault(); choose(active); }
            }}
            placeholder="Civilizaciones, personajes, lugares o un año (p. ej. 1492)"
            aria-label="Texto de búsqueda"
            role="combobox"
            aria-expanded={items.length > 0}
            aria-controls="search-results"
            className="h-14 flex-1 bg-transparent text-[16px] text-ink placeholder:text-faint focus:outline-none"
          />
          <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-[11px] text-faint sm:block">Esc</kbd>
        </div>
        <ul id="search-results" role="listbox" className="max-h-[55vh] overflow-auto p-2">
          {q.trim().length >= 2 && items.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-muted">Sin resultados para «{q}». Prueba con otro nombre o un año.</li>
          )}
          {q.trim().length < 2 && year === null && (
            <li className="px-3 py-6 text-center text-sm text-muted">Escribe al menos dos letras o un año.</li>
          )}
          {items.map((it, i) => (
            <li key={it.key} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(i)}
                className={cx('flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left', i === active && 'bg-surface-2')}
              >
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-soft text-gold"><Icon name={it.icon} size={16} /></span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{it.label}</span>
                  <span className="block truncate text-[13px] text-muted">{it.sub}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
