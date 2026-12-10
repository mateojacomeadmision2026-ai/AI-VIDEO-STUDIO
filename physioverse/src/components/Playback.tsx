import { useCallback, useEffect, useRef, useState } from 'react';
import { IconButton } from '@/design-system/components';
import type { PlaybackState } from '@/graphics/body/BodyViewer';
import { prefersReducedMotion, useSettings } from '@/stores/settingsStore';

/** Estado de reproducción compartido entre el visor 3D (ref, sin renders) y la interfaz. */
export function usePlayback(autoplay = true) {
  const settings = useSettings((s) => s.settings);
  const reduced = prefersReducedMotion(settings);
  const ref = useRef<PlaybackState>({ playing: autoplay && !reduced, speed: 1, phase: 0 });
  const [playing, setPlayingS] = useState(ref.current.playing);
  const [speed, setSpeedS] = useState(1);
  const [phase, setPhaseS] = useState(0);
  const setPlaying = useCallback((p: boolean) => { ref.current.playing = p; setPlayingS(p); }, []);
  const setSpeed = useCallback((s: number) => { ref.current.speed = s; setSpeedS(s); }, []);
  const setPhase = useCallback((p: number) => { ref.current.phase = ((p % 1) + 1) % 1; setPhaseS(ref.current.phase); }, []);
  const onPhase = useCallback((p: number) => setPhaseS(p), []);
  const reset = useCallback(() => { ref.current.phase = 0; setPhaseS(0); }, []);
  useEffect(() => { if (reduced) setPlaying(false); }, [reduced, setPlaying]);
  return { ref, playing, setPlaying, speed, setSpeed, phase, setPhase, onPhase, reset };
}

export type Playback = ReturnType<typeof usePlayback>;

export function PlaybackBar({ pb, label = 'Fase', format }: { pb: Playback; label?: string; format?: (p: number) => string }) {
  const step = 1 / 40;
  return (
    <div className="glass flex flex-wrap items-center gap-1 rounded-2xl px-2 py-1.5" role="group" aria-label="Controles de reproducción">
      <IconButton icon="stepBack" label="Fotograma anterior" onClick={() => { pb.setPlaying(false); pb.setPhase(pb.ref.current.phase - step); }} />
      <IconButton icon={pb.playing ? 'pause' : 'play'} label={pb.playing ? 'Pausar' : 'Reproducir'} onClick={() => pb.setPlaying(!pb.playing)} active={pb.playing} />
      <IconButton icon="stepFwd" label="Fotograma siguiente" onClick={() => { pb.setPlaying(false); pb.setPhase(pb.ref.current.phase + step); }} />
      <IconButton icon="reset" label="Reiniciar" onClick={pb.reset} />
      <label className="sr-only" htmlFor="pb-phase">{label}</label>
      <input id="pb-phase" type="range" min={0} max={0.999} step={0.001} value={pb.phase} className="range mx-1 w-32 flex-1 sm:w-48" onChange={(e) => { pb.setPlaying(false); pb.setPhase(Number(e.target.value)); }} aria-valuetext={format ? format(pb.phase) : `${Math.round(pb.phase * 100)} %`} />
      <span className="tabular w-16 text-right text-xs text-fg-2">{format ? format(pb.phase) : `${Math.round(pb.phase * 100)} %`}</span>
      <label className="sr-only" htmlFor="pb-speed">Velocidad</label>
      <select id="pb-speed" value={pb.speed} onChange={(e) => pb.setSpeed(Number(e.target.value))} className="h-9 rounded-full border border-line bg-surface-2 px-2 text-xs">
        {[0.1, 0.25, 0.5, 1, 1.5].map((s) => <option key={s} value={s}>{s === 1 ? 'Normal' : `×${s}`}</option>)}
      </select>
    </div>
  );
}
