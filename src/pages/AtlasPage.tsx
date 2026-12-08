import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AtlasMap, type MapFocus, type MapSelection } from '@/features/atlas/AtlasMap';
import { AtlasPanel, Legend } from '@/features/atlas/AtlasPanel';
import { useAtlasState } from '@/features/atlas/useAtlasState';
import { getCivilization, getEvent, getPlace, getRoute } from '@/data/repository';
import { useTime } from '@/store/time';
import { parseYearInput } from '@/domain/time/dates';
import { Icon } from '@/components/ui/Icon';

/** Atlas interactivo temporal: módulo central de TimeAtlas. */
export default function AtlasPage() {
  const state = useAtlasState();
  const [params, setParams] = useSearchParams();
  const [selection, setSelection] = useState<MapSelection | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const nonce = useRef(0);
  const setYear = useTime((s) => s.setYear);

  const onFocus = useCallback((lng: number, lat: number, zoom?: number) => {
    nonce.current += 1;
    setFocus({ lng, lat, zoom, nonce: nonce.current });
  }, []);

  // Estado inicial desde la URL: ?anio=1492&sel=event:llegada-colon&ruta=id&lugar=id
  useEffect(() => {
    const y = params.get('anio');
    if (y) {
      const parsed = parseYearInput(y) ?? (Number.isFinite(Number(y)) ? Number(y) : null);
      if (parsed !== null) setYear(parsed);
    }
    const sel = params.get('sel');
    if (sel) {
      const [kind, id] = sel.split(':') as [MapSelection['kind'], string];
      if (kind === 'event') {
        const e = getEvent(id);
        if (e) { setSelection({ kind, id }); if (!y) setYear(e.date.start.y); if (e.location) onFocus(e.location.lng, e.location.lat, 4.5); }
      } else if (kind === 'civilization') {
        const c = getCivilization(id);
        if (c) { setSelection({ kind, id }); if (!y) setYear(Math.round((c.period.start.y + (c.period.end?.y ?? c.period.start.y)) / 2)); onFocus(c.center.lng, c.center.lat, 4); }
      }
    }
    const ruta = params.get('ruta');
    if (ruta) {
      const r = getRoute(ruta);
      if (r) {
        setYear(r.validity.start.y);
        setSelection({ kind: 'route', id: r.id });
        const mid = r.path[Math.floor(r.path.length / 2)]!;
        onFocus(mid[0], mid[1], 2.5);
      }
    }
    const lugar = params.get('lugar');
    if (lugar) {
      const p = getPlace(lugar);
      if (p) onFocus(p.location.lng, p.location.lat, 5.5);
    }
    // Solo al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = useCallback((s: MapSelection | null) => {
    setSelection(s);
    setParams((p) => {
      const next = new URLSearchParams(p);
      next.delete('ruta');
      next.delete('lugar');
      if (s && (s.kind === 'event' || s.kind === 'civilization')) next.set('sel', `${s.kind}:${s.id}`);
      else next.delete('sel');
      return next;
    }, { replace: true });
  }, [setParams]);

  return (
    <div className="relative flex flex-col lg:block lg:h-[calc(100dvh-3.5rem)]">
      <h1 className="sr-only">Atlas interactivo temporal</h1>
      <div className="relative h-[52dvh] min-h-[320px] lg:absolute lg:inset-0 lg:h-auto">
        <AtlasMap data={state.data} selection={selection} onSelect={select} focus={focus} className="h-full w-full" />
        <div className="glass pointer-events-auto absolute bottom-3 right-3 hidden max-w-xs rounded-2xl p-3 xl:block">
          <Legend />
        </div>
        <Link to="/globo" className="glass absolute left-3 top-3 inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink shadow-card lg:left-auto lg:right-14">
          <Icon name="globe" size={17} /> Ver en 3D
        </Link>
      </div>
      <aside
        className="glass relative z-10 border-x-0 px-4 pb-32 pt-4 lg:absolute lg:bottom-4 lg:left-4 lg:top-4 lg:w-[400px] lg:overflow-y-auto lg:rounded-3xl lg:border lg:pb-4 lg:shadow-float"
        aria-label="Panel del atlas"
      >
        <AtlasPanel state={state} selection={selection} setSelection={select} onFocus={onFocus} />
      </aside>
    </div>
  );
}
