import { useEffect, useMemo, useRef, useState } from 'react';
import { adjacentEventYear, db } from '@/data/repository';
import { formatYear, MAX_YEAR, MIN_YEAR, parseYearInput } from '@/domain/time/dates';
import { useTime, ZOOM_LABELS, type TimeZoom } from '@/store/time';
import { toast } from '@/store/toast';
import { Chip, cx, IconButton } from '@/components/ui/primitives';
import { posToYear, SLIDER_MAX, ticksFor, windowFor, yearToPos } from './scale';
import { useTimePlayback } from './useTimePlayback';

const ZOOMS: TimeZoom[] = ['todo', 'milenio', 'siglo', 'decada'];
const SPEEDS = [0.5, 1, 2, 4] as const;

function YearDisplay({ compact }: { compact?: boolean }) {
  const year = useTime((s) => s.year);
  const setYear = useTime((s) => s.setYear);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);
  const commit = () => {
    const y = parseYearInput(text);
    if (y === null) toast('Año no válido. Ejemplos: 1492, 117 d. C., 2500 a. C.', 'error');
    else setYear(y);
    setEditing(false);
  };
  if (editing) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); commit(); }} className="flex items-center gap-2">
        <label className="sr-only" htmlFor="year-input">Escribe un año</label>
        <input
          id="year-input"
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
          placeholder="p. ej. 2500 a. C."
          className={cx('w-48 rounded-xl border border-accent bg-surface-2 px-3 font-display font-semibold text-ink focus:outline-none', compact ? 'h-10 text-xl' : 'h-12 text-2xl')}
        />
      </form>
    );
  }
  return (
    <button
      type="button"
      onClick={() => { setText(formatYear(year, { explicitEra: true })); setEditing(true); }}
      className="group text-left"
      aria-label={`Año seleccionado: ${formatYear(year, { explicitEra: true })}. Pulsa para escribir otro año.`}
    >
      <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Año</span>
      <span className={cx('font-display font-semibold tabular-nums tracking-tight text-ink group-hover:text-accent', compact ? 'text-3xl' : 'text-4xl sm:text-5xl')} data-testid="year-display">
        {formatYear(year, { explicitEra: true })}
      </span>
    </button>
  );
}

/**
 * Máquina del tiempo: deslizador, navegación por año/siglo/milenio, saltos a
 * acontecimientos, zoom temporal y reproducción animada.
 */
export function TimeMachine({ compact = false, className }: { compact?: boolean; className?: string }) {
  useTimePlayback();
  const { year, zoom, playing, speed, setYear, shift, setZoom, setPlaying, setSpeed } = useTime();
  const [center, setCenter] = useState(year);
  // La ventana se recentra cuando el año sale de ella o cambia el zoom.
  const win = useMemo(() => windowFor(zoom, center), [zoom, center]);
  useEffect(() => {
    if (year < win.from || year > win.to) setCenter(year);
  }, [year, win.from, win.to]);
  const pos = yearToPos(year, win);
  const ticks = ticksFor(win);
  const eventMarks = useMemo(
    () => db.events.filter((e) => e.date.start.y >= win.from && e.date.start.y <= win.to).map((e) => ({ id: e.id, p: yearToPos(e.date.start.y, win), r: e.relevance })),
    [win],
  );
  const jump = (dir: 1 | -1) => {
    const y = adjacentEventYear(year, dir);
    if (y === undefined) toast(dir === 1 ? 'No hay acontecimientos posteriores registrados.' : 'No hay acontecimientos anteriores registrados.');
    else setYear(y);
  };

  return (
    <div className={cx('flex flex-col gap-3', className)} aria-label="Máquina del tiempo" role="group">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <YearDisplay compact={compact} />
        <div className="flex items-center gap-1">
          <IconButton icon="skipBack" label="Acontecimiento anterior" onClick={() => jump(-1)} />
          <IconButton icon={playing ? 'pause' : 'play'} label={playing ? 'Pausar' : 'Reproducir el paso del tiempo'} active={playing} size={44} onClick={() => setPlaying(!playing)} />
          <IconButton icon="skipForward" label="Acontecimiento siguiente" onClick={() => jump(1)} />
          {!compact && (
            <label className="ml-1 flex items-center gap-1 text-xs text-muted">
              <span className="sr-only">Velocidad de reproducción</span>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value) as typeof speed)}
                className="h-9 rounded-full border border-line bg-surface-2 px-2 text-sm text-ink"
                aria-label="Velocidad de reproducción"
              >
                {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
              </select>
            </label>
          )}
        </div>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-x-[13px] top-[30px] h-2" aria-hidden>
          {eventMarks.map((m) => (
            <span key={m.id} className="absolute top-0 w-px bg-gold" style={{ left: `${(m.p / SLIDER_MAX) * 100}%`, height: m.r === 3 ? 8 : 5, opacity: m.r === 3 ? 0.9 : 0.5 }} />
          ))}
        </div>
        <input
          type="range"
          className="time-range"
          min={0}
          max={SLIDER_MAX}
          step={win.compressed ? 0.25 : SLIDER_MAX / Math.max(1, win.to - win.from)}
          value={pos}
          onChange={(e) => setYear(posToYear(Number(e.target.value), win))}
          onKeyDown={(e) => {
            // Teclado: flechas = 1 año (o 10 en vista completa), RePág/AvPág = siglo.
            const step = win.compressed ? 10 : 1;
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); shift(step); }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); shift(-step); }
            if (e.key === 'PageUp') { e.preventDefault(); shift(100); }
            if (e.key === 'PageDown') { e.preventDefault(); shift(-100); }
            if (e.key === 'Home') { e.preventDefault(); setYear(win.from); }
            if (e.key === 'End') { e.preventDefault(); setYear(win.to); }
          }}
          style={{ ['--fill' as string]: `${(pos / SLIDER_MAX) * 100}%` }}
          aria-label="Deslizador temporal"
          aria-valuetext={formatYear(year, { explicitEra: true })}
          data-testid="time-slider"
        />
        <div className="relative mx-[13px] h-4 text-[11px] text-faint" aria-hidden>
          {ticks.map((t) => {
            const left = (yearToPos(t, win) / SLIDER_MAX) * 100;
            return (
              <span key={t} className={cx('absolute whitespace-nowrap tabular-nums', left < 4 ? 'translate-x-[-13px]' : left > 96 ? 'translate-x-[calc(-100%+13px)]' : '-translate-x-1/2')} style={{ left: `${left}%` }}>
                {t === MIN_YEAR ? '10 000 a. C.' : t === MAX_YEAR ? 'Hoy' : formatYear(t)}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center rounded-full border border-line bg-surface-2 p-0.5" role="group" aria-label="Desplazamiento rápido">
          <IconButton icon="chevronsLeft" label="Retroceder un milenio" size={34} onClick={() => shift(-1000)} />
          <IconButton icon="chevronLeft" label="Retroceder un siglo" size={34} onClick={() => shift(-100)} />
          <button type="button" onClick={() => shift(-1)} className="h-[34px] rounded-full px-2 text-xs font-semibold text-muted hover:text-ink" aria-label="Retroceder un año">−1</button>
          <button type="button" onClick={() => shift(1)} className="h-[34px] rounded-full px-2 text-xs font-semibold text-muted hover:text-ink" aria-label="Avanzar un año">+1</button>
          <IconButton icon="chevronRight" label="Avanzar un siglo" size={34} onClick={() => shift(100)} />
          <IconButton icon="chevronsRight" label="Avanzar un milenio" size={34} onClick={() => shift(1000)} />
        </div>
        {!compact && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="group" aria-label="Zoom temporal">
            {ZOOMS.map((z) => (
              <Chip key={z} active={zoom === z} onClick={() => { setZoom(z); setCenter(year); }}>{ZOOM_LABELS[z]}</Chip>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
