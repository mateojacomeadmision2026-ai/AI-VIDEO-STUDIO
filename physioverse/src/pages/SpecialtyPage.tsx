import { Link, useParams } from 'react-router-dom';
import { SPECIALTY_BY_ID } from '@/data/specialties';
import { EXERCISE_BY_ID } from '@/data/exercises';
import { INJURY_BY_ID } from '@/data/injuries';
import { CASE_BY_ID } from '@/data/cases';
import { INSTRUMENT_BY_ID } from '@/data/assessments';
import { QUESTIONS } from '@/data/academy';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import { Badge, Button, Callout, Card, ClinicalDisclaimer, FavoriteButton, PageHeader, RefList } from '@/design-system/components';
import { Icon } from '@/design-system/Icon';
import { useDocumentTitle, useVisit } from '@/hooks/useVisit';
import NotFoundPage from './NotFoundPage';

const DEPTH = { completa: 'Contenido amplio', intermedia: 'Contenido intermedio', inicial: 'Contenido inicial: ampliable' } as const;

function Block({ n, title, children, id }: { n: number; title: string; children: React.ReactNode; id: string }) {
  return (
    <Card as="section">
      <h2 id={id} className="mb-3 flex items-center gap-3 text-base font-semibold"><span className="tabular grid size-7 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent">{n}</span>{title}</h2>
      {children}
    </Card>
  );
}

export default function SpecialtyPage() {
  const { id } = useParams();
  const s = id ? SPECIALTY_BY_ID[id] : undefined;
  useDocumentTitle(s?.name ?? 'Especialidad');
  useVisit('especialidad', s?.id, s?.name, `/especialidades/${s?.id}`);
  if (!s) return <NotFoundPage />;
  const qs = QUESTIONS.filter((q) => q.specialties?.includes(s.id) || (q.structure && s.structures.includes(q.structure)));
  const ul = (items: string[]) => <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">{items.map((x) => <li key={x}>{x}</li>)}</ul>;
  const sections = ['Introducción', 'Fundamentos anatómicos', 'Fundamentos fisiológicos', 'Condiciones frecuentes', 'Evaluación funcional', 'Ejercicios', 'Simulaciones', 'Casos clínicos', 'Indicaciones y precauciones', 'Bibliografía', 'Cuestionario', 'Relación con otras especialidades'];
  return (
    <div>
      <Link to="/especialidades" className="mb-3 inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg"><Icon name="chevronLeft" size={16} />Especialidades</Link>
      <PageHeader eyebrow={s.group} icon={s.icon} title={s.name} actions={<FavoriteButton item={{ kind: 'especialidad', id: s.id, title: s.name, path: `/especialidades/${s.id}` }} />} subtitle={<span className="inline-flex flex-wrap items-center gap-2"><Badge tone={s.depth === 'completa' ? 'ok' : s.depth === 'intermedia' ? 'info' : 'neutral'}>{DEPTH[s.depth]}</Badge></span>} />
      <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Secciones" className="hidden lg:block"><ol className="sticky top-20 space-y-1 text-sm">{sections.map((t, i) => <li key={t}><a className="block rounded-lg px-2 py-1 text-fg-2 hover:bg-surface-2 hover:text-fg" href={`#s${i + 1}`}>{i + 1}. {t}</a></li>)}</ol></nav>
        <div className="space-y-4">
          <Block n={1} id="s1" title="Introducción"><p className="text-[15px] leading-relaxed text-fg-2">{s.intro}</p></Block>
          <Block n={2} id="s2" title="Fundamentos anatómicos">{ul(s.anatomy)}{s.structures.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{s.structures.map((x) => <Link key={x} to={`/atlas/${x}`} className="chip hover:text-fg"><Icon name="atlas" size={13} />{STRUCTURE_BY_ID[x]?.name}</Link>)}</div>}</Block>
          <Block n={3} id="s3" title="Fundamentos fisiológicos">{ul(s.physiology)}</Block>
          <Block n={4} id="s4" title="Patologías y condiciones frecuentes">
            <ul className="space-y-2">{s.conditions.map((c) => <li key={c.name} className="text-sm"><span className="font-medium">{c.name}</span>{c.note && <span className="text-fg-2"> — {c.note}</span>}{c.injury && <Link to={`/lesiones/${c.injury}`} className="ml-2 text-accent">Ver en el simulador de lesiones →</Link>}</li>)}</ul>
            {s.conditions.some((c) => c.injury) && <p className="mt-2 text-xs text-fg-3">{s.conditions.filter((c) => c.injury).map((c) => INJURY_BY_ID[c.injury!]?.name).join(' · ')}</p>}
          </Block>
          <Block n={5} id="s5" title="Evaluaciones funcionales">{s.assessments.length ? <div className="flex flex-wrap gap-1.5">{s.assessments.map((a) => <Link key={a} to={`/evaluacion?tab=${a}`} className="chip hover:text-fg"><Icon name="assessment" size={13} />{INSTRUMENT_BY_ID[a]?.name}</Link>)}</div> : <p className="text-sm text-fg-3">Instrumentos específicos de esta área aún no incorporados.</p>}</Block>
          <Block n={6} id="s6" title="Ejercicios"><div className="grid gap-2 sm:grid-cols-2">{s.exercises.map((e) => <Link key={e} to={`/ejercicios/${e}`} className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm hover:border-line-strong"><span>{EXERCISE_BY_ID[e]?.name}</span><Icon name="chevronRight" size={15} /></Link>)}</div></Block>
          <Block n={7} id="s7" title="Simulaciones"><div className="flex flex-wrap gap-2">{s.simulations.map((x) => <Link key={x.path} to={x.path}><Button size="sm" icon="play">{x.label}</Button></Link>)}</div></Block>
          <Block n={8} id="s8" title="Casos clínicos educativos">{s.cases.length ? <div className="grid gap-2">{s.cases.map((c) => <Link key={c} to={`/casos/${c}`} className="rounded-xl border border-line px-3 py-2 text-sm hover:border-line-strong">{CASE_BY_ID[c]?.title} <span className="text-fg-3">· {CASE_BY_ID[c]?.persona}</span></Link>)}</div> : <p className="text-sm text-fg-3">Aún no hay casos específicos de esta área; explora la <Link to="/casos" className="text-accent">biblioteca de casos</Link>.</p>}</Block>
          <Block n={9} id="s9" title="Indicaciones y precauciones"><p className="eyebrow mb-1">Indicaciones</p>{ul(s.indications)}<div className="mt-3"><Callout tone="warn" title="Precauciones">{ul(s.precautions)}</Callout></div></Block>
          <Block n={10} id="s10" title="Bibliografía"><RefList ids={s.refs} title="" /></Block>
          <Block n={11} id="s11" title="Cuestionario">{qs.length ? <><p className="text-sm text-fg-2">{qs.length} preguntas relacionadas en el banco local.</p><Link to={`/academia/quiz?specialty=${s.id}`}><Button className="mt-2" variant="primary" icon="target">Empezar cuestionario</Button></Link></> : <p className="text-sm text-fg-3">El banco aún no tiene preguntas etiquetadas para esta área. <Link to="/academia" className="text-accent">Ir a la Academia</Link>.</p>}</Block>
          <Block n={12} id="s12" title="Relación con otras especialidades"><div className="flex flex-wrap gap-1.5">{s.related.map((r) => <Link key={r} to={`/especialidades/${r}`} className="chip hover:text-fg">{SPECIALTY_BY_ID[r]?.name}</Link>)}</div></Block>
          <ClinicalDisclaimer compact />
        </div>
      </div>
    </div>
  );
}
