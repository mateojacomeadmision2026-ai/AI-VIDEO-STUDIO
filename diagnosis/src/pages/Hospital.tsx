import { Link } from 'react-router-dom';
import { Ambulance, BedDouble, Box, ClipboardList, FlaskConical, GraduationCap, Layers, ScanLine, Stethoscope, Trophy } from 'lucide-react';
import { CASES, EMERGENCY_CASES, getCase, TUTORIAL_CASE_ID } from '@/data/cases';
import { careerStats } from '@/progress/progression';
import { useProgress } from '@/store/progress';
import { usePrefs } from '@/store/prefs';
import { useSavedSessions } from '@/hooks/useSavedSessions';
import { Disclaimer } from '@/components/Disclaimer';
import { Progress } from '@/components/ui';
import { fmtClock, PHASE } from './case/labels';

const AREAS = [
  { to: '/triaje', icon: ClipboardList, name: 'Recepción y triaje', text: 'Pacientes en espera ordenados por prioridad. Decide a quién atiendes.' },
  { to: '/casos', icon: Stethoscope, name: 'Consultorios', text: `${CASES.length} casos completos de 16 especialidades.` },
  { to: '/emergencias', icon: Ambulance, name: 'Emergencias', text: `${EMERGENCY_CASES.length} escenarios tiempo-dependientes con constantes que evolucionan.` },
  { to: '/laboratorio', icon: FlaskConical, name: 'Laboratorio', text: 'Hematología, bioquímica, microscopía, ECG y gasometría interactivos.' },
  { to: '/imagen', icon: ScanLine, name: 'Imagenología', text: 'Esquemas didácticos de radiografía, TC y ecografía.' },
  { to: '/uci', icon: BedDouble, name: 'UCI', text: 'Monitorización y tendencias de tus pacientes en curso.' },
  { to: '/aula', icon: GraduationCap, name: 'Aula médica', text: 'Lecciones, preguntas y repaso espaciado.' },
  { to: '/atlas', icon: Box, name: 'Atlas 3D', text: 'Órganos por sistemas con modelos geométricos didácticos.' },
  { to: '/especialidades', icon: Layers, name: 'Especialidades', text: 'El catálogo por especialidad, con su estado real.' },
];

export default function Hospital() {
  const { results, quiz, loaded } = useProgress();
  const tutorialDone = usePrefs((s) => s.tutorialDone);
  const saved = useSavedSessions();
  const stats = careerStats(results, quiz);
  const first = loaded && results.length === 0 && !tutorialDone;
  return (
    <div>
      <section className="card relative mb-6 overflow-hidden p-6 md:p-8">
        <div className="pointer-events-none absolute inset-0 opacity-40 ecg-grid" aria-hidden="true" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">Project Diagnosis</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Cada síntoma es una pista.</h1>
          <p className="mt-3 max-w-2xl text-muted">
            Simulador gratuito de razonamiento clínico: entrevista, explora, pide pruebas justificadas, conecta pistas y decide con seguridad.
            Pacientes ficticios, todo funciona en tu dispositivo, sin cuentas ni anuncios.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {first ? (
              <Link to="/bienvenida" className="btn btn-primary">Empezar el tutorial</Link>
            ) : (
              <Link to="/triaje" className="btn btn-primary">Atender al siguiente paciente</Link>
            )}
            <Link to={`/caso/${TUTORIAL_CASE_ID}?modo=aprendizaje`} className="btn">Caso de enseñanza</Link>
          </div>
        </div>
      </section>

      {saved.length > 0 && (
        <section className="mb-6" aria-labelledby="encurso">
          <h2 id="encurso" className="mb-2 text-lg font-semibold">Casos en curso</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {saved.slice(0, 4).map((s) => {
              const c = getCase(s.caseId);
              if (!c) return null;
              return (
                <li key={s.caseId}>
                  <Link to={`/caso/${c.id}`} className="card flex items-center justify-between gap-2 p-3 hover:border-accent">
                    <span>
                      <span className="block font-semibold">{c.teaser}</span>
                      <span className="text-xs text-muted">Minuto {fmtClock(s.state.clock)} · fase de {PHASE[s.state.phase]}</span>
                    </span>
                    <span className="text-sm text-info">Continuar</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="mb-6 grid gap-3 sm:grid-cols-[1fr_2fr]" aria-label="Tu progreso">
        <Link to="/carrera" className="card flex items-center gap-3 p-4 hover:border-accent">
          <Trophy className="text-warn" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">Rango</p>
            <p className="font-semibold">{stats.rank.name}</p>
            <p className="text-xs text-muted">Nivel {stats.level.level} · {stats.xp} XP</p>
            <div className="mt-1"><Progress value={stats.xp - stats.level.current} max={stats.level.next - stats.level.current} label="Progreso de nivel" /></div>
          </div>
        </Link>
        <div className="card p-4 text-sm">
          {stats.casesPlayed === 0 ? (
            <p className="text-muted">Aún no has completado ningún caso. Tus estadísticas aparecerán aquí a partir de tus propias partidas: nunca se muestran datos inventados.</p>
          ) : (
            <p>
              {stats.casesPlayed} casos jugados · {stats.distinctCases}/{CASES.length} distintos · acierto diagnóstico {Math.round(stats.accuracy * 100)} % ·
              casos sin incidencias de seguridad {Math.round(stats.safeRatio * 100)} %
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="areas" className="mb-6">
        <h2 id="areas" className="mb-2 text-lg font-semibold">Áreas del hospital</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AREAS.map((a) => (
            <li key={a.to}>
              <Link to={a.to} className="card flex h-full gap-3 p-4 hover:border-accent">
                <a.icon className="shrink-0 text-accent" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">{a.name}</span>
                  <span className="text-sm text-muted">{a.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Disclaimer />
    </div>
  );
}
