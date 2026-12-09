import type { HTMLAttributes, ReactNode } from 'react';

export function Panel({ children, className = '', strong = false, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode; strong?: boolean }) {
  return (
    <div className={`${strong ? 'glass-strong' : 'glass'} rounded-3xl ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function SectionHeader({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-white md:text-[34px]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-300">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}

export function Stat({ label, value, unit, tone = 'default' }: { label: string; value: ReactNode; unit?: string; tone?: 'default' | 'good' | 'warn' | 'bad' }) {
  const color = tone === 'good' ? 'text-signal-green' : tone === 'warn' ? 'text-signal-amber' : tone === 'bad' ? 'text-signal-red' : 'text-white';
  return (
    <div className="min-w-0">
      <div className="text-[11px] uppercase tracking-[0.14em] text-ink-400">{label}</div>
      <div className={`tabular mt-1 text-xl font-semibold ${color}`}>
        {value}
        {unit && <span className="ml-1 text-xs font-normal text-ink-400">{unit}</span>}
      </div>
    </div>
  );
}

export function Pill({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'blue' | 'cyan' | 'red' | 'amber' | 'green' }) {
  const t = {
    default: 'bg-white/[0.06] text-ink-200',
    blue: 'bg-clinical-500/15 text-clinical-300',
    cyan: 'bg-signal-cyan/10 text-signal-cyan',
    red: 'bg-signal-red/15 text-signal-red',
    amber: 'bg-signal-amber/15 text-signal-amber',
    green: 'bg-signal-green/15 text-signal-green',
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${t}`}>{children}</span>;
}

export function ProgressBar({ value, tone = 'blue' }: { value: number; tone?: 'blue' | 'green' }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}>
      <div className={`h-full rounded-full ${tone === 'green' ? 'bg-signal-green' : 'bg-clinical-500'} transition-[width] duration-500`} style={{ width: `${v * 100}%` }} />
    </div>
  );
}
