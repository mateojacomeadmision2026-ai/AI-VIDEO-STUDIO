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

/** Confirmación dentro de la página (el visor de artefactos bloquea window.confirm). */
function ConfirmAction({ trigger, question, confirmLabel, onConfirm }: {
  trigger: (open: () => void) => React.ReactNode;
  question: string;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (!open) return <>{trigger(() => setOpen(true))}</>;
  return (
    <div role="alertdialog" aria-label={question} className="flex flex-wrap items-center gap-2 rounded-2xl border border-danger/40 bg-danger/10 px-3 py-2">
      <span className="text-sm text-ink">{question}</span>
      <Button size="sm" variant="primary" onClick={() => { setOpen(false); onConfirm(); }}>{confirmLabel}</Button>
      <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
    </div>
  );
}

const IN_VIEWER = import.meta.env.VITE_ARTIFACT;

export default function LibraryPage() {
  const lib = useLibrary();
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasted, setPasted] = useState('');

  const copyBackup = async () => {
    try {
      await navigator.clipboard.writeText(lib.exportData());
      toast('Respaldo copiado: pégalo en Notas o en un archivo para guardarlo', 'success');
    } catch {
      toast('No se pudo copiar al portapapeles', 'error');
    }
  };
  const applyImport = (text: string) => {
    const r = lib.importData(text);
    toast(r.ok ? 'Respaldo importado' : `No se pudo importar: ${r.error}`, r.ok ? 'success' : 'error');
    setPending(null);
    setPasted('');
    setPasteOpen(false);
  };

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

  const doImport = async (file: File) => setPending(await file.text());

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="Sin registro · guardado en este dispositivo" title="Mi biblioteca" subtitle="Favoritos, colecciones, historial y progreso. Puedes exportarlo todo a un archivo JSON e importarlo en otro navegador." >
        <div className="mt-4 flex flex-wrap gap-2">
          {!IN_VIEWER && <Button icon="download" onClick={doExport} data-testid="export">Exportar JSON</Button>}
          <Button icon="check" onClick={() => void copyBackup()}>Copiar respaldo</Button>
          <Button icon="upload" onClick={() => fileRef.current?.click()}>Importar archivo JSON</Button>
          <Button icon="plus" variant="ghost" onClick={() => setPasteOpen((o) => !o)} aria-expanded={pasteOpen}>Pegar respaldo</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" data-testid="import-input"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void doImport(f); e.target.value = ''; }} />
        </div>
        {pasteOpen && (
          <div className="mt-3 space-y-2">
            <textarea value={pasted} onChange={(e) => setPasted(e.target.value)} rows={5} aria-label="Pega aquí el texto del respaldo" placeholder="Pega aquí el texto copiado con «Copiar respaldo»" className={`${inputClass} h-auto w-full py-2 font-mono text-xs`} />
            <Button size="sm" variant="primary" disabled={!pasted.trim()} onClick={() => setPending(pasted)}>Revisar e importar</Button>
          </div>
        )}
        {pending !== null && (
          <div role="alertdialog" aria-label="Confirmar importación" className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-danger/40 bg-danger/10 px-3 py-2">
            <span className="text-sm text-ink">Importar reemplazará tus favoritos, colecciones, historial y progreso actuales.</span>
            <Button size="sm" variant="primary" onClick={() => applyImport(pending)}>Importar</Button>
            <Button size="sm" variant="ghost" onClick={() => setPending(null)}>Cancelar</Button>
          </div>
        )}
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
                  <ConfirmAction question={`¿Eliminar «${c.name}»?`} confirmLabel="Eliminar" onConfirm={() => lib.deleteCollection(c.id)}
                    trigger={(open) => <IconButton icon="trash" label={`Eliminar colección ${c.name}`} size={36} onClick={open} />} />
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
        <div className="mt-3">
          <ConfirmAction question="¿Borrar todos los datos? No se puede deshacer." confirmLabel="Borrar todo" onConfirm={() => { lib.resetAll(); toast('Biblioteca vaciada'); }}
            trigger={(open) => <Button variant="ghost" icon="trash" onClick={open}>Borrar biblioteca</Button>} />
        </div>
      </section>
    </div>
  );
}
