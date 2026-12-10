import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '@/stores/progressStore';
import { ACHIEVEMENTS } from '@/stores/achievements';
import { ORGANS } from '@/educational-content/organs';
import { INSTRUMENTS } from '@/educational-content/instruments';
import { LESSONS } from '@/educational-content/library';
import { CHALLENGES } from '@/educational-content/challenges';
import { Icon } from '@/components/ui/Icon';
import { Pill, ProgressBar, SectionHeader, Stat } from '@/components/ui/Panel';
import { Disclaimer } from '@/components/ui/Disclaimer';
import type { PracticeKind } from '@/types/progress';

const KIND_LABEL: Record<PracticeKind, string> = { suture: 'Aproximación de bordes', trajectory: 'Trayectoria', precision: 'Precisión' };
const fmt = (iso: string) => new Date(iso).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' });

/** Gráfica de línea minimalista de la puntuación en las últimas sesiones. */
function ScoreChart({ scores }: { scores: number[] }) {
  if (scores.length < 2) return <p className="text-[12.5px] text-ink-500">Completa al menos dos prácticas para ver tu evolución.</p>;
  const w = 600, h = 140, pad = 8;
  const pts = scores.map((s, i) => [pad + (i / (scores.length - 1)) * (w - pad * 2), h - pad - (s / 100) * (h - pad * 2)] as const);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-36 w-full" role="img" aria-label={`Evolución de la puntuación: ${scores.join(', ')}`}>
      {[25, 50, 75].map((g) => <line key={g} x1={0} x2={w} y1={h - pad - (g / 100) * (h - pad * 2)} y2={h - pad - (g / 100) * (h - pad * 2)} stroke="rgb(255 255 255 / 0.06)" />)}
      <path d={`${d} L${pts[pts.length - 1]![0]},${h} L${pts[0]![0]},${h} Z`} fill="rgb(61 139 255 / 0.12)" />
      <path d={d} fill="none" stroke="#3d8bff" strokeWidth={2.2} strokeLinejoin="round" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#0a0d12" stroke="#6aa9ff" strokeWidth={1.8} />)}
    </svg>
  );
}

export default function ProgressPage() {
  const data = useProgress((s) => s.data);
  const [kind, setKind] = useState<PracticeKind>('suture');
  const sessions = useMemo(() => data.practiceSessions.filter((s) => s.kind === kind), [data.practiceSessions, kind]);
  const quizTotals = data.quizResults.reduce((a, q) => ({ c: a.c + q.correct, t: a.t + q.total }), { c: 0, t: 0 });

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-5 py-8 pt-16 md:px-10 md:py-12 lg:pt-12">
        <SectionHeader eyebrow="Mi progreso" title="Tu recorrido" subtitle="Guardado solo en este dispositivo (IndexedDB). Puedes exportarlo en Configuración." />
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {[
            ['Estructuras', data.exploredOrgans.length, ORGANS.length],
            ['Instrumentos', data.exploredInstruments.length, INSTRUMENTS.length],
            ['Lecciones', data.lessonsCompleted.length, LESSONS.length],
            ['Desafíos', new Set(data.challengeResults.map((c) => c.challengeId)).size, CHALLENGES.length],
          ].map(([l, v, t]) => (
            <div key={l as string} className="glass rounded-3xl p-5">
              <Stat label={l as string} value={`${v}/${t}`} />
              <div className="mt-3"><ProgressBar value={(v as number) / (t as number)} /></div>
            </div>
          ))}
        </div>

        <section className="glass mt-6 rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow">Historial de simulaciones</p>
            <div className="flex gap-1">
              {(Object.keys(KIND_LABEL) as PracticeKind[]).map((k) => (
                <button key={k} type="button" onClick={() => setKind(k)} className={`h-8 rounded-full px-3 text-[12.5px] ${kind === k ? 'bg-white/[0.1] text-white' : 'text-ink-400 hover:text-white'}`}>{KIND_LABEL[k]}</button>
              ))}
            </div>
          </div>
          <div className="mt-4"><ScoreChart scores={sessions.slice(-20).map((s) => s.metrics.score)} /></div>
          {sessions.length === 0 ? (
            <p className="mt-2 text-[13px] text-ink-400">Aún no hay sesiones. <Link to="/suturas" className="text-clinical-300 hover:underline">Ir al laboratorio →</Link></p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[12.5px]">
                <thead className="text-ink-500">
                  <tr><th className="py-2 font-medium">Fecha</th><th className="font-medium">Puntuación</th><th className="font-medium">Precisión</th><th className="font-medium">Desviación</th><th className="font-medium">Intentos</th><th className="font-medium">Contactos</th><th className="font-medium">Pasos</th></tr>
                </thead>
                <tbody className="tabular text-ink-200">
                  {[...sessions].reverse().slice(0, 15).map((s) => (
                    <tr key={s.id} className="border-t hairline">
                      <td className="py-2">{fmt(s.date)}</td>
                      <td><Pill tone={s.metrics.score >= 80 ? 'green' : s.metrics.score >= 50 ? 'amber' : 'red'}>{s.metrics.score}</Pill></td>
                      <td>{s.metrics.precision.toFixed(0)}</td>
                      <td>{s.metrics.meanDeviationCm.toFixed(2)} cm</td>
                      <td>{s.metrics.attempts}</td>
                      <td>{s.metrics.unwantedContacts}</td>
                      <td>{s.metrics.stepsCompleted}/{s.metrics.stepsTotal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <section className="glass rounded-3xl p-5">
            <p className="eyebrow">Cuestionarios</p>
            <p className="tabular mt-3 text-3xl font-semibold text-white">{quizTotals.t ? Math.round((quizTotals.c / quizTotals.t) * 100) : 0}<span className="text-base text-ink-400">% de aciertos</span></p>
            <p className="mt-1 text-[12.5px] text-ink-400">{quizTotals.c} correctas de {quizTotals.t} respuestas en {data.quizResults.length} intentos.</p>
            <ul className="mt-4 space-y-1.5 text-[12.5px]">
              {[...data.quizResults].reverse().slice(0, 6).map((q) => (
                <li key={q.id} className="flex justify-between text-ink-300"><span>{fmt(q.date)} · {q.source === 'organ-id-3d' ? 'Identificación 3D' : q.source === 'instrument-id' ? 'Instrumental' : q.source === 'organ-card' ? 'Ficha anatómica' : 'Banco de preguntas'}</span><span className="tabular text-white">{q.correct}/{q.total}</span></li>
              ))}
            </ul>
          </section>
          <section className="glass rounded-3xl p-5">
            <p className="eyebrow">Logros educativos</p>
            <ul className="mt-3 space-y-2">
              {ACHIEVEMENTS.map((a) => {
                const got = data.achievements.includes(a.id);
                return (
                  <li key={a.id} className={`flex items-start gap-3 ${got ? '' : 'opacity-45'}`}>
                    <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${got ? 'bg-signal-green/20 text-signal-green' : 'bg-white/[0.06] text-ink-500'}`}><Icon name={got ? 'check' : 'sparkle'} size={13} /></span>
                    <span><span className="block text-[13.5px] font-medium text-white">{a.title}</span><span className="block text-[12px] text-ink-400">{a.description}</span></span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
        <div className="mt-6"><Disclaimer>Los logros y puntuaciones reflejan actividad dentro de la aplicación. No son certificaciones ni evaluaciones de competencia clínica.</Disclaimer></div>
      </div>
    </div>
  );
}
