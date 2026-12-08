import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { CATEGORY_COLORS, CATEGORY_LABELS, REGION_LABELS, entityPath } from '@/domain/model/labels';
import type { EventCategory, RegionId } from '@/domain/model/types';
import { formatRange, formatYear } from '@/domain/time/dates';
import { getCivilization, getEvent, getRoute, db, eventsInWindow, civilizationsAt, peopleInWindow, personRange, search } from '@/data/repository';
import { CertaintyBadge } from '@/components/history/CertaintyBadge';
import { FavoriteButton } from '@/components/history/FavoriteButton';
import { Icon } from '@/components/ui/Icon';
import { Chip, cx, EmptyState, IconButton } from '@/components/ui/primitives';
import { TimeMachine } from '../timeline/TimeMachine';
import type { AtlasState, SpanMode } from './useAtlasState';
import type { MapSelection } from './AtlasMap';
import type { LayerToggles } from './layers';

const CATS = Object.keys(CATEGORY_LABELS) as EventCategory[];
const REGIONS = Object.keys(REGION_LABELS) as RegionId[];

export function SelectionCard({ selection, onClose }: { selection: MapSelection; onClose: () => void }) {
  let content: React.ReactNode = null;
  if (selection.kind === 'event') {
    const e = getEvent(selection.id);
    if (!e) return null;
    content = (
      <>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="font-semibold text-gold">{formatRange(e.date)}</span>
          <CertaintyBadge certainty={e.certainty} />
        </div>
        <h3 className="mt-1.5 font-display text-lg font-semibold text-ink">{e.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">{e.summary}</p>
        {e.location?.precision !== 'exacta' && e.location?.note && <p className="mt-2 text-xs text-faint">Ubicación: {e.location.note}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to={entityPath('event', e.id)} className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-white">Ver ficha <Icon name="chevronRight" size={16} /></Link>
          <FavoriteButton entity={{ type: 'event', id: e.id }} />
        </div>
      </>
    );
  } else if (selection.kind === 'civilization' || selection.kind === 'area') {
    const id = selection.kind === 'area' ? db.boundaries.find((b) => b.id === selection.id)?.civilizationId : selection.id;
    const c = id ? getCivilization(id) : undefined;
    const area = selection.kind === 'area' ? db.boundaries.find((b) => b.id === selection.id) : undefined;
    if (!c) return null;
    content = (
      <>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="font-semibold text-gold">{formatRange(c.period)}</span>
          <CertaintyBadge certainty={c.certainty} />
        </div>
        <h3 className="mt-1.5 font-display text-lg font-semibold text-ink">{c.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">{c.summary}</p>
        {area ? (
          <p className="mt-2 rounded-xl bg-gold-soft px-3 py-2 text-xs text-ink"><strong>Zona aproximada, no frontera.</strong> {area.boundaryNotes}</p>
        ) : (
          c.center.note && <p className="mt-2 text-xs text-faint">Punto de referencia: {c.center.note}</p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to={entityPath('civilization', c.id)} className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-white">Ver ficha <Icon name="chevronRight" size={16} /></Link>
          <FavoriteButton entity={{ type: 'civilization', id: c.id }} />
        </div>
      </>
    );
  } else if (selection.kind === 'route') {
    const r = getRoute(selection.id);
    if (!r) return null;
    content = (
      <>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="font-semibold text-gold">{formatRange(r.validity)}</span>
          <CertaintyBadge certainty={r.certainty} />
        </div>
        <h3 className="mt-1.5 font-display text-lg font-semibold text-ink">{r.title}</h3>
        <p className="mt-1 text-sm text-muted">{r.summary}</p>
        <p className="mt-2 rounded-xl bg-gold-soft px-3 py-2 text-xs text-ink"><strong>Reconstrucción aproximada.</strong> {r.uncertaintyNotes ?? 'Une puntos documentados con segmentos rectos; no es el trazado real.'}</p>
        <ol className="mt-2 flex flex-wrap gap-1 text-xs text-muted">
          {r.waypoints.map((w, i) => <li key={w}>{i > 0 && '→ '}{w}</li>)}
        </ol>
        {r.events[0] && (
          <Link to={entityPath('event', r.events[0])} className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-white">Ver acontecimiento <Icon name="chevronRight" size={16} /></Link>
        )}
      </>
    );
  }
  return (
    <div className="card relative p-4" data-testid="selection-card">
      <IconButton icon="x" label="Cerrar selección" size={32} className="absolute right-2 top-2" onClick={onClose} />
      {content}
    </div>
  );
}

function LayerToggle({ layers, setLayers }: { layers: LayerToggles; setLayers: (l: LayerToggles) => void }) {
  const items: [keyof LayerToggles, string][] = [
    ['events', 'Acontecimientos'],
    ['civilizations', 'Civilizaciones'],
    ['areas', 'Zonas aproximadas'],
    ['routes', 'Rutas'],
  ];
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Capas del mapa">
      {items.map(([k, label]) => (
        <Chip key={k} active={layers[k]} onClick={() => setLayers({ ...layers, [k]: !layers[k] })}>{label}</Chip>
      ))}
    </div>
  );
}

export function Legend() {
  return (
    <div className="space-y-1.5 text-xs text-muted">
      <div className="flex items-center gap-2"><span className="h-3 w-5 shrink-0 rounded-sm border" style={{ background: 'var(--map-land)', borderColor: 'var(--map-border)' }} /> <span>Geografía y fronteras <strong className="text-ink">actuales</strong> (referencia, Natural Earth)</span></div>
      <div className="flex items-center gap-2"><span className="h-3 w-5 shrink-0 rounded-sm border border-dashed border-gold bg-gold-soft" /> <span>Zona aproximada: indicativa, <strong className="text-ink">no es una frontera</strong></span></div>
      <div className="flex items-center gap-2"><span className="w-5 shrink-0 border-t-2 border-dashed border-accent" /> Ruta reconstruida (puntos documentados unidos)</div>
      <div className="flex items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-full border-2 border-gold" /> Centro de referencia de una civilización</div>
    </div>
  );
}

type Tab = 'eventos' | 'civilizaciones' | 'personajes';

export function AtlasPanel({ state, selection, setSelection, onFocus }: {
  state: AtlasState;
  selection: MapSelection | null;
  setSelection: (s: MapSelection | null) => void;
  onFocus: (lng: number, lat: number, zoom?: number) => void;
}) {
  const [tab, setTab] = useState<Tab>('eventos');
  const [showFilters, setShowFilters] = useState(false);
  const [geoQuery, setGeoQuery] = useState('');
  const { year, span, spanMode, setSpanMode, categories, setCategories, regions, setRegions, layers, setLayers } = state;

  const events = useMemo(() => eventsInWindow(year, span, { categories, regions }), [year, span, categories, regions]);
  const civs = useMemo(() => civilizationsAt(year, regions), [year, regions]);
  const people = useMemo(() => peopleInWindow(year, span), [year, span]);
  const geoResults = useMemo(() => (geoQuery.length >= 2 ? search(geoQuery, 6, ['place', 'civilization', 'event']) : []), [geoQuery]);

  const flyToResult = (type: string, id: string) => {
    if (type === 'place') {
      const p = db.places.find((x) => x.id === id);
      if (p) onFocus(p.location.lng, p.location.lat, 5);
    } else if (type === 'civilization') {
      const c = getCivilization(id);
      if (c) { onFocus(c.center.lng, c.center.lat, 4); setSelection({ kind: 'civilization', id }); }
    } else if (type === 'event') {
      const e = getEvent(id);
      if (e?.location) { onFocus(e.location.lng, e.location.lat, 5); setSelection({ kind: 'event', id }); }
    }
    setGeoQuery('');
  };

  return (
    <div className="flex flex-col gap-4">
      <TimeMachine />
      <p className="text-xs text-muted">
        Mostrando registros entre <strong className="text-ink">{formatYear(year - span, { explicitEra: true })}</strong> y <strong className="text-ink">{formatYear(year + span, { explicitEra: true })}</strong>
        {spanMode === 'auto' && ' (ventana adaptada a la época)'}.
      </p>

      {selection && <SelectionCard selection={selection} onClose={() => setSelection(null)} />}

      {/* Búsqueda geográfica */}
      <div className="relative">
        <label className="sr-only" htmlFor="geo-search">Buscar un lugar en el mapa</label>
        <div className="flex h-11 items-center gap-2 rounded-xl border border-line bg-surface-2 px-3">
          <Icon name="pin" size={17} className="text-muted" />
          <input id="geo-search" value={geoQuery} onChange={(e) => setGeoQuery(e.target.value)} placeholder="Buscar lugar, civilización o acontecimiento" className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-faint focus:outline-none" />
        </div>
        {geoQuery.length >= 2 && (
          <ul className="card absolute inset-x-0 z-20 mt-1 max-h-64 overflow-auto p-1.5">
            {geoResults.length === 0 && <li className="px-3 py-3 text-sm text-muted">Sin resultados.</li>}
            {geoResults.map((r) => (
              <li key={`${r.type}:${r.id}`}>
                <button type="button" onClick={() => flyToResult(r.type, r.id)} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-2">
                  <span className="font-medium text-ink">{r.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface-2 px-3 text-sm font-medium text-ink">
          <Icon name="filter" size={15} /> Filtros y capas {(categories.length + regions.length) > 0 && <span className="rounded-full bg-accent px-1.5 text-[11px] text-white">{categories.length + regions.length}</span>}
        </button>
        <label className="flex items-center gap-2 text-xs text-muted">
          Ventana
          <select value={String(spanMode)} onChange={(e) => setSpanMode(e.target.value === 'auto' ? 'auto' : (Number(e.target.value) as SpanMode))} className="h-9 rounded-full border border-line bg-surface-2 px-2 text-sm text-ink" aria-label="Ventana temporal de contexto">
            <option value="auto">Automática</option>
            <option value="10">± 10 años</option>
            <option value="50">± 50 años</option>
            <option value="100">± 100 años</option>
            <option value="500">± 500 años</option>
          </select>
        </label>
      </div>

      {showFilters && (
        <div className="space-y-3 rounded-2xl border border-line p-3">
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-faint">Capas</div>
            <LayerToggle layers={layers} setLayers={setLayers} />
          </div>
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-faint">Categorías</div>
            <div className="flex flex-wrap gap-1.5">
              {CATS.map((c) => (
                <Chip key={c} color={CATEGORY_COLORS[c]} active={categories.includes(c)} onClick={() => setCategories(categories.includes(c) ? categories.filter((x) => x !== c) : [...categories, c])}>
                  {CATEGORY_LABELS[c]}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-faint">Regiones</div>
            <div className="flex flex-wrap gap-1.5">
              {REGIONS.map((r) => (
                <Chip key={r} active={regions.includes(r)} onClick={() => setRegions(regions.includes(r) ? regions.filter((x) => x !== r) : [...regions, r])}>
                  {REGION_LABELS[r]}
                </Chip>
              ))}
            </div>
          </div>
          {(categories.length > 0 || regions.length > 0) && (
            <button type="button" className="text-sm font-medium text-accent" onClick={() => { setCategories([]); setRegions([]); }}>Quitar filtros</button>
          )}
          <Legend />
        </div>
      )}

      <div role="tablist" aria-label="Contemporáneos" className="flex rounded-full border border-line bg-surface-2 p-0.5">
        {([['eventos', `Acontecimientos (${events.length})`], ['civilizaciones', `Sociedades (${civs.length})`], ['personajes', `Personajes (${people.length})`]] as [Tab, string][]).map(([t, label]) => (
          <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={cx('h-8 flex-1 rounded-full text-[12.5px] font-medium transition', tab === t ? 'bg-surface-solid text-ink shadow-sm' : 'text-muted')}>
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="space-y-1.5">
        {tab === 'eventos' && (events.length === 0 ? (
          <EmptyState icon="clock" title="Sin acontecimientos en esta ventana">Amplía la ventana temporal, quita filtros o salta al acontecimiento más cercano con los botones de la máquina del tiempo.</EmptyState>
        ) : events.map((e) => (
          <button key={e.id} type="button" onClick={() => { setSelection({ kind: 'event', id: e.id }); if (e.location) onFocus(e.location.lng, e.location.lat); }}
            className={cx('flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-surface-2', selection?.id === e.id && 'bg-surface-2')}>
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATEGORY_COLORS[e.categories[0]!] }} aria-hidden />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{e.title}</span>
              <span className="block text-xs text-muted">{formatRange(e.date)}{!e.location && ' · sin ubicación'}</span>
            </span>
          </button>
        )))}
        {tab === 'civilizaciones' && (civs.length === 0 ? (
          <EmptyState icon="landmark" title="Sin sociedades registradas en este año">La base de datos aún no incluye sociedades para esta fecha y región. Esto no significa que no existieran.</EmptyState>
        ) : civs.map((c) => (
          <button key={c.id} type="button" onClick={() => { setSelection({ kind: 'civilization', id: c.id }); onFocus(c.center.lng, c.center.lat, 4); }}
            className={cx('flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-surface-2', selection?.id === c.id && 'bg-surface-2')}>
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2" style={{ borderColor: c.color }} aria-hidden />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{c.title}</span>
              <span className="block text-xs text-muted">{formatRange(c.period)}</span>
            </span>
          </button>
        )))}
        {tab === 'personajes' && (people.length === 0 ? (
          <EmptyState icon="users" title="Sin personajes registrados en esta ventana" />
        ) : people.map((p) => (
          <Link key={p.id} to={entityPath('person', p.id)} className="flex items-start gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-surface-2">
            <Icon name="user" size={16} className="mt-0.5 text-gold" />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{p.title}</span>
              <span className="block text-xs text-muted">{formatRange(personRange(p))}</span>
            </span>
          </Link>
        )))}
      </div>
    </div>
  );
}
