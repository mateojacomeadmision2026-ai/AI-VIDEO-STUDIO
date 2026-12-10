import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Plane, Vector3 } from 'three';
import { BodyViewer, layersFromPreset, type Marker } from '@/graphics/body/BodyViewer';
import type { CameraTarget, ViewName } from '@/graphics/scene/CameraRig';
import { ALL_STRUCTURES, LAYERS, LAYER_PRESETS, STRUCTURE_BY_ID, defaultLayers, searchStructures, type LayerState } from '@/anatomy/registry';
import { originInsertion, structureBounds } from '@/anatomy/model';
import { REGION_CAMERA } from '@/anatomy/regions';
import { KIND_LABEL, REGION_LABEL, isMuscle, type LayerId, type Region, type StructureInfo } from '@/types/content';
import { Icon } from '@/design-system/Icon';
import { Badge, Button, FavoriteButton, IconButton, KeyValue, RefList, Segmented, Slider, Tabs } from '@/design-system/components';
import { useUser } from '@/stores/userStore';
import { useDocumentTitle, useVisit } from '@/hooks/useVisit';
import { JOINT_BY_ID } from '@/data/anatomy/joints';
import { EXERCISE_BY_ID } from '@/data/exercises';
import { INJURY_BY_ID } from '@/data/injuries';
import { SPECIALTY_BY_ID } from '@/data/specialties';
import type { Pose } from '@/simulation-engine/rig';
import { usePlayback, PlaybackBar } from '@/components/Playback';
import { ModelTag } from '@/design-system/components';

const GlbImporter = lazy(() => import('@/graphics/GlbImporter'));

const NEUTRAL: Pose = { angles: { 'shoulder_l.abd': 8, 'shoulder_r.abd': 8 } };
const VIEWS: { id: ViewName; label: string }[] = [
  { id: 'anterior', label: 'Anterior' }, { id: 'posterior', label: 'Posterior' }, { id: 'lateral', label: 'Lateral' }, { id: 'superior', label: 'Superior' },
];
type CutAxis = 'none' | 'sagital' | 'frontal' | 'transversal';

function StructurePanel({ s, onClose, isolate, setIsolate, demoing, setDemo, showMarkers, setShowMarkers }: {
  s: StructureInfo; onClose: () => void; isolate: boolean; setIsolate: (v: boolean) => void; demoing: number | null; setDemo: (i: number | null) => void; showMarkers: boolean; setShowMarkers: (v: boolean) => void;
}) {
  const m = isMuscle(s) ? s : null;
  const nameOf = (id: string) => STRUCTURE_BY_ID[id]?.name ?? id;
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start gap-2 border-b border-line p-4">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">{KIND_LABEL[s.kind]} · {s.regions.map((r) => REGION_LABEL[r]).slice(0, 2).join(', ')}</p>
          <h2 className="mt-1 text-xl font-semibold leading-tight">{s.name}</h2>
          {s.latin && <p className="text-sm italic text-fg-3">{s.latin}</p>}
        </div>
        <FavoriteButton item={{ kind: 'estructura', id: s.id, title: s.name, path: `/atlas/${s.id}` }} />
        <IconButton icon="close" label="Cerrar ficha" onClick={onClose} />
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" icon="focus" active={isolate} onClick={() => setIsolate(!isolate)}>{isolate ? 'Ver todo' : 'Aislar'}</Button>
          {m && <Button size="sm" icon="pin" active={showMarkers} onClick={() => setShowMarkers(!showMarkers)}>Origen e inserción</Button>}
          {m?.demo?.map((d, i) => (
            <Button key={d.dof} size="sm" icon={demoing === i ? 'pause' : 'play'} active={demoing === i} onClick={() => setDemo(demoing === i ? null : i)}>{d.label}</Button>
          ))}
        </div>
        {demoing != null && <ModelTag kind="activacion-ilustrativa" />}
        <p className="text-[14px] leading-relaxed text-fg-2">{s.description}</p>
        {m && (
          <dl className="card p-3">
            <KeyValue k="Origen">{m.origin}</KeyValue>
            <KeyValue k="Inserción">{m.insertion}</KeyValue>
            <KeyValue k="Inervación">{m.innervation} <span className="text-fg-3">({m.roots})</span></KeyValue>
            {m.blood && <KeyValue k="Irrigación">{m.blood}</KeyValue>}
            <KeyValue k="Acción principal"><ul className="list-disc pl-4">{m.actionPrimary.map((a) => <li key={a}>{a}</li>)}</ul></KeyValue>
            {m.actionSecondary.length > 0 && <KeyValue k="Acción secundaria"><ul className="list-disc pl-4">{m.actionSecondary.map((a) => <li key={a}>{a}</li>)}</ul></KeyValue>}
            {m.synergists.length > 0 && <KeyValue k="Sinergistas"><span className="flex flex-wrap gap-1">{m.synergists.map((x) => <Link key={x} to={`/atlas/${x}`} className="chip hover:text-fg">{nameOf(x)}</Link>)}</span></KeyValue>}
            {m.antagonists.length > 0 && <KeyValue k="Antagonistas"><span className="flex flex-wrap gap-1">{m.antagonists.map((x) => <Link key={x} to={`/atlas/${x}`} className="chip hover:text-fg">{nameOf(x)}</Link>)}</span></KeyValue>}
            <KeyValue k="Función">{m.functional}</KeyValue>
          </dl>
        )}
        {s.clinical && (
          <div className="rounded-2xl border border-accent/25 bg-accent-soft p-3 text-[13.5px] leading-relaxed">
            <p className="mb-1 font-semibold text-accent">Relevancia para fisioterapia</p>
            <p className="text-fg-2">{s.clinical}</p>
          </div>
        )}
        {(s.joints?.length || 0) > 0 && (
          <div><p className="eyebrow mb-2">Articulaciones relacionadas</p><div className="flex flex-wrap gap-1.5">{s.joints!.map((j) => <Link key={j} to={`/biomecanica?tab=articular&joint=${j}`} className="chip hover:text-fg"><Icon name="biomech" size={13} />{JOINT_BY_ID[j]?.name ?? j}</Link>)}</div></div>
        )}
        {(s.exercises?.length || 0) > 0 && (
          <div><p className="eyebrow mb-2">Ejercicios asociados</p><div className="flex flex-wrap gap-1.5">{s.exercises!.map((e) => <Link key={e} to={`/ejercicios/${e}`} className="chip hover:text-fg"><Icon name="exercise" size={13} />{EXERCISE_BY_ID[e]?.name ?? e}</Link>)}</div></div>
        )}
        {(s.injuries?.length || 0) > 0 && (
          <div><p className="eyebrow mb-2">Lesiones relacionadas</p><div className="flex flex-wrap gap-1.5">{s.injuries!.map((e) => <Link key={e} to={`/lesiones/${e}`} className="chip hover:text-fg"><Icon name="injury" size={13} />{INJURY_BY_ID[e]?.name ?? e}</Link>)}</div></div>
        )}
        {(s.specialties?.length || 0) > 0 && (
          <div><p className="eyebrow mb-2">Especialidades</p><div className="flex flex-wrap gap-1.5">{s.specialties!.map((e) => <Link key={e} to={`/especialidades/${e}`} className="chip hover:text-fg">{SPECIALTY_BY_ID[e]?.name ?? e}</Link>)}</div></div>
        )}
        <RefList ids={s.refs} />
        <p className="text-[11.5px] text-fg-3">La forma 3D es esquemática; la información textual procede de las referencias citadas.</p>
      </div>
    </div>
  );
}

export default function AtlasPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const atlasPrefs = useUser((s) => s.data.atlas);
  const setAtlas = useUser((s) => s.setAtlas);
  const loaded = useUser((s) => s.loaded);
  const selected = id && STRUCTURE_BY_ID[id] ? STRUCTURE_BY_ID[id]! : null;
  useDocumentTitle(selected ? selected.name : 'Atlas anatómico 3D');
  useVisit('estructura', selected?.id, selected?.name, `/atlas/${selected?.id}`);

  const [layers, setLayers] = useState<LayerState>(() => {
    const preset = params.get('preset');
    return preset ? layersFromPreset(preset) : defaultLayers();
  });
  const [layersInit, setLayersInit] = useState(false);
  useEffect(() => {
    if (!loaded || layersInit || params.get('preset')) return;
    setLayersInit(true);
    if (Object.keys(atlasPrefs.layers).length) setLayers((l) => ({ ...l, ...atlasPrefs.layers }) as LayerState);
  }, [loaded, layersInit, atlasPrefs.layers, params]);
  const updateLayers = useCallback((l: LayerState) => { setLayers(l); setAtlas({ layers: l }); }, [setAtlas]);

  const region = (params.get('region') as Region | null) ?? null;
  const [query, setQuery] = useState('');
  const [isolate, setIsolate] = useState(false);
  const [demo, setDemo] = useState<number | null>(null);
  const [showMarkers, setShowMarkers] = useState(true);
  const [focus, setFocus] = useState<CameraTarget>({ target: [0, 0.95, 0], distance: 3.0, view: 'anterior' });
  const [cut, setCut] = useState<CutAxis>('none');
  const [cutPos, setCutPos] = useState(0);
  const [panel, setPanel] = useState<'capas' | 'buscar' | 'lista' | 'importar'>('capas');
  const [mobileControls, setMobileControls] = useState(false);
  const pb = usePlayback(true);

  // Enfoque al seleccionar
  useEffect(() => {
    setDemo(null);
    if (!selected) return;
    setAtlas({ lastStructure: selected.id });
    const b = structureBounds(selected.id);
    if (b) setFocus((f) => ({ target: b.center, distance: Math.min(2.6, Math.max(0.75, b.radius * 4.2)), view: f.view === 'superior' ? 'anterior' : f.view, nonce: Date.now() }));
    // asegura que la capa de la estructura sea visible
    setLayers((l) => (l[selected.layer].visible ? l : { ...l, [selected.layer]: { ...l[selected.layer], visible: true } }));
  }, [selected, setAtlas]);
  useEffect(() => {
    if (region) setFocus({ ...REGION_CAMERA[region], nonce: Date.now() });
  }, [region]);

  const results = useMemo(() => (query ? searchStructures(query, 20) : []), [query]);
  // Si la estructura seleccionada es profunda, los músculos y la piel se vuelven translúcidos para no taparla.
  const viewLayers = useMemo(() => {
    if (!selected || ['musculos-superficiales', 'musculos-profundos', 'piel', 'fascias'].includes(selected.layer)) return layers;
    return { ...layers, piel: { ...layers.piel, visible: false }, 'musculos-superficiales': { ...layers['musculos-superficiales'], opacity: Math.min(0.2, layers['musculos-superficiales'].opacity) }, 'musculos-profundos': { ...layers['musculos-profundos'], opacity: Math.min(0.28, layers['musculos-profundos'].opacity) } };
  }, [layers, selected]);
  const regionIds = useMemo(() => (region ? ALL_STRUCTURES.filter((s) => s.regions.includes(region)).map((s) => s.id) : null), [region]);
  const isolateList = isolate && selected ? [selected.id] : regionIds;

  const highlight = useMemo(() => {
    if (!selected || !isMuscle(selected) || isolate) return undefined;
    const h: Record<string, string> = {};
    selected.synergists.forEach((x) => (h[x] = '#3ddc97'));
    selected.antagonists.forEach((x) => (h[x] = '#8b6cff'));
    return h;
  }, [selected, isolate]);

  const markers: Marker[] = useMemo(() => {
    if (!selected || !isMuscle(selected) || !showMarkers) return [];
    const oi = originInsertion(selected.id);
    return oi ? [{ ...oi.origin, label: 'Origen', tone: 'origin' }, { ...oi.insertion, label: 'Inserción', tone: 'insertion' }] : [];
  }, [selected, showMarkers]);

  const demoDef = selected && isMuscle(selected) && demo != null ? selected.demo?.[demo] : undefined;
  const poseFn = useMemo(() => {
    if (!demoDef) return undefined;
    return (t: number): Pose => {
      const k = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
      return { angles: { ...NEUTRAL.angles, [demoDef.dof]: demoDef.from + (demoDef.to - demoDef.from) * k } };
    };
  }, [demoDef]);
  const activationFn = useMemo(() => (demoDef && selected ? (t: number) => ({ [selected.id]: 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * 2)) }) : undefined), [demoDef, selected]);

  const clip = useMemo(() => {
    if (cut === 'none') return null;
    const n = cut === 'sagital' ? new Vector3(-1, 0, 0) : cut === 'frontal' ? new Vector3(0, 0, -1) : new Vector3(0, -1, 0);
    const c = cut === 'transversal' ? 0.9 + cutPos : cutPos;
    return new Plane(n, c);
  }, [cut, cutPos]);

  const select = (sid: string) => navigate(`/atlas/${sid}${region ? `?region=${region}` : ''}`);
  const setView = (v: ViewName) => setFocus((f) => ({ ...f, view: v, nonce: Date.now() }));

  const controls = (
    <div className="flex h-full flex-col">
      <div className="p-3"><Tabs label="Panel del atlas" value={panel} onChange={setPanel} tabs={[{ id: 'capas', label: 'Capas', icon: 'layers' }, { id: 'buscar', label: 'Buscar', icon: 'search' }, { id: 'lista', label: 'Lista', icon: 'menu' }, { id: 'importar', label: 'GLB', icon: 'upload' }]} /></div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {panel === 'capas' && (
          <div className="space-y-4">
            <div>
              <p className="eyebrow mb-2">Preajustes</p>
              <div className="flex flex-wrap gap-1.5">{LAYER_PRESETS.map((p) => <button key={p.id} className="chip hover:text-fg" onClick={() => updateLayers(layersFromPreset(p.id))}>{p.label}</button>)}</div>
            </div>
            <div>
              <p className="eyebrow mb-1">Sistemas</p>
              {LAYERS.map((l) => (
                <div key={l.id} className="border-b border-line py-1 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="size-3 rounded-full" style={{ background: l.color }} aria-hidden />
                    <span className="flex-1 text-sm">{l.label}</span>
                    <IconButton icon={layers[l.id].visible ? 'eye' : 'eyeOff'} label={`${layers[l.id].visible ? 'Ocultar' : 'Mostrar'} ${l.label}`} active={layers[l.id].visible} onClick={() => updateLayers({ ...layers, [l.id]: { ...layers[l.id], visible: !layers[l.id].visible } })} />
                  </div>
                  {layers[l.id].visible && <Slider label="Opacidad" value={Math.round(layers[l.id].opacity * 100)} min={10} max={100} unit=" %" onChange={(v) => updateLayers({ ...layers, [l.id as LayerId]: { ...layers[l.id], opacity: v / 100 } })} />}
                </div>
              ))}
            </div>
            <div>
              <p className="eyebrow mb-2">Región</p>
              <select className="field w-full" value={region ?? ''} onChange={(e) => { const r = e.target.value; const p = new URLSearchParams(params); if (r) p.set('region', r); else p.delete('region'); setParams(p); }} aria-label="Explorar por región">
                <option value="">Cuerpo completo</option>
                {Object.entries(REGION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <p className="eyebrow mb-2">Corte anatómico</p>
              <Segmented label="Plano de corte" value={cut} onChange={(v) => { setCut(v); setCutPos(0); }} options={[{ id: 'none', label: 'Sin corte' }, { id: 'sagital', label: 'Sagital' }, { id: 'frontal', label: 'Frontal' }, { id: 'transversal', label: 'Transversal' }]} />
              {cut !== 'none' && <Slider label="Posición del plano" value={cutPos} min={cut === 'transversal' ? -0.9 : -0.25} max={cut === 'transversal' ? 0.85 : 0.25} step={0.005} onChange={setCutPos} format={(v) => `${(v * 100).toFixed(1)} cm`} />}
            </div>
          </div>
        )}
        {panel === 'buscar' && (
          <div>
            <label className="sr-only" htmlFor="atlas-q">Buscar estructura</label>
            <input id="atlas-q" className="field w-full" placeholder="Ej.: bíceps, LCA, nervio radial…" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
            <ul className="mt-2">
              {results.map((r) => (
                <li key={r.id}><button className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-surface-2" onClick={() => select(r.id)}><span className="text-sm">{r.name}</span><span className="text-xs text-fg-3">{KIND_LABEL[r.kind]}</span></button></li>
              ))}
              {query && !results.length && <li className="p-3 text-sm text-fg-3">Sin coincidencias.</li>}
            </ul>
          </div>
        )}
        {panel === 'lista' && (
          <div>
            <p className="mb-2 text-xs text-fg-3">Alternativa textual al modelo 3D: todas las estructuras disponibles.</p>
            {(Object.keys(KIND_LABEL) as (keyof typeof KIND_LABEL)[]).map((k) => {
              const items = ALL_STRUCTURES.filter((s) => s.kind === k && (!region || s.regions.includes(region)));
              if (!items.length) return null;
              return (
                <details key={k} className="border-b border-line py-1" open={k === 'musculo'}>
                  <summary className="cursor-pointer py-2 text-sm font-semibold">{KIND_LABEL[k]} ({items.length})</summary>
                  <ul>{items.map((s) => <li key={s.id}><button className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-surface-2" onClick={() => select(s.id)}>{s.name}</button></li>)}</ul>
                </details>
              );
            })}
          </div>
        )}
        {panel === 'importar' && <Suspense fallback={<p className="text-sm text-fg-3">Cargando importador…</p>}><GlbImporter /></Suspense>}
      </div>
    </div>
  );

  return (
    <div className="relative flex h-[calc(100dvh-7.5rem)] min-h-0 flex-1 flex-col lg:h-[calc(100dvh-3.5rem)] lg:flex-row">
      <h1 className="sr-only">Atlas anatómico 3D{selected ? `: ${selected.name}` : ''}</h1>
      <aside className="hidden w-80 shrink-0 border-r border-line bg-bg-2/50 lg:block" aria-label="Controles del atlas">{controls}</aside>
      <div className="relative min-h-0 flex-1">
        <BodyViewer
          label={selected ? `Modelo 3D con ${selected.name} seleccionado` : 'Atlas anatómico 3D interactivo'}
          pose={NEUTRAL}
          poseFn={poseFn}
          playbackRef={pb.ref}
          onPhase={pb.onPhase}
          durationSec={2.6}
          focus={focus}
          layers={viewLayers}
          selected={selected?.id ?? null}
          onSelect={select}
          isolate={isolateList}
          highlight={highlight}
          markers={markers}
          activationFn={activationFn}
          clip={clip}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3">
          <div className="pointer-events-auto glass flex rounded-2xl p-1">
            {VIEWS.map((v) => <button key={v.id} onClick={() => setView(v.id)} className={`min-h-9 rounded-xl px-2.5 text-[12.5px] font-medium ${focus.view === v.id ? 'bg-elevated text-fg' : 'text-fg-2'}`}>{v.label}</button>)}
          </div>
          <div className="pointer-events-auto flex gap-2">
            <Button size="sm" icon="reset" onClick={() => { setFocus({ target: [0, 0.95, 0], distance: 3, view: 'anterior', nonce: Date.now() }); setParams({}); navigate('/atlas'); }}>Restablecer</Button>
            <Button size="sm" icon="layers" className="lg:hidden" onClick={() => setMobileControls(true)}>Capas</Button>
          </div>
        </div>
        {highlight && (
          <div className="pointer-events-none absolute bottom-3 left-3 glass flex gap-3 rounded-2xl px-3 py-2 text-[11.5px]">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#3ddc97]" />Sinergistas</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#8b6cff]" />Antagonistas</span>
          </div>
        )}
        {demoDef && <div className="absolute inset-x-3 bottom-3 flex justify-center lg:bottom-4"><PlaybackBar pb={pb} /></div>}
        {region && <div className="absolute left-3 top-16"><Badge tone="accent">Región: {REGION_LABEL[region]}</Badge></div>}
      </div>
      {selected && (
        <aside className="absolute inset-x-0 bottom-0 z-20 max-h-[60%] rounded-t-3xl border-t border-line bg-elevated shadow-2xl lg:static lg:max-h-none lg:w-[400px] lg:rounded-none lg:border-l lg:border-t-0 lg:shadow-none" aria-label={`Ficha de ${selected.name}`}>
          <StructurePanel s={selected} onClose={() => navigate(`/atlas${region ? `?region=${region}` : ''}`)} isolate={isolate} setIsolate={setIsolate} demoing={demo} setDemo={setDemo} showMarkers={showMarkers} setShowMarkers={setShowMarkers} />
        </aside>
      )}
      {mobileControls && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Controles del atlas">
          <button className="absolute inset-0 bg-black/40" aria-label="Cerrar" onClick={() => setMobileControls(false)} />
          <div className="absolute inset-x-0 bottom-0 h-[75%] rounded-t-3xl bg-elevated pb-[env(safe-area-inset-bottom)]">
            <div className="flex justify-end p-2"><IconButton icon="close" label="Cerrar controles" onClick={() => setMobileControls(false)} /></div>
            <div className="h-[calc(100%-3.5rem)]">{controls}</div>
          </div>
        </div>
      )}
    </div>
  );
}
