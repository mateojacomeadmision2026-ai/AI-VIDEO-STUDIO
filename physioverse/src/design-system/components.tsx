import { forwardRef, useId, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { CERTAINTY_LABEL, type Certainty } from '@/types/content';
import { REF_BY_ID, citeShort, refLink } from '@/data/references';
import { useUser, type ItemRef } from '@/stores/userStore';

/* ───────────────────────────── Botones ───────────────────────────── */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
const VARIANT: Record<Variant, string> = {
  primary: 'bg-accent text-accent-fg hover:brightness-110 shadow-sm',
  secondary: 'bg-surface-2 text-fg border border-line hover:border-line-strong',
  ghost: 'text-fg-2 hover:text-fg hover:bg-surface-2',
  danger: 'bg-danger/12 text-danger border border-danger/30 hover:bg-danger/20',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: string;
  size?: 'sm' | 'md';
  active?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'secondary', icon, size = 'md', active, className = '', children, ...rest }, ref) {
  const sz = size === 'sm' ? 'min-h-9 px-3 text-[13px] gap-1.5' : 'min-h-11 px-4 text-sm gap-2';
  return (
    <button
      ref={ref}
      className={`inline-flex items-center justify-center rounded-full font-medium transition active:scale-[0.98] ${sz} ${active ? 'bg-accent-soft text-accent border border-accent/40' : VARIANT[variant]} ${className}`}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children}
    </button>
  );
});

export function IconButton({ icon, label, active, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string; active?: boolean }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`grid size-11 shrink-0 place-items-center rounded-full transition ${active ? 'bg-accent-soft text-accent' : 'text-fg-2 hover:bg-surface-2 hover:text-fg'} ${className}`}
      {...rest}
    >
      <Icon name={icon} size={20} />
    </button>
  );
}

/* ───────────────────────────── Estructura ───────────────────────────── */

export function PageHeader({ eyebrow, title, subtitle, actions, icon }: { eyebrow?: string; title: string; subtitle?: ReactNode; actions?: ReactNode; icon?: string }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="eyebrow mb-2 flex items-center gap-2">
            {icon && <Icon name={icon} size={14} />}
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-fg-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ children, className = '', as: As = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' }) {
  return <As className={`card p-5 ${className}`}>{children}</As>;
}

export function Section({ title, children, actions, id }: { title: string; children: ReactNode; actions?: ReactNode; id?: string }) {
  return (
    <section className="mb-8" id={id} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={id ? `${id}-h` : undefined} className="text-lg font-semibold tracking-tight">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }: { children: ReactNode; tone?: 'neutral' | 'accent' | 'ok' | 'warn' | 'danger' | 'info'; className?: string }) {
  const t = {
    neutral: 'bg-surface-2 text-fg-2 border-line',
    accent: 'bg-accent-soft text-accent border-accent/30',
    ok: 'bg-ok/12 text-ok border-ok/30',
    warn: 'bg-warn/12 text-warn border-warn/30',
    danger: 'bg-danger/12 text-danger border-danger/30',
    info: 'bg-info/12 text-info border-info/30',
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${t} ${className}`}>{children}</span>;
}

const CERT_TONE: Record<Certainty, 'ok' | 'info' | 'warn' | 'neutral' | 'accent'> = {
  consolidada: 'ok', moderada: 'info', limitada: 'warn', hipotesis: 'neutral', 'modelo-educativo': 'accent',
};
export function CertaintyBadge({ c }: { c: Certainty }) {
  return <Badge tone={CERT_TONE[c]}>{CERTAINTY_LABEL[c]}</Badge>;
}

/** Etiqueta transparente para distinguir simulaciones, modelos y datos reales. */
export function ModelTag({ kind }: { kind: 'simulacion-didactica' | 'modelo-mecanico' | 'dato-referencia' | 'activacion-ilustrativa' | 'medida-usuario' }) {
  const map = {
    'simulacion-didactica': ['Simulación didáctica', 'warn'],
    'modelo-mecanico': ['Modelo mecánico (con supuestos)', 'info'],
    'dato-referencia': ['Valor de referencia publicado', 'ok'],
    'activacion-ilustrativa': ['Activación ilustrativa (no EMG)', 'warn'],
    'medida-usuario': ['Medición del usuario (educativa)', 'accent'],
  } as const;
  const [label, tone] = map[kind];
  return <Badge tone={tone}><Icon name="info" size={12} />{label}</Badge>;
}

export function Callout({ tone = 'info', title, children, icon }: { tone?: 'info' | 'warn' | 'danger' | 'ok'; title?: string; children: ReactNode; icon?: string }) {
  const t = { info: 'border-info/30 bg-info/8', warn: 'border-warn/35 bg-warn/8', danger: 'border-danger/35 bg-danger/8', ok: 'border-ok/30 bg-ok/8' }[tone];
  const ic = icon ?? (tone === 'danger' || tone === 'warn' ? 'warning' : tone === 'ok' ? 'check' : 'info');
  const col = { info: 'text-info', warn: 'text-warn', danger: 'text-danger', ok: 'text-ok' }[tone];
  return (
    <div className={`flex gap-3 rounded-2xl border p-4 text-sm leading-relaxed ${t}`} role={tone === 'danger' ? 'alert' : 'note'}>
      <Icon name={ic} size={18} className={`mt-0.5 shrink-0 ${col}`} />
      <div className="min-w-0 text-fg-2">
        {title && <p className="mb-1 font-semibold text-fg">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export function ClinicalDisclaimer({ compact }: { compact?: boolean }) {
  return (
    <Callout tone="warn" title={compact ? undefined : 'Contenido educativo'}>
      PHYSIOVERSE Ω es una herramienta de aprendizaje. No diagnostica, no prescribe tratamientos y no sustituye la valoración de un profesional sanitario.
      Ante dolor intenso, síntomas neurológicos, fiebre, traumatismo importante o empeoramiento, busca atención profesional{compact ? '.' : '; en una emergencia, contacta con los servicios de urgencia locales.'}
    </Callout>
  );
}

/* ───────────────────────────── Controles ───────────────────────────── */

export function Tabs<T extends string>({ tabs, value, onChange, label, className = '' }: { tabs: { id: T; label: string; icon?: string }[]; value: T; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <div role="tablist" aria-label={label} className={`no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-line bg-surface-2 p-1 ${className}`}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition ${value === t.id ? 'bg-elevated text-fg shadow-sm' : 'text-fg-2 hover:text-fg'}`}
        >
          {t.icon && <Icon name={t.icon} size={15} />}
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, unit = '', format, hint }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; unit?: string; format?: (v: number) => string; hint?: string }) {
  const id = useId();
  return (
    <div className="py-1.5">
      <div className="mb-0.5 flex items-baseline justify-between gap-3 text-[13px]">
        <label htmlFor={id} className="text-fg-2">{label}</label>
        <span className="tabular font-semibold">{format ? format(value) : `${Math.round(value * 100) / 100}${unit}`}</span>
      </div>
      <input id={id} type="range" className="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-valuetext={format ? format(value) : `${value}${unit}`} />
      {hint && <p className="text-[11.5px] text-fg-3">{hint}</p>}
    </div>
  );
}

export function Toggle({ label, checked, onChange, description }: { label: string; checked: boolean; onChange: (v: boolean) => void; description?: string }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-1">
      <span>
        <span className="block text-sm">{label}</span>
        {description && <span className="block text-xs text-fg-3">{description}</span>}
      </span>
      <span className="relative inline-flex">
        <input id={id} type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-7 w-12 rounded-full bg-line-strong transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-accent" />
        <span className="absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export function Segmented<T extends string>({ options, value, onChange, label }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-2xl border border-line bg-surface-2 p-1">
      {options.map((o) => (
        <button key={o.id} role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={`min-h-9 rounded-xl px-3 text-[13px] font-medium transition ${value === o.id ? 'bg-elevated text-fg shadow-sm' : 'text-fg-2 hover:text-fg'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────────── Contenido ───────────────────────────── */

export function RefList({ ids, title = 'Referencias' }: { ids: string[]; title?: string }) {
  const refs = ids.map((id) => REF_BY_ID[id]).filter(Boolean);
  if (!refs.length) return null;
  return (
    <div>
      <p className="eyebrow mb-2">{title}</p>
      <ul className="space-y-2">
        {refs.map((r) => {
          const href = refLink(r!);
          return (
            <li key={r!.id} className="text-[13px] leading-snug text-fg-2">
              <span className="font-medium text-fg">{citeShort(r!)}.</span> {r!.title}. <span className="text-fg-3">{r!.source}.</span>{' '}
              {href && <a className="text-accent underline-offset-2 hover:underline" href={href} target="_blank" rel="noreferrer">{r!.doi ? `doi:${r!.doi}` : 'enlace'}</a>}
              {r!.verified === 'pendiente' && <span className="ml-1 text-warn">(identificador pendiente de verificación)</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function FavoriteButton({ item }: { item: ItemRef }) {
  const fav = useUser((s) => s.data.favorites.some((f) => f.kind === item.kind && f.id === item.id));
  const toggle = useUser((s) => s.toggleFavorite);
  return (
    <button
      onClick={() => toggle(item)}
      aria-pressed={fav}
      aria-label={fav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
      title={fav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
      className={`grid size-10 place-items-center rounded-full transition ${fav ? 'text-warn' : 'text-fg-3 hover:text-fg'}`}
    >
      <Icon name="star" size={20} fill={fav ? 'currentColor' : 'none'} />
    </button>
  );
}

export function LinkCard({ to, title, subtitle, icon, meta, accent }: { to: string; title: string; subtitle?: string; icon?: string; meta?: ReactNode; accent?: string }) {
  return (
    <Link to={to} className="card card-hover group flex items-start gap-3 p-4">
      {icon && (
        <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: accent ? `${accent}22` : 'var(--pv-accent-soft)', color: accent ?? 'var(--pv-accent)' }}>
          <Icon name={icon} size={20} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-snug">{title}</span>
        {subtitle && <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-fg-2">{subtitle}</span>}
        {meta && <span className="mt-2 flex flex-wrap gap-1.5">{meta}</span>}
      </span>
      <Icon name="chevronRight" size={18} className="mt-1 shrink-0 text-fg-3 transition group-hover:translate-x-0.5 group-hover:text-fg" />
    </Link>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-line-strong p-8 text-center">
      <p className="font-semibold">{title}</p>
      {body && <p className="mx-auto mt-1 max-w-md text-sm text-fg-2">{body}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function KeyValue({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(7rem,9rem)_1fr] gap-3 border-b border-line py-2 text-[13.5px] last:border-0">
      <dt className="text-fg-3">{k}</dt>
      <dd className="text-fg">{children}</dd>
    </div>
  );
}
