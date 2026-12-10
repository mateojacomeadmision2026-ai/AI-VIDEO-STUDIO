import { useMemo, useState } from 'react';
import { CASES } from '@/data/cases';
import { SPECIALTIES } from '@/data/specialties';
import type { SpecialtyId } from '@/engine/types';
import { bestByCase } from '@/progress/progression';
import { useProgress } from '@/store/progress';
import { useSavedSessions } from '@/hooks/useSavedSessions';
import { CaseCard } from '@/components/CaseCard';
import { PageHeader } from '@/components/ui';

export default function Casos() {
  const results = useProgress((s) => s.results);
  const saved = useSavedSessions();
  const best = bestByCase(results);
  const [sp, setSp] = useState<SpecialtyId | ''>('');
  const [diff, setDiff] = useState(0);
  const [kind, setKind] = useState<'' | 'emergencia' | 'ambiguo' | 'pendientes'>('');
  const [q, setQ] = useState('');
  const list = useMemo(
    () =>
      CASES.filter((c) => {
        if (sp && c.specialty !== sp && !c.secondarySpecialties?.includes(sp)) return false;
        if (diff && c.difficulty !== diff) return false;
        if (kind === 'emergencia' && !c.emergency) return false;
        if (kind === 'ambiguo' && !c.tags.includes('ambiguo')) return false;
        if (kind === 'pendientes' && best.has(c.id)) return false;
        const n = q.trim().toLowerCase();
        if (n && !`${c.teaser} ${c.chiefComplaint} ${c.patient.alias}`.toLowerCase().includes(n)) return false;
        return true;
      }),
    [sp, diff, kind, q, best],
  );
  return (
    <div>
      <PageHeader title="Consultorios" subtitle={`${CASES.length} casos clínicos completos y jugables. El título real de cada caso se muestra cuando lo has resuelto.`} />
      <div className="card mb-4 grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm"><span className="text-muted">Buscar</span><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Síntoma, paciente…" /></label>
        <label className="text-sm"><span className="text-muted">Especialidad</span>
          <select className="input" value={sp} onChange={(e) => setSp(e.target.value as SpecialtyId | '')}>
            <option value="">Todas</option>
            {SPECIALTIES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label className="text-sm"><span className="text-muted">Dificultad</span>
          <select className="input" value={diff} onChange={(e) => setDiff(Number(e.target.value))}>
            <option value={0}>Todas</option>
            {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label className="text-sm"><span className="text-muted">Tipo</span>
          <select className="input" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="">Todos</option>
            <option value="pendientes">Sin resolver</option>
            <option value="emergencia">Urgencias tiempo-dependientes</option>
            <option value="ambiguo">Con incertidumbre</option>
          </select>
        </label>
      </div>
      <p className="mb-2 text-sm text-muted" aria-live="polite">{list.length} caso(s)</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <li key={c.id}><CaseCard c={c} best={best.get(c.id)} inProgress={saved.some((s) => s.caseId === c.id)} /></li>
        ))}
      </ul>
    </div>
  );
}
