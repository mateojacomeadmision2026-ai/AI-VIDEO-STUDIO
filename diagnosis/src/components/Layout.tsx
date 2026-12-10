import { useEffect, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity, Ambulance, BedDouble, Box, ClipboardList, FlaskConical, GraduationCap, Hospital, Info, Layers,
  Library, ScanLine, Settings, Stethoscope, Trophy, type LucideIcon,
} from 'lucide-react';
import { usePrefs } from '@/store/prefs';
import { useProgress } from '@/store/progress';

const NAV: { to: string; label: string; icon: LucideIcon; group: 'hospital' | 'aprender' | 'otros'; mobile?: boolean }[] = [
  { to: '/', label: 'Hospital', icon: Hospital, group: 'hospital', mobile: true },
  { to: '/triaje', label: 'Recepción y triaje', icon: ClipboardList, group: 'hospital' },
  { to: '/casos', label: 'Consultorios', icon: Stethoscope, group: 'hospital', mobile: true },
  { to: '/emergencias', label: 'Emergencias', icon: Ambulance, group: 'hospital' },
  { to: '/laboratorio', label: 'Laboratorio', icon: FlaskConical, group: 'hospital' },
  { to: '/imagen', label: 'Imagenología', icon: ScanLine, group: 'hospital' },
  { to: '/uci', label: 'UCI', icon: BedDouble, group: 'hospital' },
  { to: '/especialidades', label: 'Especialidades', icon: Layers, group: 'hospital' },
  { to: '/aula', label: 'Aula médica', icon: GraduationCap, group: 'aprender', mobile: true },
  { to: '/atlas', label: 'Atlas 3D', icon: Box, group: 'aprender', mobile: true },
  { to: '/biblioteca', label: 'Biblioteca', icon: Library, group: 'aprender' },
  { to: '/modos', label: 'Modos de juego', icon: Activity, group: 'aprender' },
  { to: '/carrera', label: 'Carrera', icon: Trophy, group: 'otros', mobile: true },
  { to: '/ajustes', label: 'Ajustes', icon: Settings, group: 'otros' },
  { to: '/acerca', label: 'Acerca y aviso', icon: Info, group: 'otros' },
];

const GROUPS = { hospital: 'Hospital virtual', aprender: 'Aprender', otros: 'Tú' } as const;

function useApplyPrefs() {
  const { theme, motion, textScale } = usePrefs();
  useEffect(() => {
    const el = document.documentElement;
    const resolved = theme === 'sistema' ? (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'claro' : 'oscuro') : theme;
    el.dataset.theme = resolved;
    el.dataset.motion = motion;
    el.style.setProperty('--text-scale', String(textScale));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'claro' ? '#f4f6f9' : '#07090d');
  }, [theme, motion, textScale]);
}

export function Layout({ children }: { children: ReactNode }) {
  useApplyPrefs();
  const loc = useLocation();
  const error = useProgress((s) => s.error);
  const inCase = loc.pathname.startsWith('/caso/');
  useEffect(() => {
    document.getElementById('main')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink">
        Saltar al contenido
      </a>
      <aside className="sticky top-0 hidden h-dvh flex-col gap-3 overflow-y-auto border-r border-line bg-surface p-3 md:flex" aria-label="Navegación principal">
        <NavLink to="/" className="mb-1 flex items-center gap-2 px-2 py-1">
          <span className="grid size-9 place-items-center rounded-lg bg-accent font-black text-accent-ink" aria-hidden="true">Dx</span>
          <span className="leading-tight">
            <span className="block text-sm font-black tracking-widest">PROJECT DIAGNOSIS</span>
            <span className="block text-[11px] text-muted">Cada síntoma es una pista</span>
          </span>
        </NavLink>
        {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((g) => (
          <nav key={g} aria-label={GROUPS[g]}>
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">{GROUPS[g]}</p>
            <ul className="space-y-0.5">
              {NAV.filter((n) => n.group === g).map((n) => (
                <li key={n.to}>
                  <NavLink
                    to={n.to}
                    end={n.to === '/'}
                    className={({ isActive }) => `flex min-h-10 items-center gap-2.5 rounded-lg px-2 text-sm ${isActive ? 'bg-surface-2 font-semibold text-ink' : 'text-muted hover:text-ink'}`}
                  >
                    <n.icon size={17} aria-hidden="true" />
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <p className="mt-auto px-2 text-[11px] text-muted">Simulador educativo con pacientes ficticios. No es un dispositivo médico.</p>
      </aside>
      <div className="min-w-0">
        {error && (
          <div role="alert" className="border-b border-warn/50 bg-surface px-4 py-2 text-sm text-warn">
            {error}
          </div>
        )}
        <main id="main" tabIndex={-1} className={`mx-auto w-full max-w-6xl px-4 pt-4 outline-none md:px-8 md:pt-8 ${inCase ? 'pb-8' : 'pb-28 md:pb-10'}`}>
          {children}
        </main>
      </div>
      {!inCase && (
        <nav aria-label="Navegación inferior" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur md:hidden">
          <ul className="grid grid-cols-5">
            {NAV.filter((n) => n.mobile).map((n) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  end={n.to === '/'}
                  className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${isActive ? 'font-semibold text-accent' : 'text-muted'}`}
                >
                  <n.icon size={20} aria-hidden="true" />
                  {n.label.split(' ')[0]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

