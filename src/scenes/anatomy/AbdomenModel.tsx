import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { CanvasTexture, DoubleSide, RepeatWrapping, SRGBColorSpace, type BufferGeometry, type Texture } from 'three';
import { ORGAN_BY_ID, type LayerId } from '@/educational-content/organs';
import { isOrganVisible, useAtlas } from '@/stores/atlasStore';
import {
  aortaGeometry, appendixGeometry, gallbladderGeometry, ivcGeometry, largeIntestineGeometry, liverGeometry,
  smallIntestineGeometry, stomachGeometry, torsoShell, type ShellWindow,
} from './geometry';

const SUPERFICIAL: LayerId[] = ['skin', 'subcutaneous', 'muscle', 'peritoneum'];

function useDispose(items: (BufferGeometry | Texture | null)[]) {
  useEffect(() => () => items.forEach((i) => i?.dispose()), [items]);
}

function makeMuscleTexture(): Texture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#a63c43';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 3) {
    ctx.strokeStyle = `rgba(${i % 2 ? 255 : 60},${i % 2 ? 160 : 20},${i % 2 ? 160 : 30},${0.08 + (i % 7) * 0.012})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.bezierCurveTo(i + 6, 90, i - 6, 170, i + 2, 256);
    ctx.stroke();
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(6, 2);
  t.colorSpace = SRGBColorSpace;
  return t;
}

interface PartProps {
  id: string;
  geometry: BufferGeometry | BufferGeometry[];
  interactive: boolean;
  roughness?: number;
  map?: Texture | null;
  double?: boolean;
  baseOpacity?: number;
  identifyMode?: boolean;
  onPick?: (id: string) => void;
}

function Part({ id, geometry, interactive, roughness = 0.5, map = null, double = false, baseOpacity = 1, onPick }: PartProps) {
  const info = ORGAN_BY_ID[id];
  const selectedId = useAtlas((s) => s.selectedId);
  const hoveredId = useAtlas((s) => s.hoveredId);
  const transparentMode = useAtlas((s) => s.transparent);
  const visible = useAtlas((s) => (info ? isOrganVisible(s, id, info.layer) : true));
  const hover = useAtlas((s) => s.hover);
  if (!info || !visible) return null;

  const selected = selectedId === id;
  const hovered = hoveredId === id;
  const superficial = SUPERFICIAL.includes(info.layer);
  const opacity = transparentMode && superficial && !selected ? 0.16 : baseOpacity;
  const isTransparent = opacity < 1;
  const emissive = selected ? '#2f7bff' : hovered ? '#4fe0e6' : '#000000';
  const emissiveIntensity = selected ? 0.35 : hovered ? 0.18 : 0;
  const geos = Array.isArray(geometry) ? geometry : [geometry];

  const handlers = interactive
    ? {
        onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); hover(id); document.body.style.cursor = 'pointer'; },
        onPointerOut: () => { hover(null); document.body.style.cursor = ''; },
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          // Ignora clics que en realidad fueron arrastres de cámara.
          if (e.delta > 6) return;
          onPick?.(id);
        },
      }
    : {};

  return (
    <group name={id} userData={{ organId: id }}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} castShadow receiveShadow userData={{ organId: id }} {...handlers}>
          <meshStandardMaterial
            color={info.color}
            map={map}
            roughness={roughness}
            metalness={0}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            transparent={isTransparent}
            opacity={opacity}
            depthWrite={!isTransparent}
            side={double || superficial ? DoubleSide : undefined}
          />
        </mesh>
      ))}
    </group>
  );
}

function Label({ id, children }: { id: string; children: ReactNode }) {
  const info = ORGAN_BY_ID[id];
  const visible = useAtlas((s) => (info ? isOrganVisible(s, id, info.layer) : false));
  const selected = useAtlas((s) => s.selectedId === id);
  if (!info || !visible) return null;
  return (
    <Html position={info.anchor} center distanceFactor={4.2} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <div
        className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium shadow-lg backdrop-blur-md ${
          selected ? 'bg-clinical-500/90 text-white' : 'bg-ink-900/75 text-ink-100 ring-1 ring-white/10'
        }`}
      >
        {children}
      </div>
    </Html>
  );
}

/**
 * Monta las etiquetas un frame después del modelo. Con drei <Html> y React 19,
 * la primera etiqueta montada en el mismo commit que el Canvas podía perderse
 * (raíz desmontada de forma síncrona). Diferir el montaje lo evita.
 */
function DeferredLabels({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return ready ? <>{children}</> : null;
}

export interface AbdomenModelProps {
  interactive?: boolean;
  showLabels?: boolean;
  detail?: number;
  onPick?: (id: string) => void;
  /** Ignora la ventana de corte (p. ej., portada). */
  forceCutaway?: boolean;
}

export function AbdomenModel({ interactive = true, showLabels = false, detail = 1, onPick, forceCutaway }: AbdomenModelProps) {
  const storeCutaway = useAtlas((s) => s.cutaway);
  const cutaway = forceCutaway ?? storeCutaway;

  const geos = useMemo(() => {
    const w = (h: number, y0: number, y1: number): ShellWindow | null => (cutaway ? { halfAngle: h, y0, y1 } : null);
    const radial = Math.max(36, Math.round(72 * detail));
    const vertical = Math.max(24, Math.round(48 * detail));
    return {
      skin: torsoShell(1.0, w(1.05, -1.55, 1.9), radial, vertical),
      sub: torsoShell(0.965, w(0.95, -1.45, 1.85), radial, vertical),
      muscle: torsoShell(0.925, w(0.85, -1.35, 1.8), radial, vertical),
      peritoneum: torsoShell(0.875, w(0.75, -1.25, 1.75), radial, vertical),
      liver: liverGeometry(Math.round(48 * detail)),
      gallbladder: gallbladderGeometry(),
      stomach: stomachGeometry(Math.round(96 * detail)),
      small: smallIntestineGeometry(Math.round(520 * detail)),
      large: largeIntestineGeometry(Math.round(360 * detail)),
      appendix: appendixGeometry(),
      aorta: aortaGeometry(),
      ivc: ivcGeometry(),
    };
  }, [cutaway, detail]);
  const muscleTex = useMemo(makeMuscleTexture, []);

  const all = useMemo(
    () => [geos.skin, geos.sub, geos.muscle, geos.peritoneum, geos.liver, geos.gallbladder, geos.stomach, geos.small, geos.large, geos.appendix, ...geos.aorta, ...geos.ivc],
    [geos],
  );
  useDispose(all);
  useDispose(useMemo(() => [muscleTex], [muscleTex]));

  const p = { interactive, onPick };
  return (
    <group>
      <Part id="skin" geometry={geos.skin} roughness={0.62} {...p} />
      <Part id="subcutaneous" geometry={geos.sub} roughness={0.7} {...p} />
      <Part id="abdominal-wall-muscles" geometry={geos.muscle} roughness={0.55} map={muscleTex} {...p} />
      <Part id="peritoneum" geometry={geos.peritoneum} roughness={0.3} baseOpacity={0.55} {...p} />
      <group position={[-0.48, 1.32, 0.0]}>
        <Part id="liver" geometry={geos.liver} roughness={0.38} {...p} />
      </group>
      <group position={[-0.5, 0.78, 0.52]} rotation={[0.35, 0, 0.35]}>
        <Part id="gallbladder" geometry={geos.gallbladder} roughness={0.3} {...p} />
      </group>
      <Part id="stomach" geometry={geos.stomach} roughness={0.4} {...p} />
      <Part id="small-intestine" geometry={geos.small} roughness={0.42} {...p} />
      <Part id="large-intestine" geometry={[geos.large, geos.appendix]} roughness={0.48} {...p} />
      <Part id="aorta" geometry={geos.aorta} roughness={0.35} {...p} />
      <Part id="ivc" geometry={geos.ivc} roughness={0.35} {...p} />
      {/* Columna lumbar de contexto (no seleccionable). */}
      <group position={[0, 0, -0.95]}>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[0, -1.9 + i * 0.46, 0]}>
            <cylinderGeometry args={[0.26, 0.28, 0.34, 20]} />
            <meshStandardMaterial color="#d8d2c4" roughness={0.75} />
          </mesh>
        ))}
      </group>
      {showLabels && (
        <DeferredLabels>
          <Label id="gallbladder">Vesícula biliar</Label>
          <Label id="stomach">Estómago</Label>
          <Label id="small-intestine">Intestino delgado</Label>
          <Label id="large-intestine">Intestino grueso</Label>
          <Label id="aorta">Aorta abdominal</Label>
          <Label id="ivc">Vena cava inferior</Label>
          <Label id="peritoneum">Peritoneo</Label>
          <Label id="abdominal-wall-muscles">Músculos</Label>
          <Label id="liver">Hígado</Label>
        </DeferredLabels>
      )}
    </group>
  );
}
