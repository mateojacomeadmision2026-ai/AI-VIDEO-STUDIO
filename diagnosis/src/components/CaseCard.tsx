import { Link } from 'react-router-dom';
import { CheckCircle2, Siren } from 'lucide-react';
import { getSpecialty } from '@/data/specialties';
import type { ClinicalCase } from '@/engine/types';
import type { CaseResult } from '@/progress/types';

export function CaseCard({ c, best, mode, revealTitle, inProgress }: { c: ClinicalCase; best?: CaseResult; mode?: string; revealTitle?: boolean; inProgress?: boolean }) {
  const sp = getSpecialty(c.specialty);
  const to = `/caso/${c.id}${mode ? `?modo=${mode}` : ''}`;
  return (
    <Link to={to} className="card group flex h-full flex-col gap-2 p-4 transition hover:border-accent" data-testid={`case-${c.id}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="chip" style={{ color: `hsl(${sp.hue} 70% 62%)` }}>{sp.short}</span>
        {c.emergency && <span className="chip text-risk"><Siren size={11} aria-hidden="true" />Urgencia</span>}
        {c.tags.includes('ambiguo') && <span className="chip">Ambiguo</span>}
        {c.tags.includes('pediatrico') && <span className="chip">Pediatría</span>}
        <span className="chip" aria-label={`Dificultad ${c.difficulty} de 5`}>{'●'.repeat(c.difficulty)}{'○'.repeat(5 - c.difficulty)}</span>
      </div>
      <h3 className="font-semibold group-hover:text-accent">{revealTitle || best ? c.title : c.teaser}</h3>
      <p className="text-sm text-muted">
        {c.patient.alias}, {c.patient.age} {c.patient.ageUnit ?? 'años'} · «{c.chiefComplaint}»
      </p>
      <div className="mt-auto flex items-center gap-2 pt-1 text-xs">
        {best ? (
          <span className="flex items-center gap-1 text-ok"><CheckCircle2 size={13} aria-hidden="true" />Mejor nota: {best.total} ({best.grade})</span>
        ) : inProgress ? (
          <span className="text-info">En curso · continuar</span>
        ) : (
          <span className="text-muted">Sin jugar</span>
        )}
      </div>
    </Link>
  );
}
