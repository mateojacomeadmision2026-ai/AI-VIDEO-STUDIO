import { Component, Suspense, useCallback, useState, type ReactNode } from 'react';
import { Canvas, type CanvasProps } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { ACESFilmicToneMapping, PCFSoftShadowMap, SRGBColorSpace } from 'three';
import { qualityProfile, useSettings } from '@/stores/settingsStore';
import { isWebGLAvailable } from './webgl';

class SceneErrorBoundary extends Component<{ children: ReactNode; onReset: () => void }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error)
      return (
        <SceneMessage title="La escena 3D no pudo cargarse" body={this.state.error.message}>
          <button className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-fg" onClick={() => { this.setState({ error: null }); this.props.onReset(); }}>
            Reintentar
          </button>
        </SceneMessage>
      );
    return this.props.children;
  }
}

export function SceneMessage({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  return (
    <div className="absolute inset-0 z-10 grid place-items-center p-6 text-center" role="alert">
      <div className="glass max-w-sm rounded-3xl p-6">
        <p className="text-base font-semibold">{title}</p>
        {body && <p className="mt-2 text-sm text-fg-2">{body}</p>}
        {children && <div className="mt-4 flex justify-center gap-2">{children}</div>}
      </div>
    </div>
  );
}

/** Iluminación de estudio clínico generada localmente (sin descargas), válida sin conexión. */
export function ClinicalStudio({ resolution }: { resolution: number }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <Lightformer intensity={2.4} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[8, 5, 1]} color="#ffffff" />
      <Lightformer intensity={1.1} position={[-5, 1.5, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#d6e6ff" />
      <Lightformer intensity={0.8} position={[5, 1.5, 1]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#fff3e6" />
      <Lightformer form="ring" intensity={1.3} position={[0, 2, 6]} scale={3} color="#bcdcff" />
      <Lightformer intensity={0.5} position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} color="#8899aa" />
    </Environment>
  );
}

export interface SceneCanvasProps extends Omit<CanvasProps, 'children'> {
  children: ReactNode;
  label: string;
  fallback?: ReactNode;
  floor?: boolean;
  floorY?: number;
}

/**
 * Lienzo 3D común: aplica el perfil de calidad, renderiza bajo demanda (ahorra batería),
 * gestiona la pérdida del contexto WebGL y ofrece una alternativa si WebGL no está disponible.
 */
export function SceneCanvas({ children, label, fallback, camera, floor = true, floorY = 0, ...rest }: SceneCanvasProps) {
  const settings = useSettings((s) => s.settings);
  const q = qualityProfile(settings);
  const [lost, setLost] = useState(false);
  const [generation, setGeneration] = useState(0);
  const restart = useCallback(() => { setLost(false); setGeneration((g) => g + 1); }, []);

  if (!isWebGLAvailable())
    return (
      <div className="relative h-full w-full">
        {fallback}
        <SceneMessage title="WebGL no está disponible" body="Tu navegador o dispositivo no permite gráficos 3D. Usa la lista accesible y las alternativas 2D de esta sección." />
      </div>
    );

  return (
    <div className="relative h-full w-full" role="img" aria-label={label}>
      <SceneErrorBoundary onReset={restart}>
        <Canvas
          key={`${generation}-${settings.quality}`}
          frameloop="demand"
          dpr={q.dpr}
          shadows={q.shadows ? { type: PCFSoftShadowMap } : false}
          camera={camera ?? { position: [0, 1.1, 3.2], fov: 35, near: 0.02, far: 60 }}
          gl={{ antialias: q.antialias, powerPreference: 'high-performance', alpha: true, localClippingEnabled: true } as never}
          onCreated={({ gl }) => {
            gl.toneMapping = ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.0;
            gl.outputColorSpace = SRGBColorSpace;
            gl.localClippingEnabled = true;
            gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setLost(true); }, { once: true });
          }}
          {...rest}
        >
          <Suspense fallback={null}>
            <ClinicalStudio resolution={q.envResolution} />
            <hemisphereLight args={['#dfe9ff', '#2a2420', 0.35]} />
            <directionalLight
              position={[1.6, 3.2, 2.4]}
              intensity={1.4}
              castShadow={q.shadows}
              shadow-mapSize={[q.shadowMapSize, q.shadowMapSize]}
              shadow-bias={-0.0004}
              shadow-normalBias={0.02}
              shadow-camera-left={-1.2}
              shadow-camera-right={1.2}
              shadow-camera-top={2}
              shadow-camera-bottom={-0.2}
            />
            <directionalLight position={[-2, 1.5, -2]} intensity={0.55} color="#cfe0ff" />
            {floor && q.contactShadows && <ContactShadows position={[0, floorY, 0]} opacity={0.45} scale={3} blur={2.6} far={2} resolution={512} frames={1} />}
            {children}
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
      {lost && (
        <SceneMessage title="Se perdió el contexto gráfico" body="El sistema liberó la memoria gráfica (frecuente en móviles al cambiar de app). Tu progreso no se ha perdido.">
          <button className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-fg" onClick={restart}>Restaurar escena</button>
        </SceneMessage>
      )}
    </div>
  );
}
