import { Component, Suspense, useCallback, useState, type ReactNode } from 'react';
import { Canvas, type CanvasProps } from '@react-three/fiber';
import { AdaptiveDpr, Environment, Lightformer } from '@react-three/drei';
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three';
import { qualityProfile, useSettings } from '@/stores/settingsStore';
import { isWebGLAvailable } from './webgl';
import { Button } from '../ui/Button';

class SceneErrorBoundary extends Component<{ children: ReactNode; onReset: () => void }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <SceneMessage title="La escena 3D no pudo cargarse" body={this.state.error.message}>
          <Button variant="primary" icon="reset" onClick={() => { this.setState({ error: null }); this.props.onReset(); }}>
            Reintentar
          </Button>
        </SceneMessage>
      );
    }
    return this.props.children;
  }
}

export function SceneMessage({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  return (
    <div className="absolute inset-0 grid place-items-center p-6 text-center" role="alert">
      <div className="glass max-w-sm rounded-3xl p-6">
        <p className="text-base font-semibold text-white">{title}</p>
        {body && <p className="mt-2 text-sm text-ink-300">{body}</p>}
        {children && <div className="mt-4 flex justify-center gap-2">{children}</div>}
      </div>
    </div>
  );
}

/** Entorno de iluminación generado localmente (sin descargas), apto para uso offline. */
export function StudioEnvironment({ resolution }: { resolution: number }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <Lightformer intensity={2.2} position={[0, 5, -2]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} color="#ffffff" />
      <Lightformer intensity={0.9} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#bcd6ff" />
      <Lightformer intensity={0.6} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#ffffff" />
      <Lightformer form="ring" intensity={1.2} position={[0, 2, 5]} scale={3} color="#9cc7ff" />
    </Environment>
  );
}

export interface SceneCanvasProps extends Omit<CanvasProps, 'children'> {
  children: ReactNode;
  label: string;
  environment?: boolean;
  fallback?: ReactNode;
}

/**
 * Lienzo 3D común: aplica el perfil de calidad, gestiona la pérdida del contexto WebGL,
 * muestra alternativas si WebGL no está disponible y libera recursos al desmontar (R3F
 * llama a dispose() sobre geometrías y materiales declarados en JSX).
 */
export function SceneCanvas({ children, label, environment = true, fallback, camera, ...rest }: SceneCanvasProps) {
  const prefs = useSettings((s) => s.prefs);
  const q = qualityProfile(prefs.quality);
  const [lost, setLost] = useState(false);
  const [generation, setGeneration] = useState(0);
  const restart = useCallback(() => { setLost(false); setGeneration((g) => g + 1); }, []);

  if (!isWebGLAvailable()) {
    return (
      <div className="relative h-full w-full">
        {fallback}
        <SceneMessage title="WebGL no está disponible" body="Tu navegador o dispositivo no permite gráficos 3D. Puedes usar la lista accesible de esta sección." />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full" role="img" aria-label={label}>
      <SceneErrorBoundary onReset={restart}>
        <Canvas
          key={`${generation}-${prefs.antialias}`}
          dpr={q.dpr}
          shadows={q.shadows ? 'percentage' : false}
          camera={camera ?? { position: [0, 1.5, 6], fov: 40, near: 0.05, far: 200 }}
          gl={{ antialias: prefs.antialias, powerPreference: 'high-performance', alpha: true, preserveDrawingBuffer: false }}
          onCreated={({ gl }) => {
            gl.toneMapping = ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
            gl.outputColorSpace = SRGBColorSpace;
            const el = gl.domElement;
            el.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setLost(true); }, { once: true });
          }}
          {...rest}
        >
          <AdaptiveDpr pixelated={false} />
          <Suspense fallback={null}>
            {environment && <StudioEnvironment resolution={q.envResolution} />}
            {children}
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
      {lost && (
        <SceneMessage title="Se perdió el contexto gráfico" body="El sistema liberó la memoria de la GPU (frecuente en móviles al cambiar de app). Tu progreso no se ha perdido.">
          <Button variant="primary" icon="reset" onClick={restart}>Restaurar escena</Button>
        </SceneMessage>
      )}
    </div>
  );
}
