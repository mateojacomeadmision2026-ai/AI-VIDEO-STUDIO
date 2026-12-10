import { useMemo, useState } from 'react';
import type { Exercise } from '@/data/exercises';
import { exercisePose, applyGround } from '@/simulation-engine/animation';
import { gaitPoseAngles } from '@/biomechanics/gait';
import { BodyViewer, layersFromPreset } from '@/graphics/body/BodyViewer';
import type { ViewName } from '@/graphics/scene/CameraRig';
import { PlaybackBar, usePlayback } from '@/components/Playback';
import { Badge, ModelTag, Segmented } from '@/design-system/components';
import type { Pose } from '@/simulation-engine/rig';

/** Reproductor 3D de un ejercicio: cámara giratoria, vistas, cámara lenta, trayectoria y estructuras resaltadas. */
export function ExercisePlayer({ ex, height = 'h-[52vh] min-h-[360px]', compact = false }: { ex: Exercise; height?: string; compact?: boolean }) {
  const pb = usePlayback(true);
  const anim = ex.animation;
  const [view, setView] = useState<ViewName>(anim.camera.view);
  const [showTrack, setShowTrack] = useState(true);
  const [preset, setPreset] = useState<'muscular' | 'esqueleto' | 'superficie'>('muscular');
  const isGait = ex.id === 'caminata-aerobica';

  const poseFn = useMemo(() => {
    if (isGait) return (t: number): Pose => applyGround({ angles: gaitPoseAngles(t * 100, 'referencia') }, 'auto-y');
    return (t: number) => exercisePose(anim, t);
  }, [anim, isGait]);

  const activationFn = useMemo(() => (t: number) => {
    const k = 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * 2));
    const out: Record<string, number> = {};
    for (const m of ex.primary) out[m] = k;
    for (const m of ex.secondary) out[m] = k * 0.45;
    return out;
  }, [ex]);

  const highlight = useMemo(() => Object.fromEntries((ex.structures ?? []).map((s) => [s, '#4cc3ff'])), [ex]);
  const focus = useMemo(() => ({ ...anim.camera, view }), [anim.camera, view]);
  const layers = useMemo(() => layersFromPreset(preset), [preset]);

  return (
    <div className="space-y-2">
      <div className={`card relative overflow-hidden p-0 ${height}`}>
        <BodyViewer
          label={`Demostración 3D del ejercicio ${ex.name}`}
          poseFn={poseFn}
          durationSec={isGait ? 1.1 : anim.durationSec}
          playbackRef={pb.ref}
          onPhase={pb.onPhase}
          focus={focus}
          layers={layers}
          activationFn={activationFn}
          highlight={highlight}
          track={showTrack ? anim.track ?? null : null}
          interactive={false}
        />
        <div className="absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3">
          <Segmented label="Vista" value={view} onChange={setView} options={[{ id: 'anterior', label: 'Frontal' }, { id: 'lateral', label: 'Lateral' }, { id: 'posterior', label: 'Posterior' }]} />
          {!compact && <Segmented label="Capa" value={preset} onChange={setPreset} options={[{ id: 'muscular', label: 'Músculos' }, { id: 'esqueleto', label: 'Huesos' }, { id: 'superficie', label: 'Piel' }]} />}
        </div>
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
          <ModelTag kind="activacion-ilustrativa" />
          {anim.track && <button className="chip bg-elevated" onClick={() => setShowTrack((s) => !s)} aria-pressed={showTrack}>{showTrack ? 'Ocultar' : 'Mostrar'} trayectoria ({anim.track.label})</button>}
        </div>
      </div>
      <PlaybackBar pb={pb} />
      {!compact && <p className="text-[11.5px] text-fg-3"><Badge>Demostración del modelo</Badge> La animación usa un rig simplificado y un apoyo cinemático en el suelo; no es una captura de movimiento real. El brillo de los músculos indica su participación de forma ilustrativa, no actividad electromiográfica medida.</p>}
    </div>
  );
}
