import { createRoot } from 'react-dom/client';
import { useRef } from 'react';
import { SceneCanvas } from '@/graphics/scene/SceneCanvas';
import { CameraRig, type ViewName } from '@/graphics/scene/CameraRig';
import { BodyModel } from '@/graphics/body/BodyModel';
import { defaultLayers, LAYER_PRESETS } from '@/anatomy/registry';
import type { Pose } from '@/simulation-engine/rig';
import '@/design-system/index.css';

const params = new URLSearchParams(location.search);
const view = (params.get('view') ?? 'anterior') as ViewName;
const preset = params.get('preset') ?? 'muscular';
const tx = Number(params.get('tx') ?? 0), ty = Number(params.get('ty') ?? 0.95), dist = Number(params.get('d') ?? 2.6);
const poseParam = params.get('pose');

function App() {
  const angles: Record<string, number> = poseParam ? JSON.parse(poseParam) : {};
  const poseRef = useRef<Pose>({ angles });
  const layers = defaultLayers();
  const p = LAYER_PRESETS.find((x) => x.id === preset)!;
  for (const [k, v] of Object.entries(p.layers)) layers[k as keyof typeof layers].visible = v!;
  return (
    <div style={{ height: '100vh' }} className="scene-bg">
      <SceneCanvas label="preview">
        <CameraRig focus={{ target: [tx, ty, 0], distance: dist, view }} reducedMotion />
        <BodyModel poseRef={poseRef} layers={layers} />
      </SceneCanvas>
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
