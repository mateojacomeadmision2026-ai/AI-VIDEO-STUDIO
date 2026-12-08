import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { civilizationsInWindow, db, eventsOfCivilization, filterEvents, getCivilization, getEvent } from '@/data/repository';
import { CATEGORY_COLORS, MACRO_REGIONS } from '@/domain/model/labels';
import type { Civilization, HistoricalEvent } from '@/domain/model/types';
import { coexistence } from '@/domain/time/compare';
import { astroFromBC, autoContextSpan, formatRange, formatYear, rangeEnd, rangeIntersects, type DateRange } from '@/domain/time/dates';
import { Chip, cx, EmptyState, PageHeader } from '@/components/ui/primitives';
import { CertaintyBadge } from '@/components/history/CertaintyBadge';
import { TimeMachine } from '@/features/timeline/TimeMachine';
import { useTime } from '@/store/time';

type Mode = 'civilizaciones' | 'regiones' | 'periodos' | 'acontecimientos';

const MODES: [Mode, string][] = [
  ['civilizaciones', 'Dos civilizaciones'],
  ['regiones', 'Dos regiones'],
  ['periodos', 'Dos periodos'],
  ['acontecimientos', 'Dos acontecimientos'],
];

const selectCls = 'h-11 w-full rounded-xl border border-line bg-surface-2 px-3 text-sm text-ink';
const civOptions = [...db.civilizations].sort((a, b) => a.period.start.y - b.period.start.y);

/** Ejes paralelos sincronizados: misma escala para ambos lados. */
function ParallelTimeline({ rows }: { rows: { label: string; range: DateRange; color: string; events: HistoricalEvent[] }[] }) {
  const from = Math.min(...rows.map((r) => r.range.start.y));
  const to = Math.max(...rows.map((r) => rangeEnd(r.range)));
  const span = Math.max(1, to - from);
  const pct = (y: number) => ((y - from) / span) * 100;
  return (
    <div className="card p-5" aria-label="Cronologías paralelas">
      <div className="mb-2 flex justify-between text-xs text-faint"><span>{formatYear(from, { explicitEra: true })}</span><span>{formatYear(to, { explicitEra: true })}</span></div>
      <div className="space-y-4">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="mb-1 text-sm font-medium text-ink">{r.label}</div>
            <div className="relative h-7 rounded-full bg-surface-2">
              <div className="absolute inset-y-0 rounded-full opacity-80" style={{ left: `${pct(r.range.start.y)}%`, width: `max(${pct(rangeEnd(r.range)) - pct(r.range.start.y)}%, 6px)`, background: r.color }} />
              {r.events.map((e) => (
                <Link key={e.id} to={`/acontecimientos/${e.id}`} title={`${e.title} (${formatRange(e.date)})`} aria-label={e.title}
                  className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-[var(--text)]" style={{ left: `${pct(e.date.start.y)}%` }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CoexistenceNote({ a, b, la, lb }: { a: DateRange; b: DateRange; la: string; lb: string }) {
  const c = coexistence(a, b);
  return (
    <div className="rounded-2xl bg-gold-soft p-4 text-[15px] text-ink" role="status" data-testid="coexistence">
      {c.kind === 'overlap' ? (
        <>Según los rangos registrados, <strong>{la}</strong> y <strong>{lb}</strong> coexistieron unos <strong>{c.years} años</strong> ({formatYear(c.from, { explicitEra: true })} – {formatYear(c.to, { explicitEra: true })}). Coexistir en el tiempo no implica que tuvieran contacto.</>
      ) : (
        <><strong>{la}</strong> y <strong>{lb}</strong> no coexistieron: los separan unos <strong>{c.years} años</strong>. Compararlas sirve para contrastar procesos, no para establecer equivalencias.</>
      )}
    </div>
  );
}

function CivColumn({ c }: { c: Civilization }) {
  const rows: [string, string][] = [
    ['Periodo', formatRange(c.period)], ['Localización', c.locationText], ['Organización política', c.politics], ['Economía', c.economy],
    ['Sociedad', c.society], ['Cultura', c.culture], ['Religión y cosmovisión', c.religion], ['Ciencia y tecnología', c.science],
  ];
  return (
    <div className="card overflow-hidden">
      <div className="h-1.5" style={{ background: c.color }} />
      <div className="p-5">
        <Link to={`/civilizaciones/${c.id}`} className="font-display text-xl font-semibold text-ink hover:text-accent">{c.title}</Link>
        <div className="mt-1"><CertaintyBadge certainty={c.certainty} /></div>
        <dl className="mt-4 space-y-3">
          {rows.map(([k, v]) => (
            <div key={k}><dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">{k}</dt><dd className="text-sm leading-relaxed text-ink">{v}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function CompareCivs() {
  const [params, setParams] = useSearchParams();
  const a = getCivilization(params.get('a') ?? 'roma') ?? db.civilizations[0]!;
  const b = getCivilization(params.get('b') ?? 'han') ?? db.civilizations[1]!;
  const set = (k: 'a' | 'b', v: string) => setParams((p) => { const n = new URLSearchParams(p); n.set(k, v); return n; }, { replace: true });
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm"><span className="mb-1 block font-medium text-muted">Civilización A</span>
          <select value={a.id} onChange={(e) => set('a', e.target.value)} className={selectCls}>{civOptions.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
        <label className="text-sm"><span className="mb-1 block font-medium text-muted">Civilización B</span>
          <select value={b.id} onChange={(e) => set('b', e.target.value)} className={selectCls}>{civOptions.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
      </div>
      <CoexistenceNote a={a.period} b={b.period} la={a.title} lb={b.title} />
      <ParallelTimeline rows={[
        { label: a.title, range: a.period, color: a.color, events: eventsOfCivilization(a.id) },
        { label: b.title, range: b.period, color: b.color, events: eventsOfCivilization(b.id) },
      ]} />
      <div className="grid gap-4 md:grid-cols-2"><CivColumn c={a} /><CivColumn c={b} /></div>
    </div>
  );
}

function RegionPanel({ label, regions, from, to }: { label: string; regions: string[]; from: number; to: number }) {
  const civs = civilizationsInWindow(from, to, regions as never);
  const events = filterEvents(db.events.filter((e) => rangeIntersects(e.date, from, to)), { regions: regions as never });
  return (
    <div className="card p-5" data-testid="region-panel">
      <h3 className="font-display text-xl font-semibold text-ink">{label}</h3>
      <h4 className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wider text-faint">Sociedades ({civs.length})</h4>
      {civs.length === 0 ? <p className="text-sm text-muted">No hay sociedades registradas en esta ventana. Ausencia de datos en TimeAtlas no significa ausencia de sociedades.</p> : (
        <ul className="space-y-1.5">{civs.map((c) => <li key={c.id}><Link to={`/civilizaciones/${c.id}`} className="flex items-center gap-2 text-sm text-ink hover:text-accent"><span className="h-2 w-2 rounded-full" style={{ background: c.color }} />{c.title} <span className="text-xs text-faint">{formatRange(c.period)}</span></Link></li>)}</ul>
      )}
      <h4 className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wider text-faint">Acontecimientos ({events.length})</h4>
      {events.length === 0 ? <p className="text-sm text-muted">Sin acontecimientos registrados.</p> : (
        <ul className="space-y-1.5">{events.map((e) => <li key={e.id}><Link to={`/acontecimientos/${e.id}`} className="text-sm text-ink hover:text-accent"><span className="text-gold">{formatRange(e.date)}</span> · {e.title}</Link></li>)}</ul>
      )}
    </div>
  );
}

function CompareRegions() {
  const year = useTime((s) => s.year);
  const [ra, setRa] = useState('europa');
  const [rb, setRb] = useState('americas');
  const span = autoContextSpan(year) * 2;
  const A = MACRO_REGIONS.find((m) => m.id === ra)!;
  const B = MACRO_REGIONS.find((m) => m.id === rb)!;
  return (
    <div className="space-y-5">
      <div className="card p-5"><TimeMachine compact /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm"><span className="mb-1 block font-medium text-muted">Región A</span>
          <select value={ra} onChange={(e) => setRa(e.target.value)} className={selectCls}>{MACRO_REGIONS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
        <label className="text-sm"><span className="mb-1 block font-medium text-muted">Región B</span>
          <select value={rb} onChange={(e) => setRb(e.target.value)} className={selectCls}>{MACRO_REGIONS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
      </div>
      <p className="text-sm text-muted">Ventana sincronizada: {formatYear(year - span, { explicitEra: true })} – {formatYear(year + span, { explicitEra: true })}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <RegionPanel label={A.label} regions={A.regions} from={year - span} to={year + span} />
        <RegionPanel label={B.label} regions={B.regions} from={year - span} to={year + span} />
      </div>
    </div>
  );
}

function ComparePeriods() {
  const [ya, setYa] = useState(117);
  const [yb, setYb] = useState(1492);
  const Snapshot = ({ y }: { y: number }) => {
    const span = autoContextSpan(y);
    const civs = civilizationsInWindow(y, y);
    const events = db.events.filter((e) => rangeIntersects(e.date, y - span, y + span));
    return (
      <div className="card p-5">
        <h3 className="font-display text-2xl font-semibold text-ink">{formatYear(y, { explicitEra: true })}</h3>
        <h4 className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wider text-faint">Sociedades activas ({civs.length})</h4>
        <div className="flex flex-wrap gap-1.5">{civs.map((c) => <Link key={c.id} to={`/civilizaciones/${c.id}`} className="rounded-full border border-line px-2.5 py-0.5 text-sm text-ink hover:border-line-strong">{c.title}</Link>)}</div>
        <h4 className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wider text-faint">Acontecimientos (± {span} años)</h4>
        <ul className="space-y-1">{events.map((e) => <li key={e.id}><Link className="text-sm text-ink hover:text-accent" to={`/acontecimientos/${e.id}`}><span className="text-gold">{formatRange(e.date)}</span> · {e.title}</Link></li>)}</ul>
      </div>
    );
  };
  const PRESETS = [astroFromBC(2500), astroFromBC(500), 117, 800, 1325, 1492, 1914];
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {([['Periodo A', ya, setYa], ['Periodo B', yb, setYb]] as const).map(([label, y, setY]) => (
          <div key={label}>
            <div className="mb-1 text-sm font-medium text-muted">{label}</div>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto">{PRESETS.map((p) => <Chip key={p} active={y === p} onClick={() => setY(p)}>{formatYear(p)}</Chip>)}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2"><Snapshot y={ya} /><Snapshot y={yb} /></div>
    </div>
  );
}

function CompareEvents() {
  const [a, setA] = useState('caida-constantinopla');
  const [b, setB] = useState('llegada-colon');
  const ea = getEvent(a)!;
  const eb = getEvent(b)!;
  const shared = ea.categories.filter((c) => eb.categories.includes(c));
  const Col = ({ e }: { e: HistoricalEvent }) => (
    <div className="card p-5">
      <div className="text-sm font-semibold text-gold">{formatRange(e.date)}</div>
      <Link to={`/acontecimientos/${e.id}`} className="font-display text-xl font-semibold text-ink hover:text-accent">{e.title}</Link>
      <div className="mt-1"><CertaintyBadge certainty={e.certainty} /></div>
      <p className="mt-3 text-sm leading-relaxed text-muted">{e.summary}</p>
      {e.details?.consequences && <><h4 className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Consecuencias</h4><ul className="mt-1 list-disc pl-5 text-sm text-ink">{e.details.consequences.map((c) => <li key={c}>{c}</li>)}</ul></>}
    </div>
  );
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {([['Acontecimiento A', a, setA], ['Acontecimiento B', b, setB]] as const).map(([label, v, setV]) => (
          <label key={label} className="text-sm"><span className="mb-1 block font-medium text-muted">{label}</span>
            <select value={v} onChange={(e) => setV(e.target.value)} className={selectCls}>{db.events.map((e) => <option key={e.id} value={e.id}>{formatRange(e.date)} · {e.title}</option>)}</select></label>
        ))}
      </div>
      <CoexistenceNote a={ea.date} b={eb.date} la={ea.title} lb={eb.title} />
      {shared.length > 0 && <p className="text-sm text-muted">Categorías en común: {shared.map((c) => <span key={c} className="mr-2 inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: CATEGORY_COLORS[c] }} />{c}</span>)}</p>}
      <div className="grid gap-4 md:grid-cols-2"><Col e={ea} /><Col e={eb} /></div>
    </div>
  );
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams();
  const mode = (params.get('modo') as Mode) || (params.get('a') ? 'civilizaciones' : 'regiones');
  const setYear = useTime((s) => s.setYear);
  const setMode = (m: Mode) => setParams((p) => { const n = new URLSearchParams(p); n.set('modo', m); return n; }, { replace: true });
  const presets = useMemo(() => [
    { label: '¿Qué ocurría en América mientras florecía Roma?', go: () => { setYear(117); setMode('regiones'); } },
    { label: 'Incas y otomanos', go: () => setParams({ modo: 'civilizaciones', a: 'inca', b: 'otomano' }) },
    { label: 'Egipto y el valle del Indo', go: () => setParams({ modo: 'civilizaciones', a: 'egipto', b: 'indo' }) },
    { label: 'Malí y la dinastía Ming', go: () => setParams({ modo: 'civilizaciones', a: 'mali', b: 'ming' }) },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);
  return (
    <div>
      <PageHeader eyebrow="Modo comparación" title="El mundo en paralelo" subtitle="Compara civilizaciones, regiones, periodos o acontecimientos con cronologías sincronizadas. TimeAtlas indica cuándo dos procesos coexistieron, pero no fuerza equivalencias que no tienen sentido histórico." />
      <div className="mb-4 flex flex-wrap gap-2">
        {presets.map((p) => <button key={p.label} type="button" onClick={p.go} className="rounded-full border border-gold/40 bg-gold-soft px-3.5 py-1.5 text-sm font-medium text-ink hover:brightness-110">{p.label}</button>)}
      </div>
      <div role="tablist" aria-label="Tipo de comparación" className="no-scrollbar mb-6 flex gap-1 overflow-x-auto rounded-full border border-line bg-surface-2 p-1 sm:inline-flex">
        {MODES.map(([m, label]) => (
          <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => setMode(m)} className={cx('h-9 shrink-0 rounded-full px-4 text-sm font-medium transition', mode === m ? 'bg-surface-solid text-ink shadow-sm' : 'text-muted')}>{label}</button>
        ))}
      </div>
      {mode === 'civilizaciones' && <CompareCivs />}
      {mode === 'regiones' && <CompareRegions />}
      {mode === 'periodos' && <ComparePeriods />}
      {mode === 'acontecimientos' && <CompareEvents />}
      {!MODES.some(([m]) => m === mode) && <EmptyState title="Modo de comparación desconocido" />}
    </div>
  );
}
