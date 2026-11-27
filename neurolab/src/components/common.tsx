import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { del, put, type Favorite, type Note } from '../lib/db';
import { useStore } from '../hooks/useStore';
import { fichaById, REVIEW_LABEL } from '../lib/content';
import type { ReviewStatus } from '../data/types';
import { Icon } from './Icon';

// ——— Toast ———
const ToastCtx = createContext<(msg: string) => void>(() => {});
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2800);
    return () => clearTimeout(t);
  }, [msg]);
  return (
    <ToastCtx.Provider value={setMsg}>
      {children}
      <div aria-live="polite" role="status" className="visually-hidden">{msg}</div>
      {msg ? <div className="toast fade-in" aria-hidden="true">{msg}</div> : null}
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

export function PageHead({ title, sub, crumb, children }: { title: string; sub?: ReactNode; crumb?: { label: string; to: string }; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        {crumb ? (
          <div className="breadcrumb">
            <a href={crumb.to}>← {crumb.label}</a>
          </div>
        ) : null}
        <h1>{title}</h1>
        {sub ? <p>{sub}</p> : null}
      </div>
      {children ? <div className="row no-print">{children}</div> : null}
    </div>
  );
}

export function SchematicNote({ children }: { children?: ReactNode }) {
  return (
    <div className="notice" role="note">
      <span aria-hidden="true">⚠︎</span>
      <span>
        <strong>Esquema funcional simplificado.</strong> No es neuroimagen real ni reproduce proporciones exactas. {children}
      </span>
    </div>
  );
}

export function ReviewBadge({ status }: { status: ReviewStatus }) {
  return <span className={'chip ' + (status === 'revisado-experto' ? 'ok' : 'warn')}>{REVIEW_LABEL[status]}</span>;
}

export function FavButton({ id, title, to }: { id: string; title: string; to: string }) {
  const { items } = useStore<Favorite>('favorites');
  const toast = useToast();
  const on = items.some((f) => f.id === id);
  return (
    <button
      className="btn small"
      aria-pressed={on}
      onClick={async () => {
        if (on) {
          await del('favorites', id);
          toast('Eliminado de favoritos');
        } else {
          await put('favorites', { id, title, to, addedAt: Date.now() });
          toast('Añadido a favoritos');
        }
      }}
    >
      <Icon name="star" size={18} /> {on ? 'En favoritos' : 'Favorito'}
    </button>
  );
}

export function NoteBox({ target, targetTitle }: { target: string; targetTitle: string }) {
  const { items } = useStore<Note>('notes');
  const existing = items.find((n) => n.target === target);
  const [text, setText] = useState('');
  const [dirty, setDirty] = useState(false);
  const toast = useToast();
  useEffect(() => {
    if (!dirty) setText(existing?.text ?? '');
  }, [existing?.text, dirty]);
  const save = async () => {
    const now = Date.now();
    if (!text.trim()) {
      if (existing) await del('notes', existing.id);
      toast('Nota eliminada');
    } else {
      await put('notes', { id: existing?.id ?? `n-${target}`, target, targetTitle, text, createdAt: existing?.createdAt ?? now, updatedAt: now });
      toast('Nota guardada');
    }
    setDirty(false);
  };
  return (
    <div className="card no-print-empty">
      <h3>Mis notas</h3>
      <label className="visually-hidden" htmlFor={`note-${target}`}>Nota personal sobre {targetTitle}</label>
      <textarea id={`note-${target}`} value={text} placeholder="Escribe aquí tus notas (se guardan solo en este dispositivo)" onChange={(e) => { setText(e.target.value); setDirty(true); }} />
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn small primary" onClick={save} disabled={!dirty}>Guardar nota</button>
        {existing ? <span className="tiny">Última edición: {new Date(existing.updatedAt).toLocaleString('es')}</span> : null}
      </div>
    </div>
  );
}

export function FichaLink({ id }: { id: string }) {
  const f = fichaById.get(id);
  if (!f) return <span className="chip bad" title="Ficha pendiente">{id} (pendiente)</span>;
  return <a className="chip accent" href={`#/ficha/${id}`}>{f.nameEs}</a>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="card muted" style={{ textAlign: 'center', padding: 28 }}>{children}</div>;
}
