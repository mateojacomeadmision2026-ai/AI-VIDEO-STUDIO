import { useEffect, useRef } from 'react';
import { CameraControls, ContactShadows } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { useAtlas } from '@/stores/atlasStore';
import { VIEWS } from './views';
import { ORGAN_BY_ID } from '@/educational-content/organs';
import { useSettings } from '@/stores/settingsStore';
import { AbdomenModel } from './AbdomenModel';

export function AtlasScene({ onPick, detail, labels }: { onPick: (id: string) => void; detail: number; labels: boolean }) {
  const ref = useRef<CameraControls>(null);
  const viewNonce = useAtlas((s) => s.viewNonce);
  const focusNonce = useAtlas((s) => s.focusNonce);
  const reduced = useSettings((s) => s.prefs.reducedMotion);

  useEffect(() => {
    const v = VIEWS[useAtlas.getState().view];
    void ref.current?.setLookAt(...v, !reduced);
  }, [viewNonce, reduced]);

  useEffect(() => {
    if (focusNonce === 0) return;
    const id = useAtlas.getState().selectedId;
    const info = id ? ORGAN_BY_ID[id] : undefined;
    if (!info) return;
    const [x, y, z] = info.anchor;
    const back = info.layer === 'vessels';
    void ref.current?.setLookAt(x * 1.4, y + 0.4, back ? z - 3.2 : z + 3.4, x, y, z, !reduced);
  }, [focusNonce, reduced]);

  // Gancho de pruebas E2E: proyecta el punto de anclaje de un órgano a coordenadas del lienzo.
  const { camera, size } = useThree();
  useEffect(() => {
    const w = window as unknown as { __sxAtlasProject?: (id: string) => { x: number; y: number } | null };
    w.__sxAtlasProject = (id) => {
      const info = ORGAN_BY_ID[id];
      if (!info) return null;
      const p = new Vector3(...info.anchor).project(camera);
      return { x: ((p.x + 1) / 2) * size.width, y: ((1 - p.y) / 2) * size.height };
    };
    return () => { delete w.__sxAtlasProject; };
  }, [camera, size]);

  return (
    <>
      <color attach="background" args={['#0a0d12']} />
      <fog attach="fog" args={['#0a0d12', 11, 26]} />
      <hemisphereLight args={['#dfe9ff', '#1b1f27', 0.55]} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#9cc7ff" />
      <AbdomenModel interactive showLabels={labels} onPick={onPick} detail={detail} />
      <ContactShadows position={[0, -2.25, 0]} opacity={0.45} scale={8} blur={2.6} far={3} resolution={512} />
      <CameraControls
        ref={ref}
        makeDefault
        minDistance={1.6}
        maxDistance={14}
        dollySpeed={0.6}
        smoothTime={reduced ? 0 : 0.35}
      />
    </>
  );
}
