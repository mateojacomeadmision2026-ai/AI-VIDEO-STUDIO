import { useToast } from '@/store/toast';
import { Icon } from '../ui/Icon';

export function Toaster() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-6">
      {toasts.map((t) => (
        <div key={t.id} className="glass pointer-events-auto flex items-center gap-3 rounded-full py-2.5 pl-4 pr-2 text-sm font-medium shadow-float">
          <Icon name={t.tone === 'error' ? 'info' : 'check'} size={16} className={t.tone === 'error' ? 'text-danger' : t.tone === 'success' ? 'text-success' : 'text-accent'} />
          <span className="text-ink">{t.message}</span>
          <button type="button" aria-label="Cerrar aviso" onClick={() => dismiss(t.id)} className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-surface-2">
            <Icon name="x" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
