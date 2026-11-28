import { useState } from 'react';
import type { Pregunta } from '../content/types';
import { useUser } from '../store';
import { NIVEL_LABEL, TEMA_LABEL } from '../content';

export function QuestionCard({ q, onAnswered, index, total }: { q: Pregunta; onAnswered?: (correct: boolean) => void; index?: number; total?: number }) {
  const { recordAttempt } = useUser();
  const [chosen, setChosen] = useState<number | null>(null);
  const answered = chosen !== null;
  const pick = async (i: number) => {
    if (answered) return;
    setChosen(i);
    const ok = i === q.correcta;
    await recordAttempt(q.id, ok);
    onAnswered?.(ok);
  };
  return (
    <div className="card" data-question={q.id}>
      <div className="row small muted">
        {index !== undefined && total !== undefined && <span>Pregunta {index + 1} de {total}</span>}
        <span className="badge">{TEMA_LABEL[q.tema]}</span>
        <span className="badge">{NIVEL_LABEL[q.nivel]}</span>
      </div>
      <h3 style={{ marginTop: 10 }}>{q.enunciado}</h3>
      <div role="group" aria-label="Opciones">
        {q.opciones.map((o, i) => {
          const cls = ['option'];
          if (answered && i === q.correcta) cls.push('correct');
          if (answered && i === chosen && i !== q.correcta) cls.push('wrong');
          return (
            <button key={i} className={cls.join(' ')} disabled={answered} onClick={() => pick(i)} aria-describedby={answered ? `exp-${q.id}-${i}` : undefined}>
              <span>{String.fromCharCode(65 + i)}. {o.texto}</span>
              {answered && (i === chosen || i === q.correcta) && (
                <span className="exp" id={`exp-${q.id}-${i}`}>{i === q.correcta ? '✓ ' : '✗ '}{o.explicacion}</span>
              )}
            </button>
          );
        })}
      </div>
      {answered && (
        <p className="small" role="status" style={{ marginTop: 10, marginBottom: 0 }}>
          {chosen === q.correcta ? <strong style={{ color: 'var(--ok)' }}>Correcto.</strong> : <strong style={{ color: 'var(--bad)' }}>Incorrecto.</strong>}{' '}
          {chosen !== q.correcta && 'Revisa la explicación de tu opción y la de la respuesta correcta.'}
        </p>
      )}
    </div>
  );
}
