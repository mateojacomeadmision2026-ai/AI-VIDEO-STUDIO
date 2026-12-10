import { CASES } from '@/data/cases';
import { LESSONS } from '@/data/lessons';
import { QUESTIONS } from '@/data/questions';
import { REFERENCES } from '@/data/references';
import { Disclaimer } from '@/components/Disclaimer';
import { PageHeader, Section } from '@/components/ui';
import { MAX_BREAKDOWN, SAFETY_CAP } from '@/engine/scoring';

export default function Acerca() {
  const reviewed = CASES.filter((c) => c.review.status === 'revisado').length;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Acerca de PROJECT DIAGNOSIS" subtitle="Simulador educativo, gratuito y local de razonamiento clínico." />
      <Disclaimer />
      <Section title="Qué contiene realmente">
        <ul className="card list-disc space-y-1 p-4 pl-9 text-sm">
          <li>{CASES.length} casos clínicos completos y jugables (todos con pacientes ficticios).</li>
          <li>{LESSONS.length} lecciones y {QUESTIONS.length} preguntas de opción múltiple.</li>
          <li>{REFERENCES.length} referencias bibliográficas reales, citadas sin DOI.</li>
          <li>Estado editorial: {reviewed} de {CASES.length} casos revisados por profesionales; el resto figura como «revisión médica pendiente».</li>
        </ul>
      </Section>
      <Section title="Cómo se evalúa un caso">
        <div className="card space-y-2 p-4 text-sm">
          <p>Diagnóstico {MAX_BREAKDOWN.diagnostico} · Diferencial {MAX_BREAKDOWN.diferencial} · Investigación {MAX_BREAKDOWN.investigacion} · Seguridad {MAX_BREAKDOWN.seguridad} · Razonamiento {MAX_BREAKDOWN.razonamiento} = 100 puntos.</p>
          <p>Si omites una medida esencial o realizas una acción perjudicial, la nota total no supera {SAFETY_CAP}. La rapidez nunca suma puntos por sí misma; en urgencias, actuar tarde sobre una medida crítica sí resta.</p>
          <p>Pedir pruebas sin indicación reduce la puntuación de investigación: se valora el uso justificado de recursos.</p>
        </div>
      </Section>
      <Section title="Privacidad y funcionamiento">
        <div className="card space-y-2 p-4 text-sm text-muted">
          <p>No hay cuentas, servidores, analítica externa, anuncios ni pagos. El progreso se guarda en IndexedDB y las preferencias en el almacenamiento local de tu navegador. Puedes exportarlo o borrarlo en Ajustes.</p>
          <p>El tutor es un sistema de reglas y búsqueda por palabras clave: no es inteligencia artificial generativa y no consulta servicios externos.</p>
          <p>Tras la primera visita, la aplicación funciona sin conexión (aplicación web progresiva).</p>
          <p>Los sonidos de auscultación son síntesis por software, y las imágenes y trazados, esquemas generados por la aplicación: ninguno procede de pacientes reales.</p>
        </div>
      </Section>
    </div>
  );
}
