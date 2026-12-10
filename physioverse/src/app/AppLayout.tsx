import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon } from '@/design-system/Icon';
import { IconButton } from '@/design-system/components';
import { MODULES, MOBILE_TABS, SECONDARY } from './navigation';
import { CommandPalette } from './CommandPalette';
import { useSettings } from '@/stores/settingsStore';
import { useT } from '@/i18n';

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5 px-2">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent-2 text-accent-fg shadow-sm">
        <span className="text-lg font-bold leading-none">Ω</span>
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight">PHYSIOVERSE</span>
        <span className="block text-[10.5px] text-fg-3">Universo de fisioterapia</span>
        <span className="sr-only"> (inicio)</span>
      </span>
    </Link>
  );
}

function NavItem({ to, icon, label, onClick }: { to: string; icon: string; label: string; onClick?: () => void }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        `flex min-h-10 items-center gap-3 rounded-xl px-3 text-[13.5px] font-medium transition ${isActive ? 'bg-accent-soft text-accent' : 'text-fg-2 hover:bg-surface-2 hover:text-fg'}`
      }
    >
      <Icon name={icon} size={18} />
      <span className="truncate">{label}</span>
    </NavLink>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const t = useT();
  return (
    <nav aria-label="Navegación principal" className="flex h-full flex-col gap-1 overflow-y-auto p-3">
      <div className="mb-3 pt-1"><Brand /></div>
      <NavItem to="/" icon="home" label="Inicio" onClick={onNavigate} />
      <p className="eyebrow mt-4 mb-1 px-3">Módulos</p>
      {MODULES.map((m) => <NavItem key={m.id} to={m.path} icon={m.icon} label={m.short} onClick={onNavigate} />)}
      <p className="eyebrow mt-4 mb-1 px-3">Personal</p>
      {SECONDARY.map((s) => <NavItem key={s.path} to={s.path} icon={s.icon} label={s.title} onClick={onNavigate} />)}
      <div className="mt-auto px-3 pt-6 text-[11px] leading-snug text-fg-3">
        {t('disclaimer.short')}
      </div>
    </nav>
  );
}

export function AppLayout() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const loc = useLocation();
  const update = useSettings((s) => s.update);
  const theme = useSettings((s) => s.settings.theme);
  const immersive = /^\/(atlas)(\/|$)/.test(loc.pathname);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen((o) => !o); }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); setPaletteOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { setDrawer(false); }, [loc.pathname]);
  useEffect(() => { if (!immersive) window.scrollTo(0, 0); }, [loc.pathname, immersive]);

  const isDark = theme === 'dark' || (theme === 'system' && typeof matchMedia !== 'undefined' && !matchMedia('(prefers-color-scheme: light)').matches);

  return (
    <div className="flex min-h-full">
      <a href="#contenido" className="sr-only-focusable fixed left-3 top-3 z-50 rounded-full bg-accent px-4 py-2 text-accent-fg">Saltar al contenido</a>
      <aside className="no-print sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-line bg-bg-2/60 backdrop-blur lg:block">
        <Sidebar />
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <button className="absolute inset-0 bg-black/40" aria-label="Cerrar menú" onClick={() => setDrawer(false)} />
          <div className="glass absolute inset-y-0 left-0 w-72 animate-in safe-top"><Sidebar onNavigate={() => setDrawer(false)} /></div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print glass safe-top sticky top-0 z-30 flex h-14 items-center gap-2 border-x-0 border-t-0 px-3 sm:px-5">
          <IconButton icon="menu" label="Abrir menú" className="lg:hidden" onClick={() => setDrawer(true)} />
          <div className="lg:hidden"><Brand /></div>
          <button
            onClick={() => setPaletteOpen(true)}
            className="ml-auto flex h-10 min-w-0 items-center gap-2 rounded-full border border-line bg-surface-2 px-3.5 text-[13px] text-fg-3 transition hover:border-line-strong sm:w-80 lg:ml-0"
          >
            <span className="sr-only sm:hidden">Búsqueda universal</span>
            <Icon name="search" size={16} />
            <span className="hidden truncate sm:inline">Buscar músculos, lesiones, ejercicios…</span>
            <kbd className="ml-auto hidden rounded-md border border-line px-1.5 text-[11px] sm:inline">⌘K</kbd>
          </button>
          <div className="ml-auto hidden items-center gap-1 sm:flex">
            <IconButton icon={isDark ? 'sun' : 'moon'} label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} onClick={() => update({ theme: isDark ? 'light' : 'dark' })} data-theme-pref={theme} />
            <Link to="/tutor" className="grid size-11 place-items-center rounded-full text-fg-2 hover:bg-surface-2 hover:text-fg" aria-label="Tutor local" title="Tutor local"><Icon name="tutor" /></Link>
          </div>
        </header>

        <main id="contenido" className={immersive ? 'flex min-h-0 flex-1 flex-col' : 'mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-6 sm:px-6 lg:pb-12'}>
          <Suspense fallback={<div className="grid flex-1 place-items-center p-10 text-sm text-fg-3" role="status">Cargando…</div>}>
            <Outlet />
          </Suspense>
        </main>

        <nav aria-label="Navegación rápida" className="no-print glass safe-bottom fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-x-0 border-b-0 lg:hidden">
          {MOBILE_TABS.map((t) => (
            <NavLink key={t.path} to={t.path} end={t.path === '/'} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium ${isActive ? 'text-accent' : 'text-fg-3'}`}>
              <Icon name={t.icon} size={21} />
              {t.title}
            </NavLink>
          ))}
          <button onClick={() => setDrawer(true)} className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium text-fg-3">
            <Icon name="grid" size={21} />
            Más
          </button>
        </nav>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
