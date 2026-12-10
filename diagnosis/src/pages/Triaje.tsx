import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CASES } from '@/data/cases';
import { PageHeader } from '@/components/ui';
import { VitalsMonitor } from '@/components/VitalsMonitor';
import { ageInYears } from '@/lib/vitals';
import { useProgress } from '@/store/progress';

const PRIORITY = {
  1: { name: 'Inmediata', cls: 'bg-risk text-white' },
  2: { name: 'Muy urgente', cls: 'bg-[#f97316] text-black' },
  3: { name: 'Urgente', cls: 'bg-warn text-black' },
  4: { name: 'Menos urgente', cls: 'bg-ok text-black' },
  5: { name: 'No urgente', cls: 'bg-info text-black' },
} as const;

export default function Triaje() {
  const results = useProgress((s) => s.results);
  const queue = useMemo(() => {
    const done = new Set(results.map((r) => r.caseId));
    return [...CASES].filter((c) => !done.has(c.id)).sort((a, b) => a.triage - b.triage).slice(0, 6);
  }, [results]);
  return (
    <div>
      <PageHeader
        title="Recepción y triaje"
        subtitle="Pacientes pendientes ordenados por prioridad de una escala didáctica de cinco niveles. Atiende primero a quien más lo necesita."
      />
      {queue.length === 0 ? (
        <div className="card p-6 text-center">
          <p className="mb-3">Has atendido a todos los pacientes del catálogo actual. Puedes repetir cualquier caso desde Consultorios.</p>
          <Link to="/casos" className="btn">Ir a Consultorios</Link>
        </div>
      ) : (
        <ol className="space-y-3">
          {queue.map((c) => (
            <li key={c.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${PRIORITY[c.triage].cls}`}>Nivel {c.triage} · {PRIORITY[c.triage].name}</span>
                  <p className="mt-1 font-semibold">{c.patient.alias}, {c.patient.age} {c.patient.ageUnit ?? 'años'}</p>
                  <p className="text-sm text-muted">«{c.chiefComplaint}»</p>
                </div>
                <Link to={`/caso/${c.id}`} className="btn btn-primary">Atender</Link>
              </div>
              <div className="mt-3"><VitalsMonitor vitals={c.initialVitals} ageYears={ageInYears(c.patient)} /></div>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 text-xs text-muted">La escala de triaje es una simplificación didáctica inspirada en sistemas de cinco niveles; no reproduce ningún protocolo institucional concreto.</p>
    </div>
  );
}
