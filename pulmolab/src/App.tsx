import { useEffect, useRef, type ReactNode } from 'react';
import { useRoute } from './router';
import { Icon } from './components/Icon';
import { UpdateBanner } from './components/UpdateBanner';
import { useUser } from './store';
import { getFicha, LECCIONES, CASOS, LAB_LABEL } from './content';
import { HomePage } from './pages/Home';
import { AtlasPage } from './pages/Atlas';
import { FichasPage, FichaPage } from './pages/Fichas';
import { LearnHub, LessonsPage, LessonPage } from './pages/Lessons';
import { FlashcardsPage } from './pages/Flashcards';
import { QuizPage } from './pages/Quiz';
import { IdentifyPage } from './pages/Identify';
import { CasesPage, CasePage } from './pages/Cases';
import { GlossaryPage } from './pages/Glossary';
import { TutorPage } from './pages/Tutor';
import { LabsPage, LabPage } from './pages/Labs';
import { ProgressPage, PrintPage } from './pages/Progress';
import { AboutPage } from './pages/About';
import { SettingsPage } from './pages/Settings';
import { SearchPage } from './pages/Search';
import { MorePage } from './pages/More';

const NAV: { href: string; label: string; icon: string; match: string[] }[] = [
  { href: '#/', label: 'Inicio', icon: 'home', match: [''] },
  { href: '#/atlas', label: 'Atlas', icon: 'atlas', match: ['atlas'] },
  { href: '#/fichas', label: 'Fichas', icon: 'cards', match: ['fichas', 'ficha'] },
  { href: '#/lecciones', label: 'Lecciones', icon: 'book', match: ['lecciones', 'leccion'] },
  { href: '#/labs', label: 'Laboratorios', icon: 'flask', match: ['labs', 'lab'] },
  { href: '#/aprender', label: 'Practicar', icon: 'quiz', match: ['aprender', 'flashcards', 'quiz', 'identificar', 'casos', 'caso'] },
  { href: '#/tutor', label: 'Tutor', icon: 'tutor', match: ['tutor'] },
  { href: '#/glosario', label: 'Glosario', icon: 'glossary', match: ['glosario'] },
];
const NAV2 = [
  { href: '#/progreso', label: 'Mi progreso', icon: 'chart', match: ['progreso', 'imprimir'] },
  { href: '#/ajustes', label: 'Ajustes', icon: 'settings', match: ['ajustes'] },
  { href: '#/acerca', label: 'Fuentes y validación', icon: 'info', match: ['acerca'] },
];
const TABS = [
  { href: '#/', label: 'Inicio', icon: 'home', match: [''] },
  { href: '#/atlas', label: 'Atlas', icon: 'atlas', match: ['atlas'] },
  { href: '#/aprender', label: 'Aprender', icon: 'book', match: ['aprender', 'lecciones', 'leccion', 'flashcards', 'quiz', 'identificar', 'casos', 'caso', 'tutor', 'glosario'] },
  { href: '#/labs', label: 'Labs', icon: 'flask', match: ['labs', 'lab'] },
  { href: '#/mas', label: 'Más', icon: 'more', match: ['mas', 'fichas', 'ficha', 'progreso', 'ajustes', 'acerca', 'imprimir', 'buscar'] },
];

function titleFor(path: string[]): string {
  const [a, b] = path;
  switch (a) {
    case undefined: return 'PulmoLab';
    case 'atlas': return 'Atlas';
    case 'fichas': return 'Fichas';
    case 'ficha': return getFicha(b)?.nombre ?? 'Ficha';
    case 'aprender': return 'Practicar y aprender';
    case 'lecciones': return 'Lecciones';
    case 'leccion': return LECCIONES.find((l) => l.id === b)?.titulo ?? 'Lección';
    case 'flashcards': return 'Flashcards';
    case 'quiz': return 'Preguntas';
    case 'identificar': return 'Identificación visual';
    case 'casos': return 'Casos educativos';
    case 'caso': return CASOS.find((c) => c.id === b)?.titulo ?? 'Caso';
    case 'glosario': return 'Glosario';
    case 'tutor': return 'Tutor offline';
    case 'labs': return 'Laboratorios';
    case 'lab': return (LAB_LABEL as Record<string, string>)[b] ?? 'Laboratorio';
    case 'progreso': return 'Mi progreso';
    case 'imprimir': return 'Informe imprimible';
    case 'acerca': return 'Fuentes, licencias y validación';
    case 'ajustes': return 'Ajustes';
    case 'buscar': return 'Buscar';
    case 'mas': return 'Más';
    default: return 'No encontrado';
  }
}

function NotFound() {
  return <div className="card"><h2>Página no encontrada</h2><p><a href="#/">Volver al inicio</a></p></div>;
}

function Page({ path, query }: { path: string[]; query: URLSearchParams }): ReactNode {
  const [a, b] = path;
  switch (a) {
    case undefined: return <HomePage />;
    case 'atlas': return <AtlasPage query={query} />;
    case 'fichas': return <FichasPage query={query} />;
    case 'ficha': return <FichaPage id={b} />;
    case 'aprender': return <LearnHub />;
    case 'lecciones': return <LessonsPage />;
    case 'leccion': return <LessonPage id={b} />;
    case 'flashcards': return <FlashcardsPage />;
    case 'quiz': return <QuizPage query={query} />;
    case 'identificar': return <IdentifyPage />;
    case 'casos': return <CasesPage />;
    case 'caso': return <CasePage id={b} />;
    case 'glosario': return <GlossaryPage query={query} />;
    case 'tutor': return <TutorPage query={query} />;
    case 'labs': return <LabsPage />;
    case 'lab': return <LabPage id={b} />;
    case 'progreso': return <ProgressPage />;
    case 'imprimir': return <PrintPage />;
    case 'acerca': return <AboutPage query={query} />;
    case 'ajustes': return <SettingsPage />;
    case 'buscar': return <SearchPage query={query} />;
    case 'mas': return <MorePage />;
    default: return <NotFound />;
  }
}

export function App() {
  const { path, query, raw } = useRoute();
  const { storageError } = useUser();
  const section = path[0] ?? '';
  const title = titleFor(path);
  const mainRef = useRef<HTMLElement>(null);
  const deep = ['ficha', 'leccion', 'caso', 'lab', 'imprimir'].includes(section);

  useEffect(() => {
    document.title = section ? `${title} · PulmoLab` : 'PulmoLab — Anatomía pulmonar y ventilación';
    window.scrollTo({ top: 0 });
    // mover el foco al contenido principal tras navegar (lectores de pantalla)
    const h = document.getElementById('page-title');
    h?.focus({ preventScroll: true });
  }, [raw, title, section]);

  const current = (m: string[]) => (m.includes(section) ? 'page' : undefined);

  return (
    <div className="shell">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>Saltar al contenido</a>
      <nav className="sidebar" aria-label="Navegación principal">
        <a className="brand" href="#/"><img src="./icons/favicon.svg" alt="" />PulmoLab</a>
        {NAV.map((n) => (
          <a key={n.href} className="nav-item" href={n.href} aria-current={current(n.match)}><Icon name={n.icon} />{n.label}</a>
        ))}
        <div className="nav-sep" />
        {NAV2.map((n) => (
          <a key={n.href} className="nav-item" href={n.href} aria-current={current(n.match)}><Icon name={n.icon} />{n.label}</a>
        ))}
      </nav>
      <div className="main">
        <header className="topbar">
          {deep && <button className="icon-btn" onClick={() => history.back()} aria-label="Atrás"><Icon name="back" /></button>}
          <h1 id="page-title" tabIndex={-1}>{title}</h1>
          <a className="icon-btn" href="#/buscar" aria-label="Buscar"><Icon name="search" /></a>
        </header>
        <UpdateBanner />
        <main id="main" ref={mainRef} tabIndex={-1} className="content">
          {storageError && <div className="notice" role="alert" style={{ marginBottom: 14 }}><strong>Almacenamiento: </strong>{storageError}</div>}
          <Page path={path} query={query} />
        </main>
      </div>
      <nav className="tabbar" aria-label="Pestañas">
        {TABS.map((t) => (
          <a key={t.href} className="tab" href={t.href} aria-current={current(t.match)}><Icon name={t.icon} />{t.label}</a>
        ))}
      </nav>
    </div>
  );
}
