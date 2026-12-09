import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-clinical-500 text-white hover:bg-clinical-400 shadow-[0_8px_24px_-8px_rgb(61_139_255/0.6)]',
  secondary: 'bg-white/[0.06] text-ink-100 hover:bg-white/[0.1] border border-white/[0.08]',
  ghost: 'text-ink-200 hover:bg-white/[0.06] hover:text-white',
  danger: 'bg-signal-red/15 text-signal-red hover:bg-signal-red/25 border border-signal-red/30',
};

export function Button({
  variant = 'secondary',
  icon,
  size = 'md',
  active = false,
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: IconName; size?: 'sm' | 'md' | 'lg'; active?: boolean; children?: ReactNode }) {
  const sz = size === 'sm' ? 'h-8 px-3 text-[13px] gap-1.5' : size === 'lg' ? 'h-12 px-6 text-[15px] gap-2.5' : 'h-10 px-4 text-sm gap-2';
  return (
    <button
      type="button"
      className={`inline-flex select-none items-center justify-center rounded-full font-medium transition-colors duration-150 disabled:opacity-40 ${sz} ${
        active ? 'bg-clinical-500/20 text-clinical-300 border border-clinical-500/40' : VARIANT[variant]
      } ${className}`}
      aria-pressed={active || undefined}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 15 : 18} />}
      {children}
    </button>
  );
}

export function IconButton({ icon, label, active = false, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; active?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`grid h-10 w-10 place-items-center rounded-full transition-colors ${
        active ? 'bg-clinical-500/20 text-clinical-300 ring-1 ring-clinical-500/40' : 'text-ink-200 hover:bg-white/[0.08] hover:text-white'
      } ${className}`}
      {...rest}
    >
      <Icon name={icon} size={19} />
    </button>
  );
}
