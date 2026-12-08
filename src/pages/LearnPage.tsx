import { useMemo, useState } from 'react';
import type { QuizQuestion } from '@/domain/model/types';
import { db } from '@/data/repository';
import { seededShuffle, type ScoreResult } from '@/domain/quiz/scoring';
import { DIFFICULTY_LABELS } from '@/domain/model/labels';
import { useLibrary } from '@/store/library';
import { QuestionView } from '@/features/learn/QuestionView';
import { Button, Chip, PageHeader } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

export const TOPIC_LABELS: Record<QuizQuestion['topic'], string> = {
  cronologia: 'Cronología',
  geografia: 'Lugares y mapas',
  personajes: 'Personajes',
  civilizaciones: 'Civilizaciones',
  conceptos: 'Conceptos',
  ecuador: 'Ecuador y América Latina',
};
const TYPE_LABELS: Record<QuizQuestion['type'], string> = {
  multiple: 'Opción múltiple',
  truefalse: 'Verdadero o falso',
  order: 'Ordenar cronológicamente',
  locate: 'Responder en el mapa',
  match: 'Asociar personajes',
};
type Topic = QuizQuestion['topic'] | 'todos';
type Diff = QuizQuestion['difficulty'] | 'todas';

interface Run { questions: QuizQuestion[]; seed: number; index: number; results: ScoreResult[] }

export function pickQuestions(all: QuizQuestion[], topic: Topic, diff: Diff, count: number, seed: number): QuizQuestion[] {
  const pool = all.filter((q) => (topic === 'todos' || q.topic === topic) && (diff === 'todas' || q.difficulty === diff));
  return seededShuffle(pool, seed).slice(0, count);
}

function Stats() {
  const { attempts, sessions } = useLibrary();
  const total = attempts.length;
  const correct = attempts.filter((a) => a.correct).length;
  const byTopic = useMemo(() => {
    const m = new Map<string, { n: number; ok: number }>();
    const qById = new Map(db.quiz.map((q) => [q.id, q]));
    for (const a of attempts) {
      const q = qById.get(a.questionId);
      if (!q) continue;
      const cur = m.get(q.topic) ?? { n: 0, ok: 0 };
      cur.n += 1;
      cur.ok += a.score;
      m.set(q.topic, cur);
    }
    return [...m.entries()];
  }, [attempts]);
  const seen = new Set(attempts.map((a) => a.questionId)).size;
  if (total === 0) return <p className="text-sm text-muted">Aún no has respondido preguntas. Tu progreso se guardará en este dispositivo.</p>;
  return (
    <div className="space-y-4" data-testid="learn-stats">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-surface-2 p-3"><div className="font-display text-2xl font-semibold text-ink">{sessions.length}</div><div className="text-xs text-muted">sesiones</div></div>
        <div className="rounded-2xl bg-surface-2 p-3"><div className="font-display text-2xl font-semibold text-ink">{Math.round((correct / total) * 100)} %</div><div className="text-xs text-muted">aciertos</div></div>
        <div className="rounded-2xl bg-surface-2 p-3"><div className="font-display text-2xl font-semibold text-ink">{seen}/{db.quiz.length}</div><div className="text-xs text-muted">preguntas vistas</div></div>
      </div>
      <ul className="space-y-2">
        {byTopic.map(([t, v]) => (
          <li key={t}>
            <div className="flex justify-between text-sm"><span className="text-ink">{TOPIC_LABELS[t as QuizQuestion['topic']]}</span><span className="text-muted">{Math.round((v.ok / v.n) * 100)} %</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-surface-2"><div className="h-full rounded-full bg-gold" style={{ width: `${(v.ok / v.n) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function LearnPage() {
  const [topic, setTopic] = useState<Topic>('todos');
  const [diff, setDiff] = useState<Diff>('todas');
  const [count, setCount] = useState(10);
  const [run, setRun] = useState<Run | null>(null);
  const recordAttempt = useLibrary((s) => s.recordAttempt);
  const recordSession = useLibrary((s) => s.recordSession);
  const available = useMemo(() => pickQuestions(db.quiz, topic, diff, 999, 1).length, [topic, diff]);

  const start = (seed = Date.now() % 1_000_000) => {
    const questions = pickQuestions(db.quiz, topic, diff, count, seed);
    if (questions.length) setRun({ questions, seed, index: 0, results: [] });
  };

  if (run && run.index < run.questions.length) {
    const q = run.questions[run.index]!;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <button type="button" onClick={() => setRun(null)} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="x" size={16} /> Salir</button>
          <span className="text-sm text-muted" data-testid="quiz-progress">Pregunta {run.index + 1} de {run.questions.length} · {TYPE_LABELS[q.type]}</span>
        </div>
        <div className="mb-5 h-1.5 rounded-full bg-surface-2" aria-hidden><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(run.index / run.questions.length) * 100}%` }} /></div>
        <QuestionView
          key={`${q.id}-${run.index}`}
          question={q}
          seed={run.seed + run.index}
          isLast={run.index === run.questions.length - 1}
          onAnswered={(r) => {
            recordAttempt({ questionId: q.id, correct: r.correct, score: r.score });
            setRun((cur) => (cur ? { ...cur, results: [...cur.results, r] } : cur));
          }}
          onNext={() => {
            setRun((cur) => {
              if (!cur) return cur;
              const next = { ...cur, index: cur.index + 1 };
              if (next.index >= cur.questions.length) {
                recordSession({ total: cur.questions.length, score: cur.results.reduce((s, r) => s + r.score, 0), difficulty: diff, topic });
              }
              return next;
            });
          }}
        />
      </div>
    );
  }

  if (run) {
    const score = run.results.reduce((s, r) => s + r.score, 0);
    const pct = Math.round((score / run.questions.length) * 100);
    return (
      <div className="mx-auto max-w-xl text-center">
        <div className="card p-8" data-testid="quiz-result">
          <div className="text-xs font-semibold uppercase tracking-wider text-gold">Resultado</div>
          <div className="mt-2 font-display text-6xl font-semibold text-ink">{pct} %</div>
          <p className="mt-2 text-muted">{score.toLocaleString('es', { maximumFractionDigits: 1 })} de {run.questions.length} puntos · {run.results.filter((r) => r.correct).length} respuestas completamente correctas</p>
          <p className="mt-4 text-sm text-muted">{pct >= 80 ? 'Excelente dominio de estos contenidos.' : pct >= 50 ? 'Buen trabajo: revisa las explicaciones de las preguntas falladas.' : 'Sigue explorando el atlas y las fichas, y vuelve a intentarlo.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button variant="primary" icon="shuffle" onClick={() => start()}>Nueva ronda</Button>
            <Button onClick={() => setRun(null)}>Cambiar ajustes</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader eyebrow="Modo aprendizaje" title="Pon a prueba lo que sabes" subtitle="Preguntas curadas a partir de la base de datos de TimeAtlas, con explicación y fuentes. Sin cuentas: el progreso se guarda en este dispositivo." />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card space-y-6 p-6">
          <div>
            <h2 className="mb-2 text-sm font-semibold text-ink">Tema</h2>
            <div className="flex flex-wrap gap-2">
              <Chip active={topic === 'todos'} onClick={() => setTopic('todos')}>Todos</Chip>
              {(Object.keys(TOPIC_LABELS) as QuizQuestion['topic'][]).map((t) => <Chip key={t} active={topic === t} onClick={() => setTopic(t)}>{TOPIC_LABELS[t]}</Chip>)}
            </div>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-ink">Nivel</h2>
            <div className="flex flex-wrap gap-2">
              <Chip active={diff === 'todas'} onClick={() => setDiff('todas')}>Todos los niveles</Chip>
              {(Object.keys(DIFFICULTY_LABELS) as QuizQuestion['difficulty'][]).map((d) => <Chip key={d} active={diff === d} onClick={() => setDiff(d)}>{DIFFICULTY_LABELS[d]}</Chip>)}
            </div>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-ink">Número de preguntas</h2>
            <div className="flex flex-wrap gap-2">
              {[5, 10, 20].map((n) => <Chip key={n} active={count === n} onClick={() => setCount(n)}>{n}</Chip>)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <Button variant="primary" icon="play" onClick={() => start()} disabled={available === 0} data-testid="quiz-start">Empezar</Button>
            <span className="text-sm text-muted">{available === 0 ? 'No hay preguntas con esta combinación.' : `${Math.min(count, available)} de ${available} preguntas disponibles`}</span>
          </div>
          <div className="text-xs text-faint">Tipos de pregunta: {Object.values(TYPE_LABELS).join(' · ')}.</div>
        </div>
        <div className="card p-6">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">Tu progreso</h2>
          <Stats />
        </div>
      </div>
    </div>
  );
}
