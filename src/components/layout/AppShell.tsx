import { Suspense, useEffect, useId, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { MotionConfig } from 'motion/react';
import { usePrefs, resolveTheme } from '@/store/prefs';
import { useLibrary } from '@/store/library';
import { useTime } from '@/store/time';
import { Icon } from '../ui/Icon';
import { cx, IconButton } from '../ui/primitives';
import { NAV_LIBRARY, NAV_ME, NAV_MOBILE, NAV_PRIMARY, type NavItem } from './nav';
import { SearchPalette } from './SearchPalette';
import { Toaster } from './Toaster';
import { PwaPrompt } from './PwaPrompt';

function useApplyPrefs() {
  const { theme, fontScale, reducedMotion, highContrast } = usePrefs();
  useEffect(() => {
    const apply = () => {
      const root = document.documentElement;
      root.dataset.theme = resolveTheme(theme);
      root.style.fontSize = `${fontScale * 100}%`;
      root.dataset.motion = reducedMotion ? 'reduced' : 'auto';
      if (highContrast) root.dataset.contrast = 'high';
      else delete root.dataset.contrast;
      document.querySelector('meta[name="theme-color"]:not([media])')?.remove();
    };
    apply();
    const mq = matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme, fontScale, reducedMotion, highContrast]);
  return reducedMotion;
}

/** Recuerda la última sección explorada para "Continúa explorando". */
function useTrackExploration() {
  const { pathname, search } = useLocation();
  const setLast = useLibrary((s) => s.setLastExploration);
  useEffect(() => {
    if (pathname === '/' || pathname.startsWith('/ajustes') || pathname.startsWith('/biblioteca')) return;
    const t = setTimeout(() => setLast(pathname + search, useTime.getState().year), 400);
    return () => clearTimeout(t);
  }, [pathname, search, setLast]);
}

function NavGroup({ title, items, onNavigate }: { title?: string; items: NavItem[]; onNavigate?: () => void }) {
  return (
    <div className="mb-5">
      {title && <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">{title}</div>}
      <ul className="space-y-0.5">
        {items.map((it) => (
          <li key={it.to}>
            <NavLink
              to={it.to}
              end={it.to === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                cx(
                  'flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] transition',
                  isActive ? 'bg-surface-2 font-semibold text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon name={it.icon} size={18} className={isActive ? 'text-gold' : undefined} />
                  {it.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Logo() {
  // Id único: si dos logos comparten id, el degradado del que está oculto deja al otro sin trazo.
  const gid = `logo-${useId().replace(/:/g, '')}`;
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="TimeAtlas, inicio">
      <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#e9c98a" />
            <stop offset="1" stopColor="#a8843f" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="28" fill="none" stroke={`url(#${gid})`} strokeWidth="4" />
        <ellipse cx="32" cy="32" rx="12" ry="28" fill="none" stroke={`url(#${gid})`} strokeWidth="3" />
        <path d="M6 32h52" stroke={`url(#${gid})`} strokeWidth="3" />
        <path d="M32 18v14l9 6" stroke="var(--text)" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>
      <span className="font-display text-[17px] font-bold tracking-[0.28em] text-ink">TIMEATLAS</span>
    </Link>
  );
}

export function PageFallback() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-muted">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-gold" /> Cargando…
      </div>
    </div>
  );
}

export function AppShell() {
  const reducedMotion = useApplyPrefs();
  useTrackExploration();
  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { theme, setTheme } = usePrefs();
  const location = useLocation();
  const fullBleed = location.pathname.startsWith('/atlas') || location.pathname.startsWith('/globo');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => setMoreOpen(false), [location.pathname]);

  const effective = resolveTheme(theme);
  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <a href="#main" onClick={(e) => { e.preventDefault(); const m = document.getElementById('main'); m?.setAttribute('tabindex', '-1'); m?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-white">
        Saltar al contenido
      </a>
      <div className="ambient min-h-dvh lg:pl-64">
        {/* Barra lateral (escritorio) */}
        <aside className="glass fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-y-0 border-l-0 px-3 py-5 lg:flex" aria-label="Navegación principal">
          <div className="mb-6 px-3"><Logo /></div>
          <nav className="no-scrollbar flex-1 overflow-y-auto">
            <NavGroup items={NAV_PRIMARY} />
            <NavGroup title="Biblioteca histórica" items={NAV_LIBRARY} />
            <NavGroup title="Tu espacio" items={NAV_ME} />
          </nav>
          <p className="px-3 text-[11px] leading-snug text-faint">Explora el pasado. Comprende el presente.</p>
        </aside>

        {/* Barra superior */}
        <header className="glass sticky top-0 z-30 flex h-14 items-center gap-2 border-x-0 border-t-0 px-3 sm:px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <div className="lg:hidden"><Logo /></div>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="ml-auto flex h-10 min-w-0 items-center gap-2 rounded-full border border-line bg-surface-2 px-3 text-sm text-muted transition hover:text-ink sm:w-80 lg:ml-0"
            aria-label="Abrir buscador universal"
          >
            <Icon name="search" size={17} />
            <span className="hidden truncate sm:inline">Buscar en la historia…</span>
            <kbd className="ml-auto hidden rounded-md border border-line px-1.5 text-[11px] text-faint sm:block">⌘K</kbd>
          </button>
          <div className="flex items-center gap-1 lg:ml-auto">
            <IconButton
              icon={effective === 'dark' ? 'sun' : 'moon'}
              label={effective === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              onClick={() => setTheme(effective === 'dark' ? 'light' : 'dark')}
            />
            <Link to="/biblioteca" aria-label="Mi biblioteca y perfil local" title="Mi biblioteca y perfil local" className="grid h-10 w-10 place-items-center rounded-full bg-gold-soft text-gold transition hover:brightness-110">
              <Icon name="user" size={19} />
            </Link>
          </div>
        </header>

        <main id="main" tabIndex={-1} className={cx('focus:outline-none', fullBleed ? '' : 'mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:pb-16 lg:pt-10')}>
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>

        {/* Barra inferior (móvil y tableta) */}
        <nav className="glass safe-bottom fixed inset-x-0 bottom-0 z-40 flex border-x-0 border-b-0 px-2 pt-1.5 lg:hidden" aria-label="Navegación inferior">
          {NAV_MOBILE.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.to === '/'}
              className={({ isActive }) => cx('flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-medium', isActive ? 'text-gold' : 'text-muted')}
            >
              <Icon name={it.icon} size={22} />
              {it.label}
            </NavLink>
          ))}
          <button type="button" onClick={() => setMoreOpen(true)} aria-expanded={moreOpen} className="flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-medium text-muted">
            <Icon name="menu" size={22} />
            Más
          </button>
        </nav>

        {moreOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm lg:hidden" onClick={() => setMoreOpen(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Más secciones"
              className="glass safe-bottom absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[28px] px-4 pt-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line-strong" aria-hidden />
              <div className="mb-2 flex items-center justify-between">
                <span className="font-semibold text-ink">Todas las secciones</span>
                <IconButton icon="x" label="Cerrar" onClick={() => setMoreOpen(false)} />
              </div>
              <NavGroup items={NAV_PRIMARY} onNavigate={() => setMoreOpen(false)} />
              <NavGroup title="Biblioteca histórica" items={NAV_LIBRARY} onNavigate={() => setMoreOpen(false)} />
              <NavGroup title="Tu espacio" items={NAV_ME} onNavigate={() => setMoreOpen(false)} />
            </div>
          </div>
        )}
      </div>
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Toaster />
      <PwaPrompt />
      <ScrollRestoration />
    </MotionConfig>
  );
}
