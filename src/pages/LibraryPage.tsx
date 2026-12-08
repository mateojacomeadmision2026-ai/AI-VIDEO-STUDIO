import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '@/store/library';
import { toast } from '@/store/toast';
import { getEntity } from '@/data/repository';
import { ENTITY_LABELS, entityPath } from '@/domain/model/labels';
import { formatYear } from '@/domain/time/dates';
import type { EntityRef } from '@/domain/model/types';
import { EntityLink, ENTITY_ICONS } from '@/components/history/EntityLink';
import { Button, EmptyState, IconButton, PageHeader, SectionHeader, inputClass } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

function RefRow({ r, extra }: { r: EntityRef; extra?: React.ReactNode }) {
  const e = getEntity(r);
  if (!e) return null;
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 px-4 py-3">
      <Icon name={ENTITY_ICONS[r.type]} size={18} className="shrink-0 text-gold" />
      <Link to={entityPath(r.type, r.id)} className="min-w-0 flex-1">
        <span className="block truncate font-medium text-ink">{e.title}</span>
        <span className="text-xs text-muted">{ENTITY_LABELS[r.type]}</span>
      </Link>
      {extra}
    </li>
  );
}

export default function LibraryPage() {
  const lib = useLibrary();
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const doExport = () => {
    const blob = new Blob([lib.exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timeatlas-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Respaldo descargado');
  };

  const doImport = async (file: File) => {
    const text = await file.text();
    if (!window.confirm('Importar este respaldo reemplazará tus favoritos, colecciones, historial y progreso actuales. ¿Continuar?')) return;
    const r = lib.importData(text);
    toast(r.ok ? 'Respaldo importado' : `No se pudo importar: ${r.error}`, r.ok ? 'success' : 'error');
  };

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="Sin registro · guardado en este dispositivo" title="Mi biblioteca" subtitle="Favoritos, colecciones, historial y progreso. Puedes exportarlo todo a un archivo JSON e importarlo en otro navegador." >
        <div className="mt-4 flex flex-wrap gap-2">
          <Button icon="download" onClick={doExport} data-testid="export">Exportar JSON</Button>
          <Button icon="upload" onClick={() => fileRef.current?.click()}>Importar JSON</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" data-testid="import-input"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void doImport(f); e.target.value = ''; }} />
        </div>
      </PageHeader>

      {lib.lastExploration && (
        <Link to={lib.lastExploration.path} className="card flex items-center gap-4 p-5 hover:border-line-strong">
          <Icon name="history" className="text-gold" />
          <div className="flex-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-faint">Continuar exploración</div>
            <div className="font-medium text-ink">{lib.lastExploration.path} · año {formatYear(lib.lastExploration.year, { explicitEra: true })}</div>
          </div>
          <Icon name="chevronRight" />
        </Link>
      )}

      <section aria-labelledby="favs">
        <SectionHeader id="favs" eyebrow="Guardados" title={`Favoritos (${lib.favorites.length})`} />
        {lib.favorites.length === 0 ? (
          <EmptyState icon="star" title="Aún no tienes favoritos">Usa el botón de estrella en cualquier ficha para guardarla aquí.</EmptyState>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2" data-testid="favorites-list">
            {lib.favorites.map((f) => (
              <RefRow key={`${f.type}:${f.id}`} r={f} extra={<IconButton icon="x" label="Quitar de favoritos" size={34} onClick={() => lib.toggleFavorite(f)} />} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="cols">
        <SectionHeader id="cols" eyebrow="Organiza" title="Colecciones" />
        <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!newName.trim()) return; lib.createCollection(newName); setNewName(''); toast('Colección creada'); }}>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nombre de la nueva colección" aria-label="Nombre de la nueva colección" className={`${inputClass} flex-1`} />
          <Button type="submit" variant="primary" icon="plus" disabled={!newName.trim()}>Crear</Button>
        </form>
        {lib.collections.length === 0 ? (
          <p className="text-sm text-muted">Crea una colección y añade fichas desde el menú «Colección» de cada ficha.</p>
        ) : (
          <div className="space-y-4">
            {lib.collections.map((c) => (
              <div key={c.id} className="card p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Icon name="folder" className="text-gold" />
                  {editing === c.id ? (
                    <form className="flex flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); lib.renameCollection(c.id, editName); setEditing(null); }}>
                      <input autoFocus value={editName} onChange={(e) => setEditName(e.target.value)} aria-label="Nuevo nombre" className={`${inputClass} flex-1`} />
                      <Button type="submit" size="sm" variant="primary">Guardar</Button>
                    </form>
                  ) : (
                    <h3 className="flex-1 font-display text-lg font-semibold text-ink">{c.name} <span className="text-sm font-normal text-muted">({c.items.length})</span></h3>
                  )}
                  {editing !== c.id && <Button size="sm" variant="ghost" onClick={() => { setEditing(c.id); setEditName(c.name); }}>Renombrar</Button>}
                  <IconButton icon="trash" label={`Eliminar colección ${c.name}`} size={36} onClick={() => { if (window.confirm(`¿Eliminar la colección «${c.name}»?`)) lib.deleteCollection(c.id); }} />
                </div>
                {c.items.length === 0 ? <p className="text-sm text-muted">Colección vacía.</p> : (
                  <div className="flex flex-wrap gap-2">{c.items.map((it) => <EntityLink key={`${it.type}:${it.id}`} entity={it} />)}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="hist">
        <SectionHeader id="hist" eyebrow="Recientes" title="Historial" action={lib.history.length > 0 ? <Button size="sm" variant="ghost" icon="trash" onClick={() => lib.clearHistory()}>Borrar historial</Button> : undefined} />
        {lib.history.length === 0 ? <p className="text-sm text-muted">Las fichas que abras aparecerán aquí.</p> : (
          <ul className="grid gap-2 sm:grid-cols-2">{lib.history.slice(0, 30).map((h) => <RefRow key={`${h.type}:${h.id}`} r={h} extra={<span className="text-xs text-faint">{new Date(h.at).toLocaleDateString('es')}</span>} />)}</ul>
        )}
      </section>

      <section className="card p-6">
        <h2 className="font-display text-lg font-semibold text-ink">Borrar todos los datos locales</h2>
        <p className="mt-1 text-sm text-muted">Elimina favoritos, colecciones, historial y progreso de aprendizaje de este dispositivo. Exporta antes un respaldo si quieres conservarlos.</p>
        <Button className="mt-3" variant="ghost" icon="trash" onClick={() => { if (window.confirm('¿Borrar todos los datos de tu biblioteca? Esta acción no se puede deshacer.')) { lib.resetAll(); toast('Biblioteca vaciada'); } }}>Borrar biblioteca</Button>
      </section>
    </div>
  );
}
