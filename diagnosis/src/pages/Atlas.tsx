import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { CASES } from '@/data/cases';
import { getLesson } from '@/data/lessons';
import { getOrgan, ORGANS, SYSTEMS, type BodySystem } from '@/data/anatomy';
import { prefersReducedMotion, usePrefs } from '@/store/prefs';
import { Callout, PageHeader } from '@/components/ui';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const Atlas3D = lazy(() => import('./atlas/Atlas3D'));

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

function Flat({ visible, selected, onSelect }: { visible: Set<BodySystem>; selected: string | null; onSelect: (id: string | null) => void }) {
  return (
    <svg viewBox="0 0 200 420" className="mx-auto block h-full max-h-[520px] w-full" role="group" aria-label="Esquema corporal 2D. Selecciona un órgano.">
      <path d="M100,8 a30,32 0 1,1 -0.1,0 M80,72 h40 l34,20 v120 l-10,30 v160 h-26 l-6,-150 h-24 l-6,150 h-26 v-160 l-10,-30 v-120z" fill="#1a2130" stroke="#2c3646" />
      {ORGANS.filter((o) => visible.has(o.system) && o.id !== 'piel').map((o) => {
        const sys = SYSTEMS.find((s) => s.id === o.system)!;
        const xs = o.mirrored ? [o.flat.cx, 200 - o.flat.cx] : [o.flat.cx];
        return xs.map((cx, i) => (
          <ellipse
            key={`${o.id}-${i}`}
            cx={cx}
            cy={o.flat.cy}
            rx={o.flat.rx}
            ry={o.flat.ry}
            fill={sys.color}
            opacity={selected && selected !== o.id ? 0.25 : 0.85}
            stroke={selected === o.id ? '#fff' : 'none'}
            strokeWidth={2}
            tabIndex={i === 0 ? 0 : -1}
            role="button"
            aria-label={o.name}
            aria-pressed={selected === o.id}
            onClick={() => onSelect(o.id)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(o.id); } }}
            className="cursor-pointer"
          />
        ));
      })}
    </svg>
  );
}

export default function Atlas() {
  const [params, setParams] = useSearchParams();
  const { quality3d, motion, set } = usePrefs();
  const [visible, setVisible] = useState<Set<BodySystem>>(new Set(SYSTEMS.map((s) => s.id)));
  const selected = params.get('organo');
  const [resetKey, setResetKey] = useState(0);
  const [lost, setLost] = useState(false);
  const [animate, setAnimate] = useState(!prefersReducedMotion(motion));
  const webgl = useMemo(hasWebGL, []);
  const use3d = webgl && !lost && quality3d !== '2d';
  const quality = quality3d === 'alta' ? 'alta' : quality3d === 'baja' ? 'baja' : (navigator.hardwareConcurrency ?? 4) >= 6 && window.devicePixelRatio <= 2 ? 'alta' : 'baja';
  const organ = selected ? getOrgan(selected) : undefined;
  const select = (id: string | null) => setParams(id ? { organo: id } : {}, { replace: true });
  const toggle = (s: BodySystem) => {
    const n = new Set(visible);
    if (n.has(s)) n.delete(s);
    else n.add(s);
    setVisible(n);
  };
  const relatedCases = organ ? CASES.filter((c) => c.relatedOrgans.includes(organ.id)) : [];
  return (
    <div>
      <PageHeader
        title="Atlas anatómico"
        subtitle="Modelos geométricos simplificados que indican la posición relativa de los órganos. No reproducen su forma ni su tamaño exactos."
      />
      {!webgl && <div className="mb-3"><Callout tone="info" title="Vista 2D">Tu navegador no ofrece WebGL; se muestra el esquema en 2D con la misma información.</Callout></div>}
      {lost && (
        <div className="mb-3">
          <Callout tone="mejorable" title="Se perdió el contexto gráfico">
            El dispositivo liberó la memoria gráfica. Se muestra la vista 2D.{' '}
            <button type="button" className="underline" onClick={() => setLost(false)}>Reintentar 3D</button>
          </Callout>
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="card relative h-[420px] overflow-hidden sm:h-[520px]">
          {use3d ? (
            <ErrorBoundary>
              <Suspense fallback={<p role="status" className="p-6 text-muted">Cargando el modelo 3D…</p>}>
                <Atlas3D visible={visible} selected={selected} onSelect={select} animate={animate} quality={quality} resetKey={resetKey} onContextLost={() => setLost(true)} />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <Flat visible={visible} selected={selected} onSelect={select} />
          )}
          <div className="absolute bottom-2 left-2 flex flex-wrap gap-1.5">
            {use3d && <button type="button" className="btn btn-sm" onClick={() => { setResetKey((k) => k + 1); select(null); }}><RotateCcw size={14} aria-hidden="true" />Restablecer vista</button>}
            {use3d && <button type="button" className="btn btn-sm" aria-pressed={animate} onClick={() => setAnimate(!animate)}>{animate ? 'Pausar animación' : 'Animar latido y respiración'}</button>}
            <button type="button" className="btn btn-sm" onClick={() => set({ quality3d: use3d ? '2d' : 'auto' })}>{use3d ? 'Vista 2D' : webgl ? 'Vista 3D' : 'Sin 3D'}</button>
          </div>
        </div>
        <div className="space-y-3">
          <fieldset className="card p-3">
            <legend className="px-1 text-sm font-semibold">Capas por sistema</legend>
            <div className="mt-1 grid gap-1.5 sm:grid-cols-2">
              {SYSTEMS.map((s) => (
                <label key={s.id} className="flex min-h-9 items-center gap-2 text-sm">
                  <input type="checkbox" checked={visible.has(s.id)} onChange={() => toggle(s.id)} className="size-4" />
                  <span className="size-3 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                  {s.name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm">
            <span className="text-muted">Órgano</span>
            <select className="input" value={selected ?? ''} onChange={(e) => select(e.target.value || null)}>
              <option value="">Selecciona un órgano…</option>
              {ORGANS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </label>
          {organ ? (
            <article className="card space-y-2 p-4 text-sm" aria-live="polite">
              <h2 className="text-lg font-semibold">{organ.name}</h2>
              <p className="chip">{SYSTEMS.find((s) => s.id === organ.system)?.name}</p>
              <p>{organ.description}</p>
              <p><span className="font-semibold">Función: </span>{organ.function}</p>
              <p><span className="font-semibold">Relevancia clínica: </span>{organ.clinical}</p>
              <div className="flex flex-wrap gap-1.5">
                {organ.lessons.map((l) => getLesson(l) && <Link key={l} to={`/aula/leccion/${l}`} className="btn btn-sm">{getLesson(l)!.title}</Link>)}
              </div>
              {relatedCases.length > 0 && <p className="text-muted">Aparece en {relatedCases.length} caso(s) del catálogo.</p>}
            </article>
          ) : (
            <p className="text-sm text-muted">Toca un órgano en el modelo o elígelo en la lista. Arrastra para girar y pellizca o usa la rueda para acercar.</p>
          )}
        </div>
      </div>
    </div>
  );
}
