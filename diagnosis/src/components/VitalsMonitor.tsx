import type { VitalKey, Vitals } from '@/engine/types';
import { formatVital, VITAL_LABEL, vitalStatus } from '@/lib/vitals';

const ORDER: VitalKey[] = ['hr', 'sbp', 'rr', 'spo2', 'temp', 'gcs'];
const COLOR = { normal: 'text-ok', alterado: 'text-warn', critico: 'text-risk' } as const;
const WORD = { normal: 'en rango', alterado: 'alterado', critico: 'muy alterado' } as const;

export function VitalsMonitor({ vitals, ageYears, highlight, previous, compact }: { vitals: Vitals; ageYears: number; highlight?: VitalKey[]; previous?: Vitals; compact?: boolean }) {
  const keys = highlight?.length ? ORDER.filter((k) => highlight.includes(k) || (k === 'sbp' && highlight.includes('dbp'))) : ORDER;
  return (
    <div className={`grid gap-2 ${compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-6'}`} role="group" aria-label="Constantes vitales">
      {keys.map((k) => {
        const st = vitalStatus(k, vitals[k], ageYears);
        const st2 = k === 'sbp' ? vitalStatus('dbp', vitals.dbp, ageYears) : 'normal';
        const status = st === 'critico' || st2 === 'critico' ? 'critico' : st === 'alterado' || st2 === 'alterado' ? 'alterado' : 'normal';
        const delta = previous ? vitals[k] - previous[k] : 0;
        return (
          <div key={k} className="rounded-lg border border-line bg-black/40 px-2 py-1.5" title={VITAL_LABEL[k].long}>
            <div className="flex items-center justify-between text-[11px] font-semibold text-muted">
              <span>{VITAL_LABEL[k].short}</span>
              <span>{VITAL_LABEL[k].unit}</span>
            </div>
            <div className={`tabular font-mono text-xl font-bold ${COLOR[status]}`}>
              {formatVital(k, vitals)}
              {delta !== 0 && <span className="ml-1 text-xs text-muted">{delta > 0 ? '▲' : '▼'}</span>}
            </div>
            <span className="sr-only">{VITAL_LABEL[k].long}: {formatVital(k, vitals)} {VITAL_LABEL[k].unit}, {WORD[status]}</span>
          </div>
        );
      })}
    </div>
  );
}
