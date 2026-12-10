import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BodyViewer, layersFromPreset } from '@/graphics/body/BodyViewer';
import { LAYER_PRESETS } from '@/anatomy/registry';
import { MODULES, type ModuleDef } from '@/app/navigation';
import { Icon } from '@/design-system/Icon';
import { Badge, Button, Card, ClinicalDisclaimer, Section, Segmented } from '@/design-system/components';
import { useUser } from '@/stores/userStore';
import { useSettings } from '@/stores/settingsStore';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import { useDocumentTitle } from '@/hooks/useVisit';
import { formatDate } from '@/utils/text';

const JOURNEY = [
  { label: 'Rodilla', sub: 'Articulación', path: '/biomecanica?tab=articular&joint=rodilla', icon: 'biomech' },
  { label: 'Anatomía', sub: 'Atlas 3D', path: '/atlas/lca', icon: 'atlas' },
  { label: 'LCA', sub: 'Ficha', path: '/atlas/lca', icon: 'bone' },
  { label: 'Biomecánica', sub: 'Cadena abierta/cerrada', path: '/academia/anatomia-funcional', icon: 'biomech' },
  { label: 'Lesión', sub: 'Mecanismo', path: '/lesiones/lesion-lca', icon: 'injury' },
  { label: 'Rehabilitación', sub: 'Principios', path: '/rehab/sala-a?c=rodilla-lca', icon: 'rehab' },
  { label: 'Ejercicios', sub: 'Sentadilla 3D', path: '/ejercicios/sentadilla', icon: 'exercise' },
  { label: 'Caso clínico', sub: 'Ficticio', path: '/casos/caso-lca', icon: 'cases' },
  { label: 'Evaluación', sub: 'Cuestionario', path: '/academia/quiz?subject=patologia-me', icon: 'academy' },
];

function ModuleTile({ m, i }: { m: ModuleDef; i: number }) {
  return (
    <Link to={m.path} className="card card-hover group flex items-center gap-3 p-3 animate-in" style={{ animationDelay: `${i * 40}ms` }}>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: `${m.color}22`, color: m.color }}>
        <Icon name={m.icon} size={20} />
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold leading-tight">{m.short}</span>
        <span className="mt-0.5 line-clamp-2 block text-[12px] leading-snug text-fg-3">{m.description}</span>
      </span>
    </Link>
  );
}

export default function HomePage() {
  useDocumentTitle('');
  const [preset, setPreset] = useState('muscular');
  const layers = useMemo(() => layersFromPreset(preset), [preset]);
  const autoRotate = useSettings((s) => s.settings.autoRotateHome);
  const data = useUser((s) => s.data);
  const navigate = useNavigate();
  const recent = data.history.slice(0, 6);
  const quizzes = data.quizzes.length;
  const correct = data.quizzes.reduce((a, q) => a + q.score, 0);
  const total = data.quizzes.reduce((a, q) => a + q.total, 0);

  return (
    <div>
      <section className="relative mb-8 grid gap-4 lg:grid-cols-[1fr_minmax(320px,440px)_1fr]" aria-label="Portada">
        <div className="order-2 flex flex-col gap-3 lg:order-1">
          <div className="hidden lg:block">
            <p className="eyebrow mb-2">The Ultimate Physiotherapy &amp; Rehabilitation Universe</p>
            <p aria-hidden="true" className="text-4xl font-semibold leading-[1.05] tracking-tight xl:text-5xl"><span className="gradient-text">PHYSIOVERSE Ω</span></p>
            <p className="mt-3 text-[15px] leading-relaxed text-fg-2">Estudia anatomía funcional, biomecánica, lesiones y rehabilitación en un laboratorio interactivo que funciona sin conexión y sin cuentas.</p>
          </div>
          {MODULES.slice(0, 5).map((m, i) => <ModuleTile key={m.id} m={m} i={i} />)}
        </div>

        <div className="order-1 lg:order-2">
          <div className="mb-4 lg:sr-only">
            <h1 className="text-3xl font-semibold tracking-tight"><span className="gradient-text">PHYSIOVERSE Ω</span></h1>
            <p className="mt-1 text-sm text-fg-2">Universo educativo de fisioterapia y rehabilitación.</p>
          </div>
          <div className="card relative h-[62vh] min-h-[420px] overflow-hidden p-0 lg:h-[680px]">
            <BodyViewer
              label="Modelo anatómico humano 3D. Toca una estructura para abrir su ficha en el atlas."
              pose={{ angles: { 'shoulder_l.abd': 8, 'shoulder_r.abd': 8 } }}
              focus={{ target: [0, 0.92, 0], distance: 3.2, view: 'anterior' }}
              layers={layers}
              autoRotate={autoRotate}
              onSelect={(id) => navigate(`/atlas/${id}`)}
            />
            <div className="absolute inset-x-0 top-0 flex justify-center p-3">
              <Segmented label="Capa anatómica" value={preset} onChange={setPreset} options={LAYER_PRESETS.map((p) => ({ id: p.id, label: p.label }))} />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3">
              <Badge>Modelo procedural esquemático</Badge>
              <Button variant="primary" size="sm" icon="atlas" onClick={() => navigate('/atlas')}>Abrir atlas</Button>
            </div>
          </div>
        </div>

        <div className="order-3 flex flex-col gap-3">
          {MODULES.slice(5).map((m, i) => <ModuleTile key={m.id} m={m} i={i + 5} />)}
          <Card className="p-4">
            <p className="eyebrow mb-2">Acciones rápidas</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" icon="target" onClick={() => navigate('/academia/quiz?mode=estudio&n=8')}>Cuestionario rápido</Button>
              <Button size="sm" icon="atlas" onClick={() => navigate('/academia/identificar')}>Identificar en 3D</Button>
              <Button size="sm" icon="tutor" onClick={() => navigate('/tutor')}>Preguntar al tutor</Button>
            </div>
          </Card>
        </div>
      </section>

      <Section title="Recorrido guiado: de la rodilla al caso clínico" id="recorrido">
        <ol className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
          {JOURNEY.map((j, i) => (
            <li key={j.label} className="shrink-0">
              <Link to={j.path} className="card card-hover flex w-36 flex-col gap-1 p-3">
                <span className="flex items-center gap-2 text-fg-3"><span className="tabular grid size-6 place-items-center rounded-full bg-accent-soft text-[11px] font-bold text-accent">{i + 1}</span><Icon name={j.icon} size={16} /></span>
                <span className="text-sm font-semibold">{j.label}</span>
                <span className="text-xs text-fg-3">{j.sub}</span>
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Section title="Continuar aprendiendo" id="historial">
          {recent.length ? (
            <ul className="card divide-y divide-line p-0">
              {recent.map((h) => (
                <li key={`${h.kind}-${h.id}`}>
                  <Link to={h.path} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface-2">
                    <span className="min-w-0"><span className="block truncate text-sm font-medium">{h.title}</span><span className="text-xs capitalize text-fg-3">{h.kind} · {formatDate(h.at)}</span></span>
                    <Icon name="chevronRight" size={16} className="text-fg-3" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Card><p className="text-sm text-fg-2">Aquí aparecerá tu historial. Empieza por el atlas o el recorrido guiado.</p></Card>}
        </Section>
        <Section title="Favoritos" id="favoritos">
          {data.favorites.length ? (
            <ul className="card divide-y divide-line p-0">
              {data.favorites.slice(0, 6).map((f) => (
                <li key={`${f.kind}-${f.id}`}><Link to={f.path} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-2"><Icon name="star" size={16} className="text-warn" fill="currentColor" /><span className="truncate text-sm">{f.title}</span></Link></li>
              ))}
            </ul>
          ) : <Card><p className="text-sm text-fg-2">Marca con ★ estructuras, ejercicios o lesiones para tenerlos a mano.</p></Card>}
        </Section>
        <Section title="Tu progreso" id="progreso" actions={<Link to="/progreso" className="text-sm text-accent">Ver todo</Link>}>
          <Card>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div><p className="tabular text-2xl font-semibold">{quizzes}</p><p className="text-xs text-fg-3">Cuestionarios</p></div>
              <div><p className="tabular text-2xl font-semibold">{total ? Math.round((correct / total) * 100) : 0}%</p><p className="text-xs text-fg-3">Aciertos</p></div>
              <div><p className="tabular text-2xl font-semibold">{Object.values(data.cases).filter((c) => c.completed).length}</p><p className="text-xs text-fg-3">Casos</p></div>
            </div>
            <p className="mt-3 text-xs text-fg-3">Estadísticas educativas guardadas solo en este dispositivo; no son certificaciones.</p>
            {data.atlas.lastStructure && STRUCTURE_BY_ID[data.atlas.lastStructure] && (
              <Link to={`/atlas/${data.atlas.lastStructure}`} className="mt-3 flex items-center gap-2 text-sm text-accent"><Icon name="atlas" size={16} />Última estructura: {STRUCTURE_BY_ID[data.atlas.lastStructure]!.name}</Link>
            )}
          </Card>
        </Section>
      </div>
      <ClinicalDisclaimer />
    </div>
  );
}
