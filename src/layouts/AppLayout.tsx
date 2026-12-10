import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { NAV } from '@/app/navigation';
import { Icon } from '@/components/ui/Icon';
import { useSettings } from '@/stores/settingsStore';

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-8 w-8 place-items-center rounded-[10px] bg-gradient-to-br from-clinical-400 to-clinical-600 shadow-[0_6px_20px_-6px_rgb(61_139_255/0.8)]">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="text-[15px] font-semibold tracking-[0.12em] text-white">SURGEON X</div>
          <div className="mt-1 text-[10px] tracking-wide text-ink-400">Educación y simulación</div>
        </div>
      )}
    </div>
  );
}

function SideNav() {
  return (
    <nav aria-label="Navegación principal" className="hidden h-full w-[236px] shrink-0 flex-col border-r hairline bg-ink-950/60 px-3 py-5 lg:flex">
      <div className="px-2.5 pb-6">
        <Logo />
      </div>
      <ul className="flex flex-col gap-0.5">
        {NAV.map((n) => (
          <li key={n.to}>
            <NavLink
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) =>
                `flex h-10 items-center gap-3 rounded-xl px-3 text-[13.5px] transition-colors ${
                  isActive ? 'bg-white/[0.08] font-medium text-white' : 'text-ink-300 hover:bg-white/[0.04] hover:text-ink-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon name={n.icon} size={18} className={isActive ? 'text-clinical-400' : ''} />
                  {n.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
      <p className="mt-auto px-3 text-[11px] leading-relaxed text-ink-500">
        Uso exclusivamente educativo. No sustituye la formación clínica supervisada.
      </p>
    </nav>
  );
}

function BottomNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setMoreOpen(false), [location.pathname]);
  const primary = NAV.filter((n) => n.primary);
  const secondary = NAV.filter((n) => !n.primary);
  const secondaryActive = secondary.some((n) => location.pathname.startsWith(n.to));

  return (
    <>
      <AnimatePresence>
        {moreOpen && (
          <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMoreOpen(false)}>
            <motion.div
              role="dialog"
              aria-label="Más secciones"
              className="glass-strong absolute inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] rounded-3xl p-2"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
            >
              {secondary.map((n) => (
                <NavLink key={n.to} to={n.to} className={({ isActive }) => `flex h-12 items-center gap-3 rounded-2xl px-4 text-[15px] ${isActive ? 'bg-white/[0.08] text-white' : 'text-ink-200'}`}>
                  <Icon name={n.icon} />
                  {n.label}
                </NavLink>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <nav aria-label="Navegación principal" className="glass-strong safe-bottom fixed inset-x-0 bottom-0 z-50 border-t hairline lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {primary.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => `flex h-[60px] flex-col items-center justify-center gap-1 text-[10.5px] ${isActive ? 'text-clinical-300' : 'text-ink-400'}`}>
                <Icon name={n.icon} size={22} />
                {n.short}
              </NavLink>
            </li>
          ))}
          <li>
            <button type="button" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} className={`flex h-[60px] w-full flex-col items-center justify-center gap-1 text-[10.5px] ${moreOpen || secondaryActive ? 'text-clinical-300' : 'text-ink-400'}`}>
              <Icon name="more" size={22} />
              Más
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}

function PageFallback() {
  return (
    <div className="grid h-full place-items-center">
      <div className="flex items-center gap-3 text-sm text-ink-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-clinical-500 border-t-transparent" />
        Cargando…
      </div>
    </div>
  );
}

export function AppLayout() {
  const location = useLocation();
  const reduced = useSettings((s) => s.prefs.reducedMotion);
  return (
    <div className="flex h-full bg-ink-900">
      <SideNav />
      <main className="relative min-w-0 flex-1 overflow-hidden pb-[calc(60px+env(safe-area-inset-bottom))] lg:pb-0">
        <div className="safe-top absolute left-4 top-3 z-30 lg:hidden">
          <Logo compact />
        </div>
        <motion.div key={location.pathname} className="h-full" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </motion.div>
      </main>
      <BottomNav />
    </div>
  );
}
