import { useEffect, useRef } from 'react';
import type { VitalTargets } from '@/simulations/physiology/vitals';
import { MonitorEngine, drawMonitor } from './monitorEngine';

/** Monitor 2D educativo con curvas animadas. Pausa el dibujo cuando la pestaña no es visible. */
export function VitalsMonitor({ targets, className = '' }: { targets: VitalTargets; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<MonitorEngine | null>(null);
  engine.current ??= new MonitorEngine(targets);
  useEffect(() => engine.current?.setTargets(targets), [targets]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const c = canvas.current;
      const e = engine.current;
      if (c && e) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = c.clientWidth, h = c.clientHeight;
        if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
        e.advance((t - last) / 1000);
        const ctx = c.getContext('2d');
        if (ctx) drawMonitor(ctx, c.width, c.height, e);
      }
      last = t;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvas} className={`block w-full rounded-2xl ${className}`} style={{ aspectRatio: '16 / 9' }} role="img" aria-label="Monitor de constantes simuladas de un paciente ficticio" />;
}
