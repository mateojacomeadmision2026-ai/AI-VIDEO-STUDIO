import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { civilizationsAt, db, discoveryOfDay, eventsInWindow, getEntity, nearestEvent, search } from '@/data/repository';
import { CATEGORY_COLORS, ENTITY_LABELS, entityPath } from '@/domain/model/labels';
import { astroFromBC, autoContextSpan, formatRange, formatYear } from '@/domain/time/dates';
import { useTime } from '@/store/time';
import { useLibrary } from '@/store/library';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Card, Chip, SectionHeader } from '@/components/ui/primitives';
import { CertaintyBadge } from '@/components/history/CertaintyBadge';
import { CivilizationCard } from '@/components/history/Cards';
import { ENTITY_ICONS } from '@/components/history/EntityLink';
import { WorldMiniMap } from '@/components/history/WorldMiniMap';
import { TimeMachine } from '@/features/timeline/TimeMachine';

const EPOCHS: { label: string; year: number }[] = [
  { label: '9500 a. C.', year: astroFromBC(9500) },
  { label: '2500 a. C.', year: astroFromBC(2500) },
  { label: '500 a. C.', year: astroFromBC(500) },
  { label: '117 d. C.', year: 117 },
  { label: '800', year: 800 },
  { label: '1325', year: 1325 },
  { label: '1492', year: 1492 },
  { label: '1822', year: 1822 },
  { label: '1914', year: 1914 },
  { label: '1969', year: 1969 },
];

const FEATURED = ['egipto', 'han', 'aksum', 'maya', 'inca', 'caranqui'];

const MODULES: { to: string; icon: IconName; title: string; text: string }[] = [
  { to: '/atlas', icon: 'map', title: 'Atlas temporal', text: 'El mundo, año por año.' },
  { to: '/globo', icon: 'globe', title: 'Globo 3D', text: 'Gira la Tierra y explora.' },
  { to: '/cronologia', icon: 'clock', title: 'Cronología', text: 'De 10 000 a. C. a hoy.' },
  { to: '/comparar', icon: 'columns', title: 'Comparar', text: 'Épocas y regiones en paralelo.' },
  { to: '/america-latina', icon: 'compass', title: 'Ecuador y América Latina', text: 'Del Formativo a la República.' },
  { to: '/aprender', icon: 'cap', title: 'Aprender', text: 'Desafíos y cuestionarios.' },
];

function HeroSearch() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const results = useMemo(() => search(q, 6), [q]);
  return (
    <div className="relative mx-auto mt-6 max-w-xl">
      <div className="glass flex h-14 items-center gap-3 rounded-full px-5 shadow-card">
        <Icon name="search" className="text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) navigate(entityPath(results[0].type, results[0].id)); }}
          placeholder="Busca una civilización, un personaje o un lugar"
          aria-label="Buscador universal"
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink placeholder:text-faint focus:outline-none"
        />
      </div>
      {q.length >= 2 && (
        <ul className="card absolute inset-x-0 z-20 mt-2 overflow-hidden p-1.5 text-left">
          {results.length === 0 && <li className="px-4 py-3 text-sm text-muted">Sin resultados para «{q}».</li>}
          {results.map((r) => (
            <li key={`${r.type}:${r.id}`}>
              <Link to={entityPath(r.type, r.id)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-2">
                <Icon name={ENTITY_ICONS[r.type]} size={16} className="text-gold" />
                <span className="min-w-0 flex-1 truncate text-ink">{r.title}</span>
                <span className="text-xs text-faint">{ENTITY_LABELS[r.type]}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EpochExplorer() {
  const year = useTime((s) => s.year);
  const setYear = useTime((s) => s.setYear);
  const span = autoContextSpan(year);
  const headline = useMemo(() => nearestEvent(year), [year]);
  const civs = useMemo(() => civilizationsAt(year), [year]);
  const events = useMemo(() => eventsInWindow(year, span), [year, span]);
  const points = [
    ...civs.map((c) => ({ id: `c-${c.id}`, lat: c.center.lat, lng: c.center.lng, color: c.color })),
    ...events.filter((e) => e.location).map((e) => ({ id: `e-${e.id}`, lat: e.location!.lat, lng: e.location!.lng, color: CATEGORY_COLORS[e.categories[0]!] })),
  ];
  return (
    <section aria-labelledby="epoca" className="card overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative min-w-0 border-b lg:flex lg:items-center border-line p-3 lg:border-b-0 lg:border-r">
          <div className="w-full min-w-0"><WorldMiniMap points={points} showLabels={false} ariaLabel={`Sociedades y acontecimientos hacia ${formatYear(year, { explicitEra: true })}`} /></div>
          <Link to="/atlas" className="glass absolute bottom-6 right-6 inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink shadow-card">
            <Icon name="map" size={16} /> Abrir en el atlas
          </Link>
        </div>
        <div className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold" id="epoca">Explora una época</div>
          <TimeMachine compact />
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1" role="group" aria-label="Épocas sugeridas">
            {EPOCHS.map((e) => <Chip key={e.label} active={year === e.year} onClick={() => setYear(e.year)}>{e.label}</Chip>)}
          </div>
          {headline && (
            <motion.div key={headline.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-surface-2 p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <span className="font-semibold text-gold">{formatRange(headline.date)}</span>
                <CertaintyBadge certainty={headline.certainty} />
              </div>
              <Link to={`/acontecimientos/${headline.id}`} className="mt-1 block font-display text-lg font-semibold leading-snug text-ink hover:text-accent" data-testid="home-headline">
                «{headline.summary}»
              </Link>
            </motion.div>
          )}
        </div>
      </div>
      <div className="grid gap-4 border-t border-line p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-ink">Sociedades contemporáneas ({civs.length})</h3>
          {civs.length === 0 ? <p className="text-sm text-muted">No hay sociedades registradas para este año en la base actual.</p> : (
            <div className="flex flex-wrap gap-1.5">
              {civs.slice(0, 12).map((c) => (
                <Link key={c.id} to={`/civilizaciones/${c.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-sm text-ink hover:border-line-strong">
                  <span className="h-2 w-2 rounded-full" style={{ background: c.color }} aria-hidden />{c.title}
                </Link>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold text-ink">Acontecimientos cercanos ({events.length})</h3>
          {events.length === 0 ? <p className="text-sm text-muted">Sin acontecimientos en ±{span} años. Usa los saltos de la máquina del tiempo.</p> : (
            <ul className="space-y-1">
              {events.slice(0, 5).map((e) => (
                <li key={e.id}><Link to={`/acontecimientos/${e.id}`} className="text-sm text-ink hover:text-accent"><span className="text-gold">{formatRange(e.date)}</span> · {e.title}</Link></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function ContinueExploring() {
  const last = useLibrary((s) => s.lastExploration);
  const history = useLibrary((s) => s.history);
  const hydrated = useLibrary((s) => s.hydrated);
  const setYear = useTime((s) => s.setYear);
  const items = history.slice(0, 4).map((h) => ({ h, e: getEntity(h) })).filter((x) => x.e);
  return (
    <section aria-labelledby="continua">
      <SectionHeader id="continua" eyebrow="Tu recorrido" title="Continúa explorando" action={<Link to="/biblioteca" className="text-sm font-medium text-accent">Biblioteca</Link>} />
      {!hydrated ? <p className="text-sm text-muted">Cargando tu progreso…</p> : !last && items.length === 0 ? (
        <Card className="p-5 text-sm text-muted">Aún no has explorado nada. Empieza por el <Link className="text-accent" to="/atlas">atlas</Link> o elige una época arriba. Tu recorrido se guarda solo en este dispositivo.</Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {last && (
            <Link to={last.path} onClick={() => setYear(last.year)} className="card flex items-center gap-4 p-4 transition hover:shadow-float">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-accent-soft text-accent"><Icon name="history" /></span>
              <span><span className="block font-semibold text-ink">Retomar donde lo dejaste</span><span className="text-sm text-muted">Año {formatYear(last.year, { explicitEra: true })}</span></span>
            </Link>
          )}
          {items.map(({ h, e }) => (
            <Link key={`${h.type}:${h.id}`} to={entityPath(h.type, h.id)} className="card flex items-center gap-4 p-4 transition hover:shadow-float">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-soft text-gold"><Icon name={ENTITY_ICONS[h.type]} /></span>
              <span className="min-w-0"><span className="block truncate font-semibold text-ink">{e!.title}</span><span className="text-sm text-muted">{ENTITY_LABELS[h.type]}</span></span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default function HomePage() {
  const discovery = useMemo(() => discoveryOfDay(), []);
  const featured = FEATURED.map((id) => db.civilizations.find((c) => c.id === id)!).filter(Boolean);
  return (
    <div className="space-y-12">
      <section className="pt-4 text-center sm:pt-8">
        <motion.h1 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="font-display text-[42px] font-bold tracking-[0.2em] text-ink sm:text-[64px]">
          TIMEATLAS
        </motion.h1>
        <p className="mt-1 font-serif text-lg italic text-muted sm:text-xl">El atlas vivo de la historia</p>
        <p className="mt-3 text-[15px] font-medium text-gold">Explora el pasado. Comprende el presente.</p>
        <HeroSearch />
      </section>

      <EpochExplorer />

      <section aria-labelledby="modulos">
        <h2 id="modulos" className="sr-only">Módulos</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {MODULES.map((m) => (
            <Link key={m.to} to={m.to} className="card group flex flex-col gap-2 p-4 transition hover:-translate-y-0.5 hover:shadow-float">
              <Icon name={m.icon} className="text-gold" size={22} />
              <span className="font-semibold text-ink group-hover:text-accent">{m.title}</span>
              <span className="text-xs text-muted">{m.text}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="descubrimiento">
          <SectionHeader id="descubrimiento" eyebrow="Cada día uno distinto" title="Descubrimiento del día" />
          <Link to={`/acontecimientos/${discovery.id}`} className="card group block p-6 transition hover:shadow-float">
            <div className="flex items-center gap-2 text-xs text-muted"><Icon name="sparkles" size={16} className="text-gold" /><span className="font-semibold text-gold">{formatRange(discovery.date)}</span></div>
            <h3 className="mt-2 font-display text-xl font-semibold text-ink group-hover:text-accent">{discovery.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{discovery.summary}</p>
          </Link>
        </section>
        <ContinueExploring />
      </div>

      <section aria-labelledby="destacadas">
        <SectionHeader id="destacadas" eyebrow="Cinco continentes" title="Civilizaciones destacadas" action={<Link to="/civilizaciones" className="text-sm font-medium text-accent">Ver todas</Link>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => <CivilizationCard key={c.id} c={c} />)}
        </div>
      </section>

      <section aria-labelledby="cronorapida" className="card flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
        <Icon name="clock" size={28} className="text-gold" />
        <div className="flex-1">
          <h2 id="cronorapida" className="font-display text-xl font-semibold text-ink">Cronología universal</h2>
          <p className="text-sm text-muted">{db.events.length} acontecimientos, {db.civilizations.length} sociedades y {db.people.length} personajes con fuentes citadas.</p>
        </div>
        <Link to="/cronologia" className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 font-medium text-white">Abrir cronología <Icon name="chevronRight" size={16} /></Link>
      </section>
    </div>
  );
}
