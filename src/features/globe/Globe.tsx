import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { FeatureCollection, Geometry } from 'geojson';
import type { AtlasData } from '@/features/atlas/layers';
import type { MapSelection } from '@/features/atlas/AtlasMap';
import { loadCountries } from '@/features/atlas/basemap';
import { densify, lngLatToVec3, outlineSegments } from './geo';

interface Palette { ocean: string; land: string; line: string; gold: string; accent: string }

function Outlines({ countries, color }: { countries: FeatureCollection<Geometry> | null; color: string }) {
  const geom = useMemo(() => {
    if (!countries) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(outlineSegments(countries), 3));
    return g;
  }, [countries]);
  useEffect(() => () => geom?.dispose(), [geom]);
  if (!geom) return null;
  return (
    <lineSegments geometry={geom}>
      <lineBasicMaterial color={color} transparent opacity={0.55} />
    </lineSegments>
  );
}

function PolyLine({ coords, color, r, dashed, opacity = 1 }: { coords: [number, number][]; color: string; r: number; dashed?: boolean; opacity?: number }) {
  const line = useMemo(() => {
    const pts = densify(coords).map(([lng, lat]) => new THREE.Vector3(...lngLatToVec3(lng, lat, r)));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = dashed
      ? new THREE.LineDashedMaterial({ color, dashSize: 0.02, gapSize: 0.015, transparent: true, opacity })
      : new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    const l = new THREE.Line(g, m);
    if (dashed) l.computeLineDistances();
    return l;
  }, [coords, color, r, dashed, opacity]);
  useEffect(() => () => { line.geometry.dispose(); (line.material as THREE.Material).dispose(); }, [line]);
  return <primitive object={line} />;
}

function Marker({ lng, lat, color, size, selected, onClick, label }: { lng: number; lat: number; color: string; size: number; selected: boolean; onClick: () => void; label: string }) {
  const pos = useMemo(() => lngLatToVec3(lng, lat, 1.006), [lng, lat]);
  const [hover, setHover] = useState(false);
  return (
    <mesh
      position={pos}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}
      scale={selected || hover ? 1.7 : 1}
      userData={{ label }}
    >
      <sphereGeometry args={[size, 12, 12]} />
      <meshBasicMaterial color={selected ? '#ffffff' : color} />
    </mesh>
  );
}

function AutoRotate({ enabled, target }: { enabled: boolean; target: React.RefObject<THREE.Group | null> }) {
  useFrame((_, dt) => {
    if (enabled && target.current) target.current.rotation.y += dt * 0.04;
  });
  return null;
}

/** Rotación de la cámara para mirar un punto (al seleccionar desde el panel). */
function CameraFocus({ focus }: { focus: { lng: number; lat: number; nonce: number } | null }) {
  const done = useRef(-1);
  useFrame(({ camera }) => {
    if (!focus || done.current === focus.nonce) return;
    const dist = camera.position.length();
    const target = new THREE.Vector3(...lngLatToVec3(focus.lng, focus.lat, dist));
    camera.position.lerp(target, 0.12);
    camera.position.setLength(dist);
    camera.lookAt(0, 0, 0);
    if (camera.position.distanceTo(target) < 0.01) done.current = focus.nonce;
  });
  return null;
}

export interface GlobeProps {
  data: AtlasData;
  selection: MapSelection | null;
  onSelect: (s: MapSelection | null) => void;
  quality: 'alta' | 'baja';
  reducedMotion: boolean;
  palette: Palette;
  focus: { lng: number; lat: number; nonce: number } | null;
  initialView?: { lng: number; lat: number };
}

export default function Globe({ data, selection, onSelect, quality, reducedMotion, palette, focus, initialView = { lng: 20, lat: 25 } }: GlobeProps) {
  const [countries, setCountries] = useState<FeatureCollection<Geometry> | null>(null);
  const group = useRef<THREE.Group>(null);
  const [interacting, setInteracting] = useState(false);
  useEffect(() => {
    let alive = true;
    loadCountries('110m').then((c) => alive && setCountries(c)).catch(() => undefined);
    return () => { alive = false; };
  }, []);
  const segs = quality === 'alta' ? 96 : 48;
  const isSel = (kind: MapSelection['kind'], id: string) => selection?.kind === kind && selection.id === id;

  return (
    <Canvas
      dpr={quality === 'alta' ? [1, 2] : 1}
      camera={{ position: lngLatToVec3(initialView.lng, initialView.lat, 2.7), fov: 45 }}
      gl={{ antialias: quality === 'alta', powerPreference: quality === 'alta' ? 'high-performance' : 'low-power' }}
      frameloop={reducedMotion ? 'demand' : 'always'}
      onPointerMissed={() => onSelect(null)}
      data-testid="globe-canvas"
    >
      <ambientLight intensity={1} />
      <group ref={group}>
        <mesh>
          <sphereGeometry args={[1, segs, segs]} />
          <meshBasicMaterial color={palette.ocean} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.045, segs, segs]} />
          <meshBasicMaterial color={palette.accent} transparent opacity={0.07} side={THREE.BackSide} />
        </mesh>
        <Outlines countries={countries} color={palette.line} />
        {data.areas.features.map((f) => (
          <PolyLine key={f.id} coords={f.geometry.coordinates[0] as [number, number][]} color={String(f.properties?.color)} r={1.003} dashed opacity={0.9} />
        ))}
        {data.routes.features.map((f) => (
          <PolyLine key={f.id} coords={f.geometry.coordinates as [number, number][]} color={String(f.properties?.color)} r={1.004} opacity={isSel('route', String(f.id)) ? 1 : 0.75} />
        ))}
        {data.civilizations.features.map((f) => {
          const [lng, lat] = f.geometry.coordinates as [number, number];
          const id = String(f.properties?.id);
          return <Marker key={`c-${id}`} lng={lng} lat={lat} color={String(f.properties?.color)} size={0.016} selected={isSel('civilization', id)} label={String(f.properties?.title)} onClick={() => onSelect({ kind: 'civilization', id })} />;
        })}
        {data.events.features.map((f) => {
          const [lng, lat] = f.geometry.coordinates as [number, number];
          const id = String(f.properties?.id);
          return <Marker key={`e-${id}`} lng={lng} lat={lat} color={String(f.properties?.color)} size={0.011} selected={isSel('event', id)} label={String(f.properties?.title)} onClick={() => onSelect({ kind: 'event', id })} />;
        })}
      </group>
      <AutoRotate enabled={!reducedMotion && !interacting && !selection && !focus} target={group} />
      <CameraFocus focus={focus} />
      <OrbitControls enablePan={false} minDistance={1.35} maxDistance={4.5} rotateSpeed={0.5} zoomSpeed={0.6}
        onStart={() => setInteracting(true)} onEnd={() => setInteracting(false)} />
    </Canvas>
  );
}
