import { useMemo } from 'react';
import { Link } from 'react-router';
import { db } from '@/data/repository';
import { CATEGORY_COLORS, MACRO_REGIONS } from '@/domain/model/labels';
import { centuryOf, formatRange, rangeEnd, rangeIntersects, toRoman } from '@/domain/time/dates';
import { useTime } from '@/store/time';
import { PageHeader } from '@/components/ui/primitives';
import { TimeMachine } from '@/features/timeline/TimeMachine';
import { SLIDER_MAX, windowFor, yearToPos } from '@/features/timeline/scale';
import { useState, useEffect } from 'react';

/** Cronología universal con carriles por región, sincronizada con la máquina del tiempo. */
export default function TimelinePage() {
  const { year, zoom } = useTime();
  const [center, setCenter] = useState(year);
  const win = useMemo(() => windowFor(zoom, center), [zoom, center]);
  useEffect(() => { if (year < win.from || year > win.to) setCenter(year); }, [year, win.from, win.to]);
  useEffect(() => setCenter(year), [zoom]); // eslint-disable-line react-hooks/exhaustive-deps
  const pct = (y: number) => (Math.min(Math.max(yearToPos(y, win), 0), SLIDER_MAX) / SLIDER_MAX) * 100;

  const lanes = MACRO_REGIONS.map((m) => ({
    ...m,
    civs: db.civilizations.filter((c) => c.regions.some((r) => m.regions.includes(r)) && rangeIntersects(c.period, win.from, win.to)),
    events: db.events.filter((e) => e.regions.some((r) => m.regions.includes(r)) && rangeIntersects(e.date, win.from, win.to)),
  }));

  const grouped = useMemo(() => {
    const evs = db.events.filter((e) => rangeIntersects(e.date, win.from, win.to));
    const groups = new Map<string, typeof evs>();
    for (const e of evs) {
      const { century, era } = centuryOf(e.date.start.y);
      const label = e.date.start.y < -2999 ? 'Antes del III milenio a. C.' : `Siglo ${toRoman(century)} ${era}`;
      groups.set(label, [...(groups.get(label) ?? []), e]);
    }
    return [...groups.entries()];
  }, [win]);

  return (
    <div>
      <PageHeader eyebrow="Máquina del tiempo" title="Cronología universal"
        subtitle="Desde c. 10 000 a. C. hasta hoy. Cambia el zoom temporal para pasar de la vista de milenios a la de décadas; los carriles muestran qué ocurría a la vez en cada región." />
      <div className="card mb-6 p-5"><TimeMachine /></div>

      <section aria-label="Carriles cronológicos por región" className="card mb-8 overflow-hidden">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-gold" style={{ left: `calc(9rem + (100% - 9rem) * ${pct(year) / 100})` }} aria-hidden />
          {lanes.map((lane) => (
            <div key={lane.id} className="flex border-b border-line last:border-b-0">
              <div className="w-36 shrink-0 border-r border-line px-3 py-3 text-sm font-semibold text-ink">{lane.label}</div>
              <div className="relative min-h-[64px] flex-1 py-2">
                {lane.civs.map((c, i) => {
                  const l = pct(c.period.start.y);
                  const r = pct(rangeEnd(c.period));
                  return (
                    <Link key={c.id} to={`/civilizaciones/${c.id}`} title={`${c.title} (${formatRange(c.period)})`}
                      className="absolute h-5 truncate rounded-full px-2 text-[11px] font-medium leading-5 text-[#121826] hover:brightness-110"
                      style={{ left: `${l}%`, width: `max(${r - l}%, 8px)`, top: 6 + (i % 3) * 22, background: c.color, opacity: 0.9 }}>
                      {c.title}
                    </Link>
                  );
                })}
                {lane.events.map((e) => (
                  <Link key={e.id} to={`/acontecimientos/${e.id}`} title={`${e.title} (${formatRange(e.date)})`} aria-label={`${e.title}, ${formatRange(e.date)}`}
                    className="absolute bottom-1.5 h-3 w-3 -translate-x-1/2 rounded-full ring-2 ring-[var(--surface-solid)] transition hover:scale-150"
                    style={{ left: `${pct(e.date.start.y)}%`, background: CATEGORY_COLORS[e.categories[0]!] }} />
                ))}
                {lane.civs.length === 0 && lane.events.length === 0 && <span className="px-3 text-xs text-faint">Sin registros en esta ventana</span>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Acontecimientos de la ventana">
        <h2 className="mb-4 font-display text-2xl font-semibold text-ink">Acontecimientos en la ventana visible</h2>
        {grouped.length === 0 && <p className="text-muted">No hay acontecimientos registrados en esta ventana.</p>}
        <div className="space-y-6">
          {grouped.map(([label, evs]) => (
            <div key={label}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">{label}</h3>
              <ol className="relative space-y-2 border-l border-line pl-5">
                {evs.map((e) => (
                  <li key={e.id} className="relative">
                    <span className="absolute -left-[25px] top-2 h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_COLORS[e.categories[0]!] }} aria-hidden />
                    <Link to={`/acontecimientos/${e.id}`} className="group block">
                      <span className="text-xs font-semibold text-muted">{formatRange(e.date)}</span>
                      <span className="block font-medium text-ink group-hover:text-accent">{e.title}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
