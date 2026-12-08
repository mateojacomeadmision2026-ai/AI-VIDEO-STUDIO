import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { db, filterEvents } from '@/data/repository';
import { CATEGORY_COLORS, CATEGORY_LABELS, REGION_LABELS } from '@/domain/model/labels';
import type { EventCategory, RegionId } from '@/domain/model/types';
import { normalize } from '@/domain/search/normalize';
import { formatYear, parseYearInput, rangeIntersects } from '@/domain/time/dates';
import { Chip, EmptyState, inputClass, PageHeader } from '@/components/ui/primitives';
import { EventRow } from '@/components/history/Cards';

const CATS = Object.keys(CATEGORY_LABELS) as EventCategory[];
const REGIONS = Object.keys(REGION_LABELS) as RegionId[];

export default function EventsPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [cats, setCats] = useState<EventCategory[]>(() => (params.get('cat')?.split(',').filter(Boolean) as EventCategory[]) ?? []);
  const [region, setRegion] = useState<RegionId | ''>((params.get('region') as RegionId) ?? '');
  const [civ, setCiv] = useState(params.get('civ') ?? '');
  const [period, setPeriod] = useState(params.get('periodo') ?? '');
  const [relevance, setRelevance] = useState<0 | 1 | 2 | 3>(0);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [desc, setDesc] = useState(false);

  const fromY = parseYearInput(from);
  const toY = parseYearInput(to);
  const list = useMemo(() => {
    const nq = normalize(q);
    const p = db.periods.find((x) => x.id === period);
    let out = filterEvents(db.events, {
      categories: cats, regions: region ? [region] : [], civilizationId: civ || undefined, minRelevance: relevance || undefined,
    });
    if (p) out = out.filter((e) => rangeIntersects(e.date, p.range.start.y, p.range.end?.y ?? 2026));
    if (fromY !== null || toY !== null) out = out.filter((e) => rangeIntersects(e.date, fromY ?? -10000, toY ?? 3000));
    if (nq) out = out.filter((e) => normalize([e.title, e.summary].join(' ')).includes(nq));
    return desc ? [...out].reverse() : out;
  }, [q, cats, region, civ, period, relevance, fromY, toY, desc]);

  const active = cats.length + (region ? 1 : 0) + (civ ? 1 : 0) + (period ? 1 : 0) + (relevance ? 1 : 0) + (from || to ? 1 : 0) + (q ? 1 : 0);
  const reset = () => { setQ(''); setCats([]); setRegion(''); setCiv(''); setPeriod(''); setRelevance(0); setFrom(''); setTo(''); setParams({}, { replace: true }); };
  const selectCls = 'h-11 rounded-xl border border-line bg-surface-2 px-3 text-sm text-ink';

  return (
    <div>
      <PageHeader eyebrow="Explorador" title="Acontecimientos históricos" subtitle="Filtra por fecha, región, civilización, tipo, periodo y relevancia educativa. Cada ficha conecta con su civilización, sus personajes y su ubicación." />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar (búsqueda instantánea)" aria-label="Buscar acontecimientos" className={inputClass} />
        <select value={region} onChange={(e) => setRegion(e.target.value as RegionId | '')} aria-label="Región" className={selectCls}>
          <option value="">Todas las regiones</option>
          {REGIONS.map((r) => <option key={r} value={r}>{REGION_LABELS[r]}</option>)}
        </select>
        <select value={civ} onChange={(e) => setCiv(e.target.value)} aria-label="Civilización" className={selectCls}>
          <option value="">Todas las civilizaciones</option>
          {[...db.civilizations].sort((a, b) => a.title.localeCompare(b.title, 'es')).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Periodo" className={selectCls}>
          <option value="">Todos los periodos</option>
          {db.periods.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
        <input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Desde (p. ej. 3000 a. C.)" aria-label="Desde el año" className={inputClass} />
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Hasta (p. ej. 1500)" aria-label="Hasta el año" className={inputClass} />
        <select value={relevance} onChange={(e) => setRelevance(Number(e.target.value) as 0 | 1 | 2 | 3)} aria-label="Relevancia educativa" className={selectCls}>
          <option value={0}>Toda relevancia</option>
          <option value={3}>Esenciales</option>
          <option value={2}>Importantes o más</option>
        </select>
        <select value={desc ? 'desc' : 'asc'} onChange={(e) => setDesc(e.target.value === 'desc')} aria-label="Orden" className={selectCls}>
          <option value="asc">Más antiguos primero</option>
          <option value="desc">Más recientes primero</option>
        </select>
      </div>
      {(from && fromY === null) || (to && toY === null) ? <p className="mb-3 text-sm text-danger" role="alert">Año no válido: usa formatos como «1492», «117 d. C.» o «2500 a. C.».</p> : null}
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Tipo de acontecimiento">
        {CATS.map((c) => (
          <Chip key={c} color={CATEGORY_COLORS[c]} active={cats.includes(c)} onClick={() => setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c])}>{CATEGORY_LABELS[c]}</Chip>
        ))}
      </div>
      <div className="mb-3 flex items-center justify-between text-sm text-muted">
        <span aria-live="polite" data-testid="events-count">{list.length} acontecimientos{fromY !== null || toY !== null ? ` (${fromY !== null ? formatYear(fromY, { explicitEra: true }) : 'inicio'} – ${toY !== null ? formatYear(toY, { explicitEra: true }) : 'hoy'})` : ''}</span>
        {active > 0 && <button type="button" onClick={reset} className="font-medium text-accent">Quitar filtros ({active})</button>}
      </div>
      {list.length === 0 ? <EmptyState icon="bolt" title="Ningún acontecimiento coincide con los filtros">Prueba a quitar alguno o amplía el rango de fechas.</EmptyState> : (
        <div className="space-y-2.5">{list.map((e) => <EventRow key={e.id} e={e} />)}</div>
      )}
    </div>
  );
}
