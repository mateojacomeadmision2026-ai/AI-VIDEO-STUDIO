import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useRoute, navigate } from './lib/router';
import { Icon } from './components/Icon';
import { Empty } from './components/common';
import { AtlasPage } from './pages/AtlasPage';
import { Atlas3DPage } from './pages/Atlas3DPage';
import { BlockPage, CranialListPage, FichaPage, FichasPage, PlexusPage, SpinalListPage, TractsPage } from './pages/FichaPages';
import { LabPage, LabsPage } from './pages/LabsPage';
import { CasePage, CasesPage, FlashcardsPage, GlossaryPage, IdentifyPage, LessonPage, LessonsPage, QuizPage } from './pages/LearnPages';
import { CoveragePage, FavoritesPage, HomePage, NotesPage, PrintPage, ProgressPage, SearchPage, SettingsPage, SourcesPage, TutorPage } from './pages/MiscPages';
import { UpdateBanner } from './components/UpdateBanner';

const NAV: { group: string; items: { to: string; label: string; icon: string; match: string[] }[] }[] = [
  { group: '', items: [{ to: '#/', label: 'Inicio', icon: 'home', match: [''] }, { to: '#/buscar', label: 'Buscar', icon: 'search', match: ['buscar'] }] },
  {
    group: 'Explorar',
    items: [
      { to: '#/atlas', label: 'Atlas 2D', icon: 'atlas', match: ['atlas'] },
      { to: '#/atlas3d', label: 'Atlas 3D', icon: 'cube', match: ['atlas3d'] },
      { to: '#/fichas', label: 'Fichas', icon: 'list', match: ['fichas', 'ficha'] },
      { to: '#/periferico', label: 'Nervios y plexos', icon: 'nerve', match: ['periferico', 'pares', 'espinales', 'plexos'] },
      { to: '#/vias', label: 'Vías', icon: 'layers', match: ['vias'] },
    ],
  },
  {
    group: 'Aprender',
    items: [
      { to: '#/lecciones', label: 'Lecciones', icon: 'book', match: ['lecciones', 'leccion'] },
      { to: '#/labs', label: 'Laboratorios', icon: 'flask', match: ['labs', 'lab'] },
      { to: '#/flashcards', label: 'Flashcards', icon: 'cards', match: ['flashcards'] },
      { to: '#/quiz', label: 'Preguntas', icon: 'quiz', match: ['quiz'] },
      { to: '#/identificar', label: 'Identificación', icon: 'target', match: ['identificar'] },
      { to: '#/casos', label: 'Casos', icon: 'case', match: ['casos', 'caso'] },
      { to: '#/glosario', label: 'Glosario', icon: 'glossary', match: ['glosario'] },
      { to: '#/tutor', label: 'Tutor', icon: 'tutor', match: ['tutor'] },
    ],
  },
  {
    group: 'Mi estudio',
    items: [
      { to: '#/notas', label: 'Notas', icon: 'note', match: ['notas'] },
      { to: '#/favoritos', label: 'Favoritos', icon: 'star', match: ['favoritos'] },
      { to: '#/progreso', label: 'Progreso', icon: 'chart', match: ['progreso', 'imprimir'] },
      { to: '#/ajustes', label: 'Ajustes', icon: 'settings', match: ['ajustes'] },
      { to: '#/fuentes', label: 'Fuentes y licencias', icon: 'source', match: ['fuentes'] },
      { to: '#/cobertura', label: 'Cobertura', icon: 'check', match: ['cobertura'] },
    ],
  },
];

const TABS = [
  { to: '#/', label: 'Inicio', icon: 'home', match: [''] },
  { to: '#/atlas', label: 'Atlas', icon: 'atlas', match: ['atlas', 'atlas3d', 'fichas', 'ficha'] },
  { to: '#/lecciones', label: 'Aprender', icon: 'book', match: ['lecciones', 'leccion', 'flashcards', 'quiz', 'casos', 'caso', 'identificar'] },
  { to: '#/labs', label: 'Labs', icon: 'flask', match: ['labs', 'lab'] },
  { to: '#/mas', label: 'Más', icon: 'more', match: ['mas', 'notas', 'favoritos', 'progreso', 'ajustes', 'fuentes', 'cobertura', 'glosario', 'tutor', 'buscar', 'periferico', 'pares', 'espinales', 'plexos', 'vias', 'imprimir', 'central', 'autonomo', 'proteccion', 'sentidos', 'micro'] },
];

function MorePage() {
  return (
    <div>
      <h1>Más</h1>
      {NAV.slice(1).map((g) => (
        <section key={g.group} className="card" style={{ marginBottom: 12 }}>
          <h2 className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>{g.group}</h2>
          <ul className="list">
            {g.items.map((i) => (
              <li key={i.to}><a href={i.to}><Icon name={i.icon} /> <span className="li-main">{i.label}</span><Icon name="chevron" /></a></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function render(path: string[], query: URLSearchParams): { node: ReactNode; title: string; wide?: boolean } {
  const [a = '', b = ''] = path;
  switch (a) {
    case '': return { node: <HomePage />, title: 'Inicio' };
    case 'buscar': return { node: <SearchPage q={query.get('q') ?? ''} />, title: 'Buscar' };
    case 'atlas': return { node: <AtlasPage />, title: 'Atlas 2D', wide: true };
    case 'atlas3d': return { node: <Atlas3DPage />, title: 'Atlas 3D', wide: true };
    case 'fichas': return { node: <FichasPage />, title: 'Fichas' };
    case 'ficha': return { node: <FichaPage id={b} />, title: 'Ficha' };
    case 'pares': return { node: <CranialListPage />, title: 'Pares craneales', wide: true };
    case 'espinales': return { node: <SpinalListPage />, title: 'Nervios espinales', wide: true };
    case 'plexos': return { node: <PlexusPage />, title: 'Plexos', wide: true };
    case 'vias': return { node: <TractsPage />, title: 'Vías' };
    case 'central': return { node: <BlockPage block="central" title="Sistema nervioso central" sub="Encéfalo, hemisferios, lóbulos, corteza, sustancia blanca, núcleos basales, límbico, diencéfalo, cerebelo, tronco y médula." extra={[{ label: 'Atlas 2D', to: '#/atlas' }, { label: 'Atlas 3D', to: '#/atlas3d' }]} />, title: 'Sistema central' };
    case 'periferico': return { node: <BlockPage block="periferico" title="Sistema nervioso periférico" sub="Pares craneales, nervios espinales, plexos y territorios." extra={[{ label: '12 pares craneales', to: '#/pares' }, { label: '31 pares espinales', to: '#/espinales' }, { label: 'Plexos', to: '#/plexos' }, { label: 'Laboratorio de pares', to: '#/lab/pares' }]} />, title: 'Sistema periférico' };
    case 'autonomo': return { node: <BlockPage block="autonomo" title="Sistema nervioso autónomo" sub="Simpático, parasimpático y entérico." />, title: 'Autónomo' };
    case 'proteccion': return { node: <BlockPage block="proteccion" title="Protección y vascularización" sub="Meninges, ventrículos, LCR, barrera hematoencefálica y vasos." extra={[{ label: 'Laboratorio de LCR', to: '#/lab/lcr' }]} />, title: 'Protección' };
    case 'sentidos': return { node: <BlockPage block="sentidos" title="Sentidos" sub="Visión, audición, equilibrio, olfato, gusto y sensibilidad somática." />, title: 'Sentidos' };
    case 'micro': return { node: <><BlockPage block="micro" title="Microanatomía y fisiología" sub="Neuronas, glía, mielina, potenciales, sinapsis, reflejos, plasticidad, memoria y desarrollo." /><div style={{ marginTop: 16 }} /><BlockPage block="clinica" title="Correlaciones clínicas" sub="Ictus, epilepsia y enfermedades neurodegenerativas (contenido educativo)." /></>, title: 'Microanatomía' };
    case 'lecciones': return { node: <LessonsPage />, title: 'Lecciones' };
    case 'leccion': return { node: <LessonPage id={b} />, title: 'Lección' };
    case 'labs': return { node: <LabsPage />, title: 'Laboratorios' };
    case 'lab': return { node: <LabPage id={b} />, title: 'Laboratorio', wide: true };
    case 'flashcards': return { node: <FlashcardsPage />, title: 'Flashcards' };
    case 'quiz': return { node: <QuizPage block={query.get('block') ?? undefined} />, title: 'Preguntas' };
    case 'identificar': return { node: <IdentifyPage />, title: 'Identificación', wide: true };
    case 'casos': return { node: <CasesPage />, title: 'Casos' };
    case 'caso': return { node: <CasePage id={b} />, title: 'Caso' };
    case 'glosario': return { node: <GlossaryPage term={query.get('t') ?? undefined} />, title: 'Glosario' };
    case 'tutor': return { node: <TutorPage id={query.get('id') ?? undefined} />, title: 'Tutor' };
    case 'notas': return { node: <NotesPage />, title: 'Notas' };
    case 'favoritos': return { node: <FavoritesPage />, title: 'Favoritos' };
    case 'progreso': return { node: <ProgressPage />, title: 'Progreso' };
    case 'ajustes': return { node: <SettingsPage />, title: 'Ajustes' };
    case 'fuentes': return { node: <SourcesPage />, title: 'Fuentes' };
    case 'cobertura': return { node: <CoveragePage />, title: 'Cobertura', wide: true };
    case 'imprimir': return { node: <PrintPage />, title: 'Imprimir' };
    case 'mas': return { node: <MorePage />, title: 'Más' };
    default: return { node: <Empty>Página no encontrada. <a href="#/">Volver al inicio</a></Empty>, title: 'No encontrada' };
  }
}

const icon = `${import.meta.env.BASE_URL}icons/icon-192.png`;

export function App() {
  const route = useRoute();
  const { node, title, wide } = render(route.path, route.query);
  const key = route.path[0] ?? '';
  const mainRef = useRef<HTMLElement>(null);
  const [q, setQ] = useState('');
  useEffect(() => {
    document.title = `${title} · NeuroLab`;
    window.scrollTo(0, 0);
  }, [route.raw, title]);
  const isCurrent = (match: string[]) => match.includes(key);
  return (
    <div className="app">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>Saltar al contenido</a>
      <nav className="sidebar" aria-label="Navegación principal">
        <a className="brand" href="#/"><img src={icon} alt="" /> NeuroLab</a>
        {NAV.map((g, gi) => (
          <div key={gi} role="group" aria-label={g.group || 'General'}>
            {g.group ? <div className="group">{g.group}</div> : null}
            {g.items.map((i) => (
              <a key={i.to} href={i.to} aria-current={isCurrent(i.match) ? 'page' : undefined}>
                <Icon name={i.icon} size={20} /> {i.label}
              </a>
            ))}
          </div>
        ))}
      </nav>
      <div className="main">
        <header className="header">
          <a className="brand" href="#/"><img src={icon} alt="" /> NeuroLab</a>
          <span className="spacer" />
          <form role="search" onSubmit={(e) => { e.preventDefault(); navigate('#/buscar?q=' + encodeURIComponent(q)); }} style={{ display: 'flex', gap: 6, maxWidth: 420, width: '100%', justifyContent: 'flex-end' }}>
            <input type="search" placeholder="Buscar estructuras, nervios, vías…" aria-label="Buscar" value={q} onChange={(e) => setQ(e.target.value)} style={{ minHeight: 38, padding: '6px 12px' }} />
            <button className="btn small icon" type="submit" aria-label="Buscar"><Icon name="search" size={18} /></button>
          </form>
        </header>
        <UpdateBanner />
        <main id="main" ref={mainRef} tabIndex={-1} className={`content fade-in ${wide ? 'wide' : ''}`} key={route.raw.split('?')[0]} style={{ outline: 'none' }}>
          {node}
        </main>
      </div>
      <nav className="tabbar" aria-label="Pestañas">
        {TABS.map((t) => (
          <a key={t.to} href={t.to} aria-current={isCurrent(t.match) ? 'page' : undefined}>
            <Icon name={t.icon} /> {t.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
