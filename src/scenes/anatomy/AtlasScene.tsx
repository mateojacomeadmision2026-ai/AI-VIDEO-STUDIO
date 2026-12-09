import { useEffect, useRef } from 'react';
import { CameraControls, ContactShadows } from '@react-three/drei';
import { useAtlas, type AtlasView } from '@/stores/atlasStore';
import { ORGAN_BY_ID } from '@/educational-content/organs';
import { useSettings } from '@/stores/settingsStore';
import { AbdomenModel } from './AbdomenModel';

export const VIEW_LABEL: Record<AtlasView, string> = {
  anterior: 'Anterior',
  oblicua: 'Oblicua',
  'lateral-derecha': 'Lateral der.',
  'lateral-izquierda': 'Lateral izq.',
  superior: 'Superior',
  posterior: 'Posterior',
};

const VIEWS: Record<AtlasView, [number, number, number, number, number, number]> = {
  anterior: [0, 0.3, 6.4, 0, 0.1, 0],
  oblicua: [3.8, 2.4, 4.6, 0, 0.1, 0],
  // Lado derecho del paciente en −X.
  'lateral-derecha': [-6.4, 0.3, 0.2, 0, 0.1, 0],
  'lateral-izquierda': [6.4, 0.3, 0.2, 0, 0.1, 0],
  superior: [0, 6.8, 0.6, 0, 0, 0],
  posterior: [0, 0.3, -6.4, 0, 0.1, 0],
};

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

  return (
    <>
      <color attach="background" args={['#0a0d12']} />
      <fog attach="fog" args={['#0a0d12', 9, 22]} />
      <hemisphereLight args={['#dfe9ff', '#1b1f27', 0.55]} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#9cc7ff" />
      <AbdomenModel interactive showLabels={labels} onPick={onPick} detail={detail} />
      <ContactShadows position={[0, -2.25, 0]} opacity={0.45} scale={8} blur={2.6} far={3} resolution={512} />
      <CameraControls
        ref={ref}
        makeDefault
        minDistance={1.6}
        maxDistance={11}
        dollySpeed={0.6}
        smoothTime={reduced ? 0 : 0.35}
      />
    </>
  );
}
