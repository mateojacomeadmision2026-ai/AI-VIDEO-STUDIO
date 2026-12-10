import { useMemo, useState } from 'react';
import { SPECIALTIES, SPECIALTY_GROUPS } from '@/data/specialties';
import { Badge, Callout, LinkCard, PageHeader, Section } from '@/design-system/components';
import { useDocumentTitle } from '@/hooks/useVisit';
import { norm } from '@/utils/text';

const DEPTH = { completa: ['Contenido amplio', 'ok'], intermedia: ['Contenido intermedio', 'info'], inicial: ['Contenido inicial', 'neutral'] } as const;

export default function SpecialtiesPage() {
  useDocumentTitle('Especialidades de fisioterapia');
  const [q, setQ] = useState('');
  const list = useMemo(() => SPECIALTIES.filter((s) => !q || norm(`${s.name} ${s.intro} ${s.conditions.map((c) => c.name).join(' ')}`).includes(norm(q))), [q]);
  return (
    <div>
      <PageHeader eyebrow="Especialidades" icon="specialties" title="Especialidades de fisioterapia" subtitle={`${SPECIALTIES.length} áreas clínicas, cada una con 12 secciones: introducción, fundamentos anatómicos y fisiológicos, condiciones, evaluación, ejercicios, simulaciones, casos, indicaciones y precauciones, bibliografía, cuestionario y relaciones.`} />
      <Callout tone="info">Las denominaciones y el reconocimiento oficial de las especialidades varían entre países (World Physiotherapy). Aquí se usan como áreas de estudio. Cada ficha indica honestamente la profundidad actual de su contenido.</Callout>
      <input className="field my-5 w-full" placeholder="Buscar especialidad o condición…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar especialidad" />
      {SPECIALTY_GROUPS.map((g) => {
        const items = list.filter((s) => s.group === g);
        if (!items.length) return null;
        return (
          <Section key={g} title={g}>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {items.map((s) => <LinkCard key={s.id} to={`/especialidades/${s.id}`} title={s.name} subtitle={s.intro} icon={s.icon} accent={s.color} meta={<><Badge tone={DEPTH[s.depth][1]}>{DEPTH[s.depth][0]}</Badge><Badge>{s.exercises.length} ejercicios</Badge>{s.cases.length > 0 && <Badge>{s.cases.length} casos</Badge>}</>} />)}
            </div>
          </Section>
        );
      })}
    </div>
  );
}
