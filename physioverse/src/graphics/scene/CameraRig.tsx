import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export type ViewName = 'anterior' | 'posterior' | 'lateral' | 'medial' | 'superior' | 'lateral-der';

export interface CameraTarget {
  target: [number, number, number];
  distance: number;
  view: ViewName;
  /** Cambia para forzar un nuevo enfoque aunque el destino sea igual. */
  nonce?: number;
}

const DIRS: Record<ViewName, Vector3> = {
  anterior: new Vector3(0, 0.08, 1),
  posterior: new Vector3(0, 0.08, -1),
  lateral: new Vector3(1, 0.06, 0.08),
  'lateral-der': new Vector3(-1, 0.06, 0.08),
  medial: new Vector3(-1, 0.06, 0.08),
  superior: new Vector3(0.001, 1, 0.12),
};

/**
 * Cámara orbital con amortiguación y transiciones suaves hacia vistas predefinidas.
 * Admite ratón, trackpad y gestos táctiles (rotar con un dedo, zoom y desplazamiento con dos).
 */
export function CameraRig({ focus, autoRotate = false, minDistance = 0.15, maxDistance = 6, reducedMotion = false }: { focus: CameraTarget; autoRotate?: boolean; minDistance?: number; maxDistance?: number; reducedMotion?: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const anim = useRef<{ fromP: Vector3; toP: Vector3; fromT: Vector3; toT: Vector3; t: number } | null>(null);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const toT = new Vector3(...focus.target);
    const toP = toT.clone().addScaledVector(DIRS[focus.view].clone().normalize(), focus.distance);
    if (reducedMotion) {
      camera.position.copy(toP);
      c.target.copy(toT);
      c.update();
      invalidate();
      return;
    }
    anim.current = { fromP: camera.position.clone(), toP, fromT: c.target.clone(), toT, t: 0 };
    invalidate();
  }, [focus.target, focus.distance, focus.view, focus.nonce, camera, invalidate, reducedMotion]);

  useFrame((_, dt) => {
    const a = anim.current;
    const c = controls.current;
    if (a && c) {
      a.t = Math.min(1, a.t + dt / 0.75);
      const e = 1 - Math.pow(1 - a.t, 3);
      camera.position.lerpVectors(a.fromP, a.toP, e);
      c.target.lerpVectors(a.fromT, a.toT, e);
      c.update();
      if (a.t >= 1) anim.current = null;
      invalidate();
    }
    if (autoRotate && c && !a) {
      c.update();
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.12}
      rotateSpeed={0.7}
      zoomSpeed={0.8}
      panSpeed={0.6}
      minDistance={minDistance}
      maxDistance={maxDistance}
      autoRotate={autoRotate}
      autoRotateSpeed={0.6}
      onChange={() => invalidate()}
    />
  );
}
