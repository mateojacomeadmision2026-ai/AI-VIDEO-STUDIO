import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { useRoute } from './lib/router';
import { useUser } from './lib/store';
import { Icon } from './components/Icon';
import { ToastHost } from './components/ui';
import { UpdateBanner } from './components/UpdateBanner';
import { Home } from './pages/Home';
import { Atlas } from './pages/Atlas';
import { MusclePage } from './pages/MusclePage';
import { Labs } from './pages/Labs';
import { MovementLab } from './labs/MovementLab';
import { DissectionLab } from './labs/DissectionLab';
import { SarcomereLab } from './labs/SarcomereLab';
import { InnervationLab } from './labs/InnervationLab';
import { ContractionLab } from './labs/ContractionLab';
import { LeverLab } from './labs/LeverLab';
import { Lessons, LessonPage } from './pages/Lessons';
import { Glossary } from './pages/Glossary';
import { Review } from './pages/Review';
import { Tutor } from './pages/Tutor';
import { Study } from './pages/Study';
import { Settings } from './pages/Settings';
import { Sources } from './pages/Sources';
import { Coverage } from './pages/Coverage';
import { SearchPage } from './pages/SearchPage';
import { More } from './pages/More';

const Atlas3D = lazy(() => import('./pages/Atlas3D'));

const NAV: { group: string; items: { href: string; label: string; icon: string; match: string }[] }[] = [
  { group: 'Explorar', items: [
    { href: '/', label: 'Inicio', icon: 'home', match: '' },
    { href: '/atlas', label: 'Atlas 2D y fichas', icon: 'atlas', match: 'atlas' },
    { href: '/atlas3d', label: 'Atlas 3D', icon: 'cube', match: 'atlas3d' },
    { href: '/labs', label: 'Laboratorios', icon: 'flask', match: 'labs' },
    { href: '/lecciones', label: 'Lecciones', icon: 'book', match: 'lecciones' },
    { href: '/glosario', label: 'Glosario', icon: 'glossary', match: 'glosario' },
  ] },
  { group: 'Aprender', items: [
    { href: '/repaso', label: 'Repaso y casos', icon: 'cards', match: 'repaso' },
    { href: '/tutor', label: 'Tutor offline', icon: 'chat', match: 'tutor' },
    { href: '/estudio', label: 'Mi estudio', icon: 'note', match: 'estudio' },
  ] },
  { group: 'App', items: [
    { href: '/buscar', label: 'Buscar', icon: 'search', match: 'buscar' },
    { href: '/ajustes', label: 'Ajustes y datos', icon: 'settings', match: 'ajustes' },
    { href: '/fuentes', label: 'Fuentes y licencias', icon: 'shield', match: 'fuentes' },
    { href: '/cobertura', label: 'Cobertura y validación', icon: 'chart', match: 'cobertura' },
  ] },
];
const TABS = [
  { href: '/', label: 'Inicio', icon: 'home', match: [''] },
  { href: '/atlas', label: 'Atlas', icon: 'atlas', match: ['atlas', 'musculo', 'atlas3d'] },
  { href: '/labs', label: 'Labs', icon: 'flask', match: ['labs'] },
  { href: '/repaso', label: 'Repaso', icon: 'cards', match: ['repaso'] },
  { href: '/mas', label: 'Más', icon: 'more', match: ['mas', 'lecciones', 'glosario', 'tutor', 'estudio', 'buscar', 'ajustes', 'fuentes', 'cobertura'] },
];

function useApplySettings() {
  const { settings } = useUser();
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', settings.theme);
    root.style.setProperty('--scale', String(settings.textScale));
    root.classList.toggle('reduce-motion', settings.reduceMotion);
    const dark = settings.theme === 'dark' || (settings.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#000000' : '#f2f2f7');
  }, [settings]);
}

export function App() {
  const route = useRoute();
  useApplySettings();
  const [first = '', second] = route.path;
  useEffect(() => { window.scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); }, [first, second]);

  let page: ReactNode;
  switch (first) {
    case '': page = <Home />; break;
    case 'atlas': page = <Atlas regionId={second} />; break;
    case 'musculo': page = <MusclePage id={second} />; break;
    case 'atlas3d': page = <Suspense fallback={<p className="muted" role="status">Cargando módulo 3D…</p>}><Atlas3D /></Suspense>; break;
    case 'labs':
      page = second === 'movimientos' ? <MovementLab query={route.query} /> : second === 'diseccion' ? <DissectionLab /> : second === 'sarcomero' ? <SarcomereLab /> : second === 'inervacion' ? <InnervationLab query={route.query} /> : second === 'contraccion' ? <ContractionLab /> : second === 'palanca' ? <LeverLab /> : <Labs />;
      break;
    case 'lecciones': page = second ? <LessonPage id={second} /> : <Lessons />; break;
    case 'glosario': page = <Glossary focus={route.query.get('t') ?? undefined} />; break;
    case 'repaso': page = <Review tab={second} query={route.query} />; break;
    case 'tutor': page = <Tutor />; break;
    case 'estudio': page = <Study />; break;
    case 'ajustes': page = <Settings />; break;
    case 'fuentes': page = <Sources />; break;
    case 'cobertura': page = <Coverage />; break;
    case 'buscar': page = <SearchPage q={route.query.get('q') ?? ''} />; break;
    case 'mas': page = <More />; break;
    default: page = <div className="card"><h1 className="large">Página no encontrada</h1><a className="btn" href="#/">Volver al inicio</a></div>;
  }
  const isCur = (m: string) => (m === '' ? first === '' : first === m || (m === 'atlas' && first === 'musculo'));
  return (
    <div className="shell">
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Saltar al contenido</a>
      <aside className="sidebar">
        <div className="brand"><img src="./icons/icon.svg" width={30} height={30} alt="" /> MyoLab</div>
        <nav aria-label="Navegación principal">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="navgroup">{g.group}</div>
              {g.items.map((it) => <a key={it.href} href={`#${it.href}`} aria-current={isCur(it.match) ? 'page' : undefined}><Icon name={it.icon} size={20} />{it.label}</a>)}
            </div>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar no-print">
          {first !== '' && <button className="iconbtn" onClick={() => history.back()} aria-label="Atrás"><Icon name="back" /></button>}
          <span className="title">MyoLab</span>
          <a className="iconbtn" href="#/buscar" aria-label="Buscar"><Icon name="search" /></a>
        </header>
        <UpdateBanner />
        <main id="main" tabIndex={-1} className="content" style={{ outline: 'none' }}>{page}</main>
      </div>
      <nav className="tabbar no-print" aria-label="Pestañas">
        {TABS.map((t) => <a key={t.href} href={`#${t.href}`} aria-current={t.match.includes(first) ? 'page' : undefined}><Icon name={t.icon} size={24} />{t.label}</a>)}
      </nav>
      <ToastHost />
    </div>
  );
}
