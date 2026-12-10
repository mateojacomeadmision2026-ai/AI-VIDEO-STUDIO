import { Icon } from './Icon';

export function Disclaimer({ children, compact = false }: { children?: React.ReactNode; compact?: boolean }) {
  return (
    <div className={`flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.03] ${compact ? 'px-3 py-2 text-[12px]' : 'px-4 py-3 text-[13px]'} leading-relaxed text-ink-300`}>
      <Icon name="info" size={compact ? 14 : 16} className="mt-0.5 shrink-0 text-clinical-400" />
      <p>
        {children ??
          'Contenido exclusivamente educativo. SURGEON X no es formación quirúrgica acreditada ni sustituye la instrucción clínica supervisada, los simuladores validados o los protocolos hospitalarios.'}
      </p>
    </div>
  );
}
