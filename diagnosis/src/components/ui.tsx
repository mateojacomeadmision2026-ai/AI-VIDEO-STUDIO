import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

export function PageHeader({ title, subtitle, actions, back }: { title: string; subtitle?: ReactNode; actions?: ReactNode; back?: { to: string; label: string } }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {back && (
          <Link to={back.to} className="mb-1 inline-block text-sm text-muted hover:text-ink">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-3xl text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Section({ title, children, aside, id }: { title: string; children: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <section className="mb-6" aria-labelledby={id}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 id={id} className="text-lg font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="card p-6 text-center text-muted">{children}</div>;
}

const TONE = {
  bien: { cls: 'border-ok/50', icon: CheckCircle2, color: 'text-ok' },
  mejorable: { cls: 'border-warn/50', icon: AlertTriangle, color: 'text-warn' },
  riesgo: { cls: 'border-risk/60', icon: XCircle, color: 'text-risk' },
  info: { cls: 'border-info/50', icon: Info, color: 'text-info' },
} as const;

export function Callout({ tone = 'info', title, children }: { tone?: keyof typeof TONE; title?: string; children: ReactNode }) {
  const t = TONE[tone];
  const I = t.icon;
  return (
    <div className={`card flex gap-3 border-l-4 p-3 ${t.cls}`}>
      <I className={`mt-0.5 shrink-0 ${t.color}`} size={18} aria-hidden="true" />
      <div className="min-w-0 text-sm">
        {title && <p className="font-semibold">{title}</p>}
        <div className="text-muted">{children}</div>
      </div>
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="card p-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="tabular text-2xl font-bold">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Progress({ value, max = 100, label }: { value: number; max?: number; label: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max} className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
      <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string; badge?: ReactNode }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold ${value === t.id ? 'bg-accent text-accent-ink' : 'text-muted hover:text-ink'}`}
        >
          {t.label}
          {t.badge}
        </button>
      ))}
    </div>
  );
}

export function ReviewBadge({ status }: { status: 'borrador' | 'revision-pendiente' | 'revisado' }) {
  const label = status === 'revisado' ? 'Revisado' : status === 'borrador' ? 'Borrador' : 'Revisión médica pendiente';
  return <span className={`chip ${status === 'revisado' ? 'text-ok' : 'text-warn'}`} title="Estado de la revisión editorial del contenido">{label}</span>;
}
