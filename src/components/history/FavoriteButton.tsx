import type { EntityRef } from '@/domain/model/types';
import { useLibrary } from '@/store/library';
import { toast } from '@/store/toast';
import { Icon } from '../ui/Icon';
import { cx } from '../ui/primitives';
import { useState } from 'react';

export function FavoriteButton({ entity, className }: { entity: EntityRef; className?: string }) {
  const isFav = useLibrary((s) => s.favorites.some((f) => f.type === entity.type && f.id === entity.id));
  const toggle = useLibrary((s) => s.toggleFavorite);
  return (
    <button
      type="button"
      aria-pressed={isFav}
      onClick={() => {
        const added = toggle(entity);
        toast(added ? 'Guardado en tu biblioteca' : 'Eliminado de tu biblioteca', added ? 'success' : 'info');
      }}
      className={cx(
        'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition active:scale-95',
        isFav ? 'border-transparent bg-gold text-[#121826]' : 'border-line bg-surface-2 text-ink hover:border-line-strong',
        className,
      )}
    >
      <Icon name="star" size={16} fill={isFav ? 'currentColor' : 'none'} />
      {isFav ? 'Guardado' : 'Guardar'}
    </button>
  );
}

export function CollectionMenu({ entity }: { entity: EntityRef }) {
  const collections = useLibrary((s) => s.collections);
  const toggle = useLibrary((s) => s.toggleInCollection);
  const create = useLibrary((s) => s.createCollection);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface-2 px-4 text-sm font-medium text-ink transition hover:border-line-strong active:scale-95"
      >
        <Icon name="folder" size={16} /> Colección
      </button>
      {open && (
        <div className="glass absolute right-0 z-30 mt-2 w-72 rounded-2xl p-3 shadow-float" role="dialog" aria-label="Añadir a colección">
          {collections.length === 0 && <p className="mb-2 text-sm text-muted">Aún no tienes colecciones.</p>}
          <ul className="max-h-56 space-y-1 overflow-auto">
            {collections.map((c) => {
              const inside = c.items.some((i) => i.type === entity.type && i.id === entity.id);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      toggle(c.id, entity);
                      toast(inside ? `Quitado de «${c.name}»` : `Añadido a «${c.name}»`, 'success');
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-surface-2"
                  >
                    <span className="truncate">{c.name}</span>
                    {inside && <Icon name="check" size={16} className="text-success" />}
                  </button>
                </li>
              );
            })}
          </ul>
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              const id = create(name);
              toggle(id, entity);
              toast(`Colección «${name.trim()}» creada`, 'success');
              setName('');
            }}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nueva colección"
              aria-label="Nombre de la nueva colección"
              className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface-2 px-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
            <button type="submit" className="h-9 rounded-lg bg-accent px-3 text-sm font-medium text-white">Crear</button>
          </form>
        </div>
      )}
    </div>
  );
}
