import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileSpreadsheet } from 'lucide-react';
import { CASES, getCase } from '@/data/cases';
import { getSpecialty } from '@/data/specialties';
import { ACHIEVEMENTS, careerStats, RANKS, unlockedAchievements } from '@/progress/progression';
import { resultsToCsv } from '@/progress/analytics';
import { useProgress } from '@/store/progress';
import { downloadText } from '@/lib/download';
import { Icon } from '@/components/Icon';
import { Empty, PageHeader, Progress, Section, Stat } from '@/components/ui';

const Charts = lazy(() => import('./Charts'));

export default function Carrera() {
  const { results, quiz, exportJson } = useProgress();
  const s = careerStats(results, quiz);
  const unlocked = new Set(unlockedAchievements(results, quiz));
  const sorted = [...results].sort((a, b) => b.finishedAt - a.finishedAt);
  const errors = sorted.filter((r) => !r.diagnosisCorrect || r.safetyIssues > 0).slice(0, 8);
  const date = new Date().toISOString().slice(0, 10);
  return (
    <div>
      <PageHeader
        title="Carrera"
        subtitle="Tu progreso, calculado solo con tus partidas guardadas en este dispositivo."
        actions={
          <>
            <button type="button" className="btn btn-sm" disabled={results.length === 0} onClick={() => downloadText(`diagnosis-resultados-${date}.csv`, resultsToCsv(results), 'text/csv;charset=utf-8')}>
              <FileSpreadsheet size={15} aria-hidden="true" />CSV
            </button>
            <button type="button" className="btn btn-sm" onClick={async () => downloadText(`diagnosis-progreso-${date}.json`, await exportJson(), 'application/json')}>
              <Download size={15} aria-hidden="true" />JSON
            </button>
          </>
        }
      />
      <section className="card mb-6 p-5" aria-labelledby="rango">
        <p className="text-sm text-muted">Rango actual</p>
        <h2 id="rango" className="text-2xl font-black">{s.rank.name}</h2>
        <p className="text-sm text-muted">{s.rank.description}</p>
        <div className="mt-3 flex items-center gap-3 text-sm">
          <span className="tabular">Nivel {s.level.level}</span>
          <div className="flex-1"><Progress value={s.xp - s.level.current} max={s.level.next - s.level.current} label="Progreso hacia el siguiente nivel" /></div>
          <span className="tabular text-muted">{s.xp} XP</span>
        </div>
        {s.nextRank && (
          <p className="mt-2 text-sm">Para <strong>{s.nextRank.name}</strong> te falta: {s.missing.join(' · ') || 'nada, ¡completa otro caso!'}</p>
        )}
        <ol className="mt-3 flex flex-wrap gap-1.5" aria-label="Escala de rangos">
          {RANKS.map((r) => <li key={r.id} className={`chip ${r.id === s.rank.id ? 'border-accent text-accent' : ''}`}>{r.name}</li>)}
        </ol>
      </section>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Casos jugados" value={s.casesPlayed} hint={`${s.distinctCases}/${CASES.length} distintos`} />
        <Stat label="Acierto diagnóstico" value={s.casesPlayed ? `${Math.round(s.accuracy * 100)} %` : '—'} />
        <Stat label="Casos sin incidencias de seguridad" value={s.casesPlayed ? `${Math.round(s.safeRatio * 100)} %` : '—'} />
        <Stat label="Preguntas acertadas" value={quiz.filter((q) => q.correct).length} hint={`de ${quiz.length} respondidas`} />
      </div>

      <Section title="Análisis">
        {results.length === 0 ? (
          <Empty>Completa tu primer caso para ver gráficas. No se muestran datos de ejemplo: todo sale de tus partidas.</Empty>
        ) : (
          <Suspense fallback={<p role="status" className="text-muted">Cargando gráficas…</p>}>
            <Charts results={results} />
          </Suspense>
        )}
      </Section>

      <Section title={`Especialidades dominadas (${s.mastered.length})`}>
        {s.mastered.length === 0 ? (
          <p className="text-sm text-muted">Dominas una especialidad cuando resuelves sus casos principales (hasta dos) con nota ≥70, diagnóstico correcto y sin problemas de seguridad.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">{s.mastered.map((m) => <li key={m} className="chip text-ok">{getSpecialty(m).name}</li>)}</ul>
        )}
      </Section>

      <Section title={`Logros (${unlocked.size}/${ACHIEVEMENTS.length})`}>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const ok = unlocked.has(a.id);
            return (
              <li key={a.id} className={`card flex items-center gap-3 p-3 ${ok ? '' : 'opacity-50'}`}>
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${ok ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-muted'}`}><Icon name={a.icon} /></span>
                <span><span className="block text-sm font-semibold">{a.name}{ok ? '' : ' (bloqueado)'}</span><span className="text-xs text-muted">{a.description}</span></span>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="Revisión de errores">
        {errors.length === 0 ? (
          <p className="text-sm text-muted">No hay casos con diagnóstico incorrecto o problemas de seguridad.</p>
        ) : (
          <ul className="space-y-2">
            {errors.map((r) => {
              const c = getCase(r.caseId);
              return (
                <li key={r.id} className="card flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <span>
                    <span className="block font-semibold">{c?.title ?? r.caseId}</span>
                    <span className="text-muted">
                      {r.diagnosisCorrect ? 'Diagnóstico correcto' : `Propusiste: ${c?.diagnoses.find((d) => d.id === r.submittedDx)?.label ?? r.submittedDx}`}
                      {r.safetyIssues > 0 && ` · ${r.safetyIssues} problema(s) de seguridad`}
                    </span>
                  </span>
                  <Link to={`/caso/${r.caseId}`} className="btn btn-sm">Repetir</Link>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section title="Historial de decisiones">
        {sorted.length === 0 ? (
          <p className="text-sm text-muted">Sin partidas todavía.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-xs uppercase text-muted"><tr><th scope="col" className="py-1">Fecha</th><th scope="col">Caso</th><th scope="col">Modo</th><th scope="col">Nota</th><th scope="col">Pruebas</th><th scope="col">Minutos sim.</th></tr></thead>
              <tbody>
                {sorted.slice(0, 50).map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="py-1.5 pr-2 text-muted">{new Date(r.finishedAt).toLocaleDateString('es')}</td>
                    <td className="pr-2">{getCase(r.caseId)?.title ?? r.caseId}</td>
                    <td className="pr-2 text-muted">{r.mode}</td>
                    <td className="tabular pr-2">{r.total} · {r.grade}</td>
                    <td className="tabular pr-2">{r.testsOrdered} ({r.unnecessaryTests} innecesarias)</td>
                    <td className="tabular">{r.simulatedMinutes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}
