import { CASES, maxCaseScore } from '@/data/cases';
import { SPECIALTY_BY_ID } from '@/data/specialties';
import { useUser } from '@/stores/userStore';
import { Badge, Callout, LinkCard, PageHeader } from '@/design-system/components';
import { useDocumentTitle } from '@/hooks/useVisit';

export default function CasesPage() {
  useDocumentTitle('Casos clínicos');
  const progress = useUser((s) => s.data.cases);
  return (
    <div>
      <PageHeader eyebrow="Casos clínicos virtuales" icon="cases" title="Casos clínicos ficticios" subtitle="Personas completamente ficticias. Cada caso se organiza con la CIF y plantea decisiones con retroalimentación razonada y referencias. No es una herramienta para diagnosticar pacientes reales." />
      <Callout tone="warn">Los nombres, historias y evoluciones son inventados con fines docentes. La "evolución simulada" no predice resultados de tratamientos.</Callout>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {CASES.map((c) => {
          const p = progress[c.id];
          return <LinkCard key={c.id} to={`/casos/${c.id}`} title={c.title} subtitle={`${c.persona}. ${c.reason}`} icon="cases" accent="#e77fd0"
            meta={<><Badge>{SPECIALTY_BY_ID[c.specialty]?.name}</Badge><Badge tone="accent">{c.level}</Badge>{p?.completed && <Badge tone="ok">Completado {p.score}/{maxCaseScore(c)}</Badge>}</>} />;
        })}
      </div>
    </div>
  );
}
