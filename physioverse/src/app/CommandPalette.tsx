import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@/design-system/Icon';
import type { SearchItem } from '@/services/search';
import { useUser } from '@/stores/userStore';
import { MODULES } from './navigation';

/** Búsqueda universal con navegación por teclado (↑ ↓ Intro, Esc). */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const history = useUser((s) => s.data.history);
  const [engine, setEngine] = useState<((q: string, n: number) => SearchItem[]) | null>(null);
  // Precarga el índice en segundo plano para que la primera búsqueda sea inmediata.
  useEffect(() => {
    if (engine) return;
    const load = () => void import('@/services/search').then((m) => setEngine(() => m.search));
    if (open) { load(); return; }
    const id = setTimeout(load, 1200);
    return () => clearTimeout(id);
  }, [open, engine]);
  const results = useMemo(() => (engine ? engine(q, 40) : []), [q, engine]);
  const quick = useMemo(
    () => [
      ...history.slice(0, 5).map((h) => ({ title: h.title, subtitle: 'Reciente', path: h.path, icon: 'history' })),
      ...MODULES.map((m) => ({ title: m.title, subtitle: 'Módulo', path: m.path, icon: m.icon })),
    ],
    [history],
  );
  const list = q.trim() ? results.map((r) => ({ title: r.title, subtitle: r.subtitle, path: r.path, icon: r.icon })) : quick;

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => input.current?.focus(), 10);
    }
  }, [open]);
  useEffect(() => setActive(0), [q]);

  if (!open) return null;
  const go = (path: string) => { onClose(); navigate(path); };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-3 pt-[10vh] sm:p-6 sm:pt-[12vh]" role="dialog" aria-modal="true" aria-label="Búsqueda universal">
      <button className="absolute inset-0 bg-black/45 backdrop-blur-sm" aria-label="Cerrar búsqueda" onClick={onClose} />
      <div className="glass relative w-full max-w-2xl animate-in overflow-hidden rounded-3xl" style={{ background: 'var(--pv-elevated)' }}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Icon name="search" className="text-fg-3" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(list.length - 1, a + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              if (e.key === 'Enter' && list[active]) go(list[active]!.path);
            }}
            placeholder="Buscar estructuras, lesiones, ejercicios, especialidades, casos, referencias…"
            className="h-14 w-full bg-transparent text-[15px] outline-none placeholder:text-fg-3"
            aria-label="Texto de búsqueda"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-activedescendant={list[active] ? `cmd-${active}` : undefined}
          />
          <kbd className="rounded-md border border-line px-1.5 text-[11px] text-fg-3">Esc</kbd>
        </div>
        <ul id="cmd-list" role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
          {q.trim() && !list.length && <li className="p-6 text-center text-sm text-fg-3">Sin resultados para «{q}».</li>}
          {list.map((r, i) => (
            <li key={`${r.path}-${i}`} id={`cmd-${i}`} role="option" aria-selected={i === active}>
              <button onMouseEnter={() => setActive(i)} onClick={() => go(r.path)} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left ${i === active ? 'bg-accent-soft' : ''}`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-fg-2"><Icon name={r.icon} size={18} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{r.title}</span>
                  <span className="block truncate text-xs text-fg-3">{r.subtitle}</span>
                </span>
                {i === active && <Icon name="chevronRight" size={16} className="text-fg-3" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
