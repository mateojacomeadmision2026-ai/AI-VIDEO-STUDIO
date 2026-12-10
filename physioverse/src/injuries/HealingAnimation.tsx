import { useEffect, useRef, useState } from 'react';
import { HEALING_STAGES } from '@/data/injuries';
import { Button, ModelTag } from '@/design-system/components';
import { prefersReducedMotion, useSettings } from '@/stores/settingsStore';

/**
 * Animación CONCEPTUAL de la reparación tisular (SVG). Muestra la secuencia y el aspecto
 * cualitativo de cada fase; no es una simulación fisiológica cuantitativa ni tiene escala temporal.
 */
export function HealingAnimation() {
  const reduced = prefersReducedMotion(useSettings((s) => s.settings));
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const raf = useRef(0);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const loop = (now: number) => { setT((x) => (x + (now - last) / 14000) % 1); last = now; raf.current = requestAnimationFrame(loop); };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);
  const stage = Math.min(3, Math.floor(t * 4));
  const local = t * 4 - stage;
  const fibers = Array.from({ length: 26 }, (_, i) => i);
  const rnd = (i: number) => (Math.sin(i * 12.9898) * 43758.5453) % 1;
  const organisation = stage < 2 ? 0 : stage === 2 ? local * 0.4 : 0.4 + local * 0.6;
  return (
    <div>
      <svg viewBox="0 0 600 220" className="w-full rounded-2xl border border-line bg-surface-2" role="img" aria-label={`Fase de reparación: ${HEALING_STAGES[stage]!.name}`}>
        {/* tejido sano a ambos lados */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={`a${i}`} x1="20" x2="220" y1={40 + i * 20} y2={40 + i * 20} stroke="var(--color-muscle)" strokeWidth="6" strokeLinecap="round" opacity="0.8" />)}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={`b${i}`} x1="380" x2="580" y1={40 + i * 20} y2={40 + i * 20} stroke="var(--color-muscle)" strokeWidth="6" strokeLinecap="round" opacity="0.8" />)}
        {/* zona lesionada */}
        <rect x="225" y="30" width="150" height="160" rx="18" fill={stage === 0 ? '#b3261e44' : stage === 1 ? '#ff6b6b33' : '#e9e3d433'} />
        {stage === 0 && Array.from({ length: 30 }, (_, i) => <circle key={i} cx={240 + (Math.abs(rnd(i)) * 120)} cy={45 + Math.abs(rnd(i + 50)) * 130} r={3 + local * 2} fill="#b3261e" opacity={0.6} />)}
        {stage >= 1 && Array.from({ length: stage === 1 ? Math.round(6 + local * 14) : Math.max(0, Math.round(20 - (stage - 1) * 8 - local * 8)) }, (_, i) => (
          <g key={`c${i}`} transform={`translate(${240 + Math.abs(rnd(i + 7)) * 120} ${45 + Math.abs(rnd(i + 90)) * 130})`}>
            <circle r="6" fill="#f2c94c" opacity="0.85" /><circle r="2.2" fill="#a86400" />
          </g>
        ))}
        {stage >= 2 && fibers.map((i) => {
          const y = 40 + (i % 8) * 20 + (rnd(i) * 10) * (1 - organisation);
          const ang = (rnd(i + 3) - 0.5) * 70 * (1 - organisation);
          const len = 40 + 90 * (stage === 2 ? local : 1);
          const x = 240 + Math.abs(rnd(i + 11)) * (130 - len * 0.6);
          return <line key={`f${i}`} x1={x} y1={y} x2={x + len * Math.cos((ang * Math.PI) / 180)} y2={y + len * Math.sin((ang * Math.PI) / 180)} stroke={organisation > 0.5 ? '#e9e3d4' : '#d9c9a8'} strokeWidth={2 + organisation * 2} strokeLinecap="round" opacity="0.9" />;
        })}
        <text x="300" y="212" textAnchor="middle" fontSize="13" fill="var(--pv-fg)" fontWeight="600">{HEALING_STAGES[stage]!.name}</text>
      </svg>
      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        {HEALING_STAGES.map((s, i) => (
          <button key={s.id} onClick={() => { setPlaying(false); setT(i / 4 + 0.15); }} className={`rounded-2xl border p-3 text-left transition ${i === stage ? 'border-accent bg-accent-soft' : 'border-line'}`}>
            <p className="text-sm font-semibold">{i + 1}. {s.name}</p>
            <p className="mt-1 text-xs leading-snug text-fg-2">{s.description}</p>
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" icon={playing ? 'pause' : 'play'} onClick={() => setPlaying(!playing)}>{playing ? 'Pausar' : 'Reproducir'}</Button>
        <ModelTag kind="simulacion-didactica" />
        <span className="text-xs text-fg-3">Animación conceptual: las fases se superponen en el tiempo y su duración varía según el tejido y la persona. Leyenda: rojo = sangre/coágulo, amarillo = células inflamatorias, beige = colágeno (desorganizado → orientado).</span>
      </div>
    </div>
  );
}
