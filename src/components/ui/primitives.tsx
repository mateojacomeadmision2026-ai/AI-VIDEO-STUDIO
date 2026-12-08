import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type Variant = 'primary' | 'secondary' | 'ghost' | 'gold';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:brightness-110 shadow-sm',
  secondary: 'bg-surface-2 text-ink border border-line hover:border-line-strong',
  ghost: 'text-ink hover:bg-surface-2',
  gold: 'bg-gold text-[#121826] hover:brightness-105 shadow-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: IconName; size?: 'sm' | 'md' }>(
  function Button({ variant = 'secondary', icon, size = 'md', className, children, type = 'button', ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={cx(
          'inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none select-none',
          size === 'sm' ? 'h-9 px-3.5 text-sm' : 'h-11 px-5 text-[15px]',
          VARIANTS[variant],
          className,
        )}
        {...rest}
      >
        {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
        {children}
      </button>
    );
  },
);

export function IconButton({ icon, label, className, active, size = 40, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; active?: boolean; size?: number }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full transition active:scale-95 disabled:opacity-35 disabled:pointer-events-none',
        active ? 'bg-accent text-white' : 'text-ink hover:bg-surface-2',
        className,
      )}
      style={{ width: size, height: size }}
      {...rest}
    >
      <Icon name={icon} size={Math.round(size * 0.48)} />
    </button>
  );
}

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx('card', className)} {...rest}>
      {children}
    </div>
  );
}

export function Chip({ active, onClick, children, color, className }: { active?: boolean; onClick?: () => void; children: ReactNode; color?: string; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition active:scale-95',
        active ? 'border-transparent bg-ink text-bg' : 'border-line bg-surface-2 text-muted hover:text-ink',
        className,
      )}
    >
      {color && <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} aria-hidden />}
      {children}
    </button>
  );
}

export function Badge({ children, className, title }: { children: ReactNode; className?: string; title?: string }) {
  return (
    <span title={title} className={cx('inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-muted', className)}>
      {children}
    </span>
  );
}

export function SectionHeader({ eyebrow, title, action, id }: { eyebrow?: string; title: string; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold">{eyebrow}</div>}
        <h2 id={id} className="font-display text-[22px] font-semibold tracking-tight text-ink sm:text-2xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon = 'info', title, children }: { icon?: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-line px-6 py-12 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-surface-2 text-muted">
        <Icon name={icon} size={22} />
      </div>
      <div className="font-semibold text-ink">{title}</div>
      {children && <div className="max-w-md text-sm text-muted">{children}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, children }: { eyebrow?: string; title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-6 sm:mb-8">
      {eyebrow && <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{eyebrow}</div>}
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink text-balance sm:text-[40px] sm:leading-[1.1]">{title}</h1>
      {subtitle && <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-muted text-pretty">{subtitle}</p>}
      {children}
    </header>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  'h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-[15px] text-ink placeholder:text-faint focus:border-accent focus:outline-none';
