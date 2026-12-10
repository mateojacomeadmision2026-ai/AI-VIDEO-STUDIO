import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { getCase } from '@/data/cases';
import { useSavedSessions } from '@/hooks/useSavedSessions';
import { ageInYears } from '@/lib/vitals';
import { Empty, PageHeader } from '@/components/ui';
import { VitalsMonitor } from '@/components/VitalsMonitor';
import { fmtClock } from './case/labels';

const Trend = lazy(() => import('./VitalsTrend'));

export default function Uci() {
  const sessions = useSavedSessions().filter((s) => s.state.phase !== 'briefing');
  return (
    <div>
      <PageHeader title="UCI · Monitorización" subtitle="Constantes y tendencias de tus pacientes con casos en curso. Los datos proceden de tus propias partidas guardadas." />
      {sessions.length === 0 ? (
        <Empty>
          No hay pacientes ingresados: empieza un caso y sal sin terminarlo para verlo aquí.{' '}
          <Link to="/emergencias" className="text-info underline">Ir a Emergencias</Link>
        </Empty>
      ) : (
        <ul className="space-y-4">
          {sessions.map((s) => {
            const c = getCase(s.caseId);
            if (!c) return null;
            return (
              <li key={s.caseId} className="card p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{c.patient.alias} · {c.teaser}</p>
                    <p className="text-xs text-muted">Minuto {fmtClock(s.state.clock)} · {s.state.emergencyOutcome === 'deterioro' ? 'deterioro' : 'en curso'}</p>
                  </div>
                  <Link to={`/caso/${c.id}`} className="btn btn-sm btn-primary">Ir al paciente</Link>
                </div>
                <VitalsMonitor vitals={s.state.vitals} ageYears={ageInYears(c.patient)} />
                {s.state.vitalsHistory.length > 1 && (
                  <Suspense fallback={<p className="text-sm text-muted">Cargando tendencia…</p>}>
                    <Trend history={s.state.vitalsHistory} />
                  </Suspense>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
