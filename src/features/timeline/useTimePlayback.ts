import { useEffect } from 'react';
import { MAX_YEAR } from '@/domain/time/dates';
import { PLAY_STEP, useTime } from '@/store/time';

/** Reproducción animada del tiempo. Se detiene al llegar al presente. */
export function useTimePlayback() {
  const playing = useTime((s) => s.playing);
  const speed = useTime((s) => s.speed);
  const zoom = useTime((s) => s.zoom);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const s = useTime.getState();
      if (s.year >= MAX_YEAR) {
        s.setPlaying(false);
        return;
      }
      s.shift(PLAY_STEP[zoom]);
    }, 700 / speed);
    return () => clearInterval(id);
  }, [playing, speed, zoom]);
}
