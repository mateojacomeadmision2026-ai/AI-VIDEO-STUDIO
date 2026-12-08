import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useAtlasState } from '@/features/atlas/useAtlasState';
import { SelectionCard } from '@/features/atlas/AtlasPanel';
import type { MapSelection } from '@/features/atlas/AtlasMap';
import { TimeMachine } from '@/features/timeline/TimeMachine';
import { hasWebGL, isLowPower } from '@/features/globe/geo';
import { usePrefs, resolveTheme } from '@/store/prefs';
import { getCivilization, getEvent } from '@/data/repository';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/primitives';

const Globe = lazy(() => import('@/features/globe/Globe'));

function cssVar(name: string, fallback: string) {
  if (typeof document === 'undefined') return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

/** Globo 3D: misma base de datos y mismos filtros que el atlas 2D. */
export default function GlobePage() {
  const state = useAtlasState();
  const [selection, setSelection] = useState<MapSelection | null>(null);
  const [focus, setFocus] = useState<{ lng: number; lat: number; nonce: number } | null>(null);
  const nonce = useRef(0);
  const { globeQuality, reducedMotion, theme, setGlobeQuality } = usePrefs();
  const [webgl] = useState(() => hasWebGL());
  const quality: 'alta' | 'baja' = globeQuality === 'auto' ? (isLowPower() ? 'baja' : 'alta') : globeQuality;
  const prefersReduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [palette, setPalette] = useState({ ocean: '#122038', land: '#1b2333', line: '#8da2c0', gold: '#d6b26e', accent: '#5b9bff' });

  useEffect(() => {
    const t = setTimeout(() => {
      const dark = resolveTheme(theme) === 'dark';
      setPalette({
        ocean: dark ? '#122038' : '#cfdbe9',
        land: cssVar('--color-surface-2', '#1b2333'),
        line: dark ? '#8da2c0' : '#3a5277',
        gold: cssVar('--gold', '#d6b26e'),
        accent: cssVar('--blue', '#5b9bff'),
      });
    }, 0);
    return () => clearTimeout(t);
  }, [theme]);

  const select = useCallback((s: MapSelection | null) => {
    setSelection(s);
    if (!s) return;
    const loc = s.kind === 'event' ? getEvent(s.id)?.location : s.kind === 'civilization' ? getCivilization(s.id)?.center : undefined;
    if (loc) { nonce.current += 1; setFocus({ lng: loc.lng, lat: loc.lat, nonce: nonce.current }); }
  }, []);

  const notIn3D = useMemo(() => [
    'Las áreas aproximadas se dibujan solo como contorno discontinuo (sin relleno).',
    'Las ventanas emergentes al pasar el cursor y la geografía detallada (escala 1:50 M) solo están en el atlas 2D.',
  ], []);

  return (
    <div className="relative flex flex-col lg:block lg:h-[calc(100dvh-3.5rem)]">
      <h1 className="sr-only">Globo terráqueo 3D</h1>
      <div className="relative h-[55dvh] min-h-[340px] bg-bg lg:absolute lg:inset-y-0 lg:left-[400px] lg:right-0 lg:h-auto" data-testid="globe">
        {webgl ? (
          <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-muted">Cargando globo…</div>}>
            <Globe data={state.data} selection={selection} onSelect={select} quality={quality} reducedMotion={reducedMotion || prefersReduced} palette={palette} focus={focus} />
          </Suspense>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center" role="alert">
            <Icon name="globe" size={40} className="text-faint" />
            <p className="max-w-sm text-sm text-muted">Tu navegador o dispositivo no permite WebGL, necesario para el globo 3D. Puedes usar el atlas 2D, que contiene los mismos datos.</p>
            <Link to="/atlas" className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-white">Abrir atlas 2D</Link>
          </div>
        )}
        <Link to="/atlas" className="glass absolute left-3 top-3 inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink shadow-card lg:left-auto lg:right-4">
          <Icon name="map" size={17} /> Ver en 2D
        </Link>
      </div>
      <aside className="glass relative z-10 border-x-0 px-4 pb-32 pt-4 lg:absolute lg:bottom-4 lg:left-4 lg:top-4 lg:w-[380px] lg:overflow-y-auto lg:rounded-3xl lg:border lg:pb-4 lg:shadow-float" aria-label="Panel del globo">
        <div className="flex flex-col gap-4">
          <TimeMachine />
          <p className="text-xs text-muted">
            {state.data.counts.events} acontecimientos · {state.data.counts.civilizations} civilizaciones · {state.data.counts.routes} rutas visibles. Arrastra para girar y usa la rueda o el gesto de pellizco para acercar.
          </p>
          {selection && <SelectionCard selection={selection} onClose={() => setSelection(null)} />}
          <div className="rounded-2xl border border-line p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Calidad del globo</div>
            <div className="flex gap-2" role="radiogroup" aria-label="Calidad del globo">
              {(['auto', 'alta', 'baja'] as const).map((q) => (
                <Button key={q} size="sm" variant={globeQuality === q ? 'primary' : 'secondary'} onClick={() => setGlobeQuality(q)} role="radio" aria-checked={globeQuality === q}>
                  {q === 'auto' ? `Automática (${quality})` : q === 'alta' ? 'Alta' : 'Ahorro'}
                </Button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-surface-2 p-3 text-xs leading-relaxed text-muted">
            <div className="mb-1 font-semibold text-ink">Diferencias con el atlas 2D</div>
            <ul className="list-disc space-y-1 pl-4">{notIn3D.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="mt-2">La geografía de fondo es la actual (Natural Earth). Ninguna línea representa una frontera histórica.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
