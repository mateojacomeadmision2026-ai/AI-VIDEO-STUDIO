import { useEffect, useRef, useState } from 'react';
import { useUser } from '../store';
import { Icon } from './Icon';
import { getFicha } from '../content';

export function FavButton({ id, label }: { id: string; label: string }) {
  const { favorites, toggleFavorite, toast } = useUser();
  const on = !!favorites[id];
  return (
    <button className="icon-btn" aria-pressed={on} aria-label={on ? `Quitar «${label}» de favoritos` : `Añadir «${label}» a favoritos`}
      onClick={async () => { await toggleFavorite(id); toast(on ? 'Eliminado de favoritos' : 'Añadido a favoritos'); }}>
      <svg viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden="true">
        <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
      </svg>
    </button>
  );
}

/** Editor de notas con guardado automático (IndexedDB). */
export function NoteEditor({ id, title }: { id: string; title: string }) {
  const { notes, setNote, ready } = useUser();
  const [text, setText] = useState(notes[id] ?? '');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const timer = useRef<number>(0);
  const loaded = useRef(false);
  useEffect(() => {
    if (ready && !loaded.current) { setText(notes[id] ?? ''); loaded.current = true; }
  }, [ready, notes, id]);
  useEffect(() => { loaded.current = false; }, [id]);
  const onChange = (v: string) => {
    setText(v);
    setStatus('saving');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => { await setNote(id, v); setStatus('saved'); }, 500);
  };
  return (
    <div className="card">
      <div className="row"><h3 style={{ margin: 0 }}><Icon name="note" /> Mis notas</h3><span className="spacer" />
        <span className="small muted" aria-live="polite">{status === 'saving' ? 'Guardando…' : status === 'saved' ? 'Guardado en este dispositivo' : ''}</span></div>
      <label className="sr-only" htmlFor={`note-${id}`}>Notas sobre {title}</label>
      <textarea id={`note-${id}`} value={text} onChange={(e) => onChange(e.target.value)} placeholder="Escribe aquí tus notas. Se guardan localmente y se incluyen en la copia de seguridad." style={{ marginTop: 10 }} />
    </div>
  );
}

export function FichaLink({ id }: { id: string }) {
  const f = getFicha(id);
  if (!f) return <span className="muted">{id}</span>;
  return <a href={`#/ficha/${id}`}>{f.nombre}</a>;
}

export function Disclaimer({ children }: { children?: React.ReactNode }) {
  return (
    <div className="notice" role="note">
      <strong>Uso educativo. </strong>
      {children ?? 'Contenido en borrador pendiente de revisión experta. No es una herramienta de diagnóstico ni sustituye la valoración profesional.'}
    </div>
  );
}

export function Progress({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div>
      <div className="row small"><span>{label}</span><span className="spacer" /><span>{pct} %</span></div>
      <div className="progress" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
