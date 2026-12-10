import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Timer } from 'lucide-react';
import { getLesson } from '@/data/lessons';
import { QUESTIONS, type Question } from '@/data/questions';
import { dueCards } from '@/progress/srs';
import type { QuizMode } from '@/progress/types';
import { useProgress } from '@/store/progress';
import { PageHeader, Progress } from '@/components/ui';

const MODE_INFO: Record<QuizMode, { title: string; text: string }> = {
  practica: { title: 'Práctica', text: 'Diez preguntas con explicación inmediata.' },
  contrarreloj: { title: 'Contrarreloj', text: 'Responde todas las que puedas en 90 segundos. Las respuestas rápidas no valen más: cuenta el acierto.' },
  examen: { title: 'Examen', text: 'Quince preguntas sin corrección hasta el final.' },
  repaso: { title: 'Repaso espaciado', text: 'Preguntas que te toca repasar según tu historial (sistema Leitner).' },
};

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

function isMode(v: string | null): v is QuizMode {
  return v === 'practica' || v === 'contrarreloj' || v === 'examen' || v === 'repaso';
}

export default function Quiz() {
  const [params] = useSearchParams();
  const mode: QuizMode = isMode(params.get('modo')) ? (params.get('modo') as QuizMode) : 'practica';
  const lesson = params.get('leccion');
  const ids = params.get('ids');
  const { srs, recordAnswer } = useProgress();
  const [seed, setSeed] = useState(0);
  const deck = useMemo<Question[]>(() => {
    if (ids) return QUESTIONS.filter((q) => ids.split(',').includes(q.id));
    if (mode === 'repaso') {
      const due = new Set(dueCards(srs).map((c) => c.qid));
      return QUESTIONS.filter((q) => due.has(q.id)).slice(0, 20);
    }
    const pool = lesson ? QUESTIONS.filter((q) => q.lesson === lesson) : QUESTIONS;
    return shuffle(pool).slice(0, mode === 'examen' ? 15 : mode === 'contrarreloj' ? 40 : 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, lesson, ids, seed]);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ q: Question; chosen: number }[]>([]);
  const [timeLeft, setTimeLeft] = useState(90);
  const timed = mode === 'contrarreloj';
  const done = idx >= deck.length || (timed && timeLeft <= 0);

  useEffect(() => {
    if (!timed || done) return;
    const t = setInterval(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [timed, done]);

  const restart = () => { setSeed((s) => s + 1); setIdx(0); setChosen(null); setAnswers([]); setTimeLeft(90); };
  const q = deck[idx];
  const immediate = mode !== 'examen';

  const answer = (i: number) => {
    if (!q || chosen !== null) return;
    setChosen(i);
    setAnswers((a) => [...a, { q, chosen: i }]);
    void recordAnswer(q, i, mode);
    if (!immediate) { setTimeout(() => { setIdx((n) => n + 1); setChosen(null); }, 150); }
  };
  const next = () => { setIdx((n) => n + 1); setChosen(null); };

  const header = <PageHeader title={MODE_INFO[mode].title} subtitle={`${MODE_INFO[mode].text}${lesson && getLesson(lesson) ? ` Tema: ${getLesson(lesson)!.title}.` : ''}`} back={{ to: '/aula', label: 'Aula' }} />;

  if (deck.length === 0) {
    return (
      <div>
        {header}
        <div className="card p-6 text-center text-muted">
          {mode === 'repaso' ? 'No tienes preguntas pendientes de repaso. Responde preguntas en otros modos y volverán aquí cuando toque.' : 'No hay preguntas para este tema.'}
          <div className="mt-3"><Link to="/aula" className="btn">Volver al Aula</Link></div>
        </div>
      </div>
    );
  }

  if (done) {
    const correct = answers.filter((a) => a.chosen === a.q.answer).length;
    return (
      <div>
        {header}
        <section className="card mb-4 p-5" aria-live="polite">
          <p className="text-3xl font-black tabular">{correct}/{answers.length}</p>
          <p className="text-muted">{answers.length === 0 ? 'No respondiste ninguna pregunta.' : `${Math.round((correct / answers.length) * 100)} % de aciertos.`}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={restart}>Otra ronda</button>
            <Link to="/aula" className="btn">Volver al Aula</Link>
          </div>
        </section>
        <ul className="space-y-2">
          {answers.map(({ q: aq, chosen: c }, i) => (
            <li key={i} className={`card border-l-4 p-3 text-sm ${c === aq.answer ? 'border-l-ok' : 'border-l-risk'}`}>
              <p className="font-semibold">{aq.stem}</p>
              <p className={c === aq.answer ? 'text-ok' : 'text-risk'}>Tu respuesta: {aq.options[c]}</p>
              {c !== aq.answer && <p>Correcta: {aq.options[aq.answer]}</p>}
              <p className="text-muted">{aq.explanation}</p>
              {c !== aq.answer && aq.misconceptions?.[c] && <p className="text-warn">Error frecuente: {aq.misconceptions[c]}</p>}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      {header}
      <div className="mb-3 flex items-center gap-3 text-sm text-muted">
        <span className="tabular">{idx + 1}/{deck.length}</span>
        <div className="flex-1"><Progress value={idx} max={deck.length} label="Progreso de la ronda" /></div>
        {timed && <span className={`tabular flex items-center gap-1 ${timeLeft <= 10 ? 'text-risk' : ''}`} role="timer" aria-live="off"><Timer size={15} aria-hidden="true" />{timeLeft}s</span>}
      </div>
      <section className="card p-5" aria-labelledby="enunciado">
        <p className="mb-1 text-xs text-muted">{getLesson(q!.lesson)?.title}</p>
        <h2 id="enunciado" className="mb-4 text-lg font-semibold">{q!.stem}</h2>
        <div className="grid gap-2">
          {q!.options.map((o, i) => {
            const show = immediate && chosen !== null;
            const cls = show ? (i === q!.answer ? '!border-ok text-ok' : i === chosen ? '!border-risk text-risk' : 'opacity-60') : '';
            return (
              <button key={i} type="button" className={`btn justify-start text-left font-normal ${cls}`} disabled={chosen !== null} onClick={() => answer(i)}>
                <span className="font-semibold">{String.fromCharCode(65 + i)}.</span> {o}
              </button>
            );
          })}
        </div>
        {immediate && chosen !== null && (
          <div className="mt-4 text-sm" aria-live="polite">
            <p className={chosen === q!.answer ? 'font-semibold text-ok' : 'font-semibold text-risk'}>{chosen === q!.answer ? 'Correcto.' : 'Incorrecto.'}</p>
            <p className="text-muted">{q!.explanation}</p>
            {chosen !== q!.answer && q!.misconceptions?.[chosen] && <p className="text-warn">Error frecuente: {q!.misconceptions[chosen]}</p>}
            <button type="button" className="btn btn-primary mt-3" onClick={next}>{idx + 1 < deck.length ? 'Siguiente' : 'Ver resultados'}</button>
          </div>
        )}
      </section>
    </div>
  );
}
