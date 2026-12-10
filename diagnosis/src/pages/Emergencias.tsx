import { EMERGENCY_CASES } from '@/data/cases';
import { bestByCase } from '@/progress/progression';
import { useProgress } from '@/store/progress';
import { CaseCard } from '@/components/CaseCard';
import { Callout, PageHeader } from '@/components/ui';

export default function Emergencias() {
  const best = bestByCase(useProgress((s) => s.results));
  return (
    <div>
      <PageHeader title="Emergencias" subtitle="Escenarios en los que el estado fisiológico evoluciona con el tiempo simulado. Las medidas críticas tienen una ventana; si no se aplican, el paciente empeora." />
      <div className="mb-4">
        <Callout tone="info" title="Cómo funciona el simulador">
          Cada pregunta, exploración, prueba o acción consume minutos simulados. El monitor muestra las constantes relevantes; los tratamientos las modifican con cierto retraso y
          las omisiones activan reglas de deterioro definidas en cada caso. El desenlace es simulado y formativo: no es un entrenamiento clínico real ni sustituye a cursos acreditados de soporte vital.
        </Callout>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {EMERGENCY_CASES.map((c) => <li key={c.id}><CaseCard c={c} best={best.get(c.id)} /></li>)}
      </ul>
    </div>
  );
}
