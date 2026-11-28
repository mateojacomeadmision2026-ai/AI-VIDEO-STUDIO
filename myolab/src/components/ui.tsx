import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import type { ReviewStatus } from '../data/types';

export function Notice({ children, kind = 'warn' }: { children: ReactNode; kind?: 'warn' | 'info' }) {
  return <div className={`notice ${kind === 'info' ? 'info' : ''}`} role="note"><Icon name="info" size={18} /><div>{children}</div></div>;
}

export function ReviewBadge({ status }: { status: ReviewStatus }) {
  const map: Record<ReviewStatus, [string, string]> = {
    borrador: ['warn', 'Borrador · sin revisión experta'],
    'revisado-interno': ['info', 'Revisión interna'],
    'revisado-experto': ['ok', 'Revisado por experto'],
  };
  const [cls, txt] = map[status];
  return <span className={`badge ${cls}`}>{txt}</span>;
}

export function LayerBadge({ layer }: { layer: string }) {
  const names: Record<string, string> = { superficial: 'Superficial', intermedio: 'Intermedio', profundo: 'Profundo' };
  return <span className={`badge l-${layer}`}>{names[layer] ?? layer}</span>;
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

export function PageTitle({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  useEffect(() => { document.title = `${title} · MyoLab`; }, [title]);
  return (
    <header className="fade-in">
      <h1 className="large">{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </header>
  );
}

let toastSet: ((s: string | null) => void) | null = null;
export function toast(msg: string) { toastSet?.(msg); }
export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { toastSet = setMsg; return () => { toastSet = null; }; }, []);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 2600); return () => clearTimeout(t); }, [msg]);
  return msg ? <div className="toast" role="status" aria-live="polite">{msg}</div> : <div className="sr-only" role="status" aria-live="polite" />;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="card muted" style={{ textAlign: 'center', padding: 28 }}>{children}</div>;
}
