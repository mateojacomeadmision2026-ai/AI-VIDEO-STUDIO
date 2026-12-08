import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import type { QuizQuestion } from '@/domain/model/types';
import { correctOrder, scoreAnswer, seededShuffle, type QuizAnswer, type ScoreResult } from '@/domain/quiz/scoring';
import { DIFFICULTY_LABELS, entityPath } from '@/domain/model/labels';
import { formatRange } from '@/domain/time/dates';
import { getCivilization, getEntity, getEvent, getPerson, getPlace } from '@/data/repository';
import { Button, cx, IconButton } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';
import { WorldMiniMap } from '@/components/history/WorldMiniMap';
import { formatCitation } from '@/components/history/SourceList';
import { getSource } from '@/data/repository';

function OptionButton({ label, state, onClick, disabled }: { label: string; state: 'idle' | 'selected' | 'correct' | 'wrong'; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === 'selected'}
      className={cx(
        'flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15px] transition',
        state === 'idle' && 'border-line bg-surface-2 text-ink hover:border-line-strong',
        state === 'selected' && 'border-accent bg-accent-soft text-ink',
        state === 'correct' && 'border-success bg-success/10 text-ink',
        state === 'wrong' && 'border-danger bg-danger/10 text-ink',
      )}
    >
      <span className="flex-1">{label}</span>
      {state === 'correct' && <Icon name="check" className="text-success" />}
      {state === 'wrong' && <Icon name="x" className="text-danger" />}
    </button>
  );
}

/** Enfoque del mapa para que todos los candidatos sean visibles. */
function focusFor(points: { lat: number; lng: number }[]) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const spread = Math.max(Math.max(...lats) - Math.min(...lats), (Math.max(...lngs) - Math.min(...lngs)) / 2, 1);
  const zoom = Math.min(16, Math.max(1, 90 / (spread * 1.6)));
  return { lat: (Math.max(...lats) + Math.min(...lats)) / 2, lng: (Math.max(...lngs) + Math.min(...lngs)) / 2, zoom };
}

export function QuestionView({ question, seed, onAnswered, onNext, isLast }: {
  question: QuizQuestion;
  seed: number;
  onAnswered: (r: ScoreResult) => void;
  onNext: () => void;
  isLast: boolean;
}) {
  const [answer, setAnswer] = useState<QuizAnswer | null>(null);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const checked = result !== null;

  const initialOrder = useMemo(() => (question.type === 'order' ? seededShuffle(question.eventIds, seed) : []), [question, seed]);
  const [order, setOrder] = useState<string[]>(initialOrder);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const civChoices = useMemo(() => (question.type === 'match' ? seededShuffle(question.pairs.map((p) => p.civilizationId), seed + 7) : []), [question, seed]);

  const current: QuizAnswer | null =
    question.type === 'order' ? { type: 'order', eventIds: order } :
    question.type === 'match' ? (Object.keys(pairs).length === question.pairs.length ? { type: 'match', pairs } : null) :
    answer;

  const check = () => {
    if (!current) return;
    const r = scoreAnswer(question, current, getEvent);
    setResult(r);
    onAnswered(r);
  };

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j]!, next[i]!];
    setOrder(next);
  };

  let body: React.ReactNode = null;
  if (question.type === 'multiple') {
    body = (
      <div className="space-y-2">
        {question.options.map((o, i) => {
          const selected = answer?.type === 'multiple' && answer.choice === i;
          const state = checked ? (i === question.answer ? 'correct' : selected ? 'wrong' : 'idle') : selected ? 'selected' : 'idle';
          return <OptionButton key={o} label={o} state={state} disabled={checked} onClick={() => setAnswer({ type: 'multiple', choice: i })} />;
        })}
      </div>
    );
  } else if (question.type === 'truefalse') {
    body = (
      <div className="grid grid-cols-2 gap-2">
        {[true, false].map((v) => {
          const selected = answer?.type === 'truefalse' && answer.value === v;
          const state = checked ? (v === question.answer ? 'correct' : selected ? 'wrong' : 'idle') : selected ? 'selected' : 'idle';
          return <OptionButton key={String(v)} label={v ? 'Verdadero' : 'Falso'} state={state} disabled={checked} onClick={() => setAnswer({ type: 'truefalse', value: v })} />;
        })}
      </div>
    );
  } else if (question.type === 'order') {
    const expected = correctOrder(question.eventIds, getEvent);
    body = (
      <ol className="space-y-2" aria-label="Lista para ordenar">
        {order.map((id, i) => {
          const e = getEvent(id)!;
          const ok = checked ? expected[i] === id : null;
          return (
            <li key={id} className={cx('flex items-center gap-3 rounded-2xl border px-3 py-2.5', ok === null ? 'border-line bg-surface-2' : ok ? 'border-success bg-success/10' : 'border-danger bg-danger/10')}>
              <span className="w-6 text-center font-display text-lg font-semibold text-gold">{i + 1}</span>
              <span className="flex-1 text-[15px] text-ink">
                {e.title}
                {checked && <span className="block text-xs text-muted">{formatRange(e.date)}</span>}
              </span>
              {!checked && (
                <span className="flex">
                  <IconButton icon="chevronLeft" className="rotate-90" label={`Subir «${e.title}»`} size={36} disabled={i === 0} onClick={() => move(i, -1)} />
                  <IconButton icon="chevronRight" className="rotate-90" label={`Bajar «${e.title}»`} size={36} disabled={i === order.length - 1} onClick={() => move(i, 1)} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    );
  } else if (question.type === 'locate') {
    const candidates = question.placeIds.map((id) => getPlace(id)!).filter(Boolean);
    const picked = answer?.type === 'locate' ? answer.placeId : null;
    body = (
      <div>
        <WorldMiniMap
          ariaLabel="Mapa para responder: elige un punto"
          focus={focusFor(candidates.map((c) => c.location))}
          onPick={checked ? undefined : (id) => setAnswer({ type: 'locate', placeId: id })}
          showLabels={checked}
          points={candidates.map((c, i) => ({
            id: c.id,
            lat: c.location.lat,
            lng: c.location.lng,
            label: checked ? c.title : `Punto ${i + 1}`,
            state: checked ? (c.id === question.answerPlaceId ? 'correct' : c.id === picked ? 'wrong' : 'default') : c.id === picked ? 'selected' : 'default',
          }))}
        />
        <p className="mt-2 text-sm text-muted" aria-live="polite">{picked ? `Has elegido el punto ${question.placeIds.indexOf(picked) + 1}.` : 'Toca uno de los puntos del mapa.'}</p>
      </div>
    );
  } else if (question.type === 'match') {
    body = (
      <div className="space-y-2.5">
        {question.pairs.map((p) => {
          const person = getPerson(p.personId)!;
          const chosen = pairs[p.personId];
          const ok = checked ? chosen === p.civilizationId : null;
          return (
            <div key={p.personId} className={cx('flex flex-col gap-2 rounded-2xl border px-4 py-3 sm:flex-row sm:items-center', ok === null ? 'border-line bg-surface-2' : ok ? 'border-success bg-success/10' : 'border-danger bg-danger/10')}>
              <span className="flex-1 font-medium text-ink">{person.title}</span>
              <select
                value={chosen ?? ''}
                disabled={checked}
                onChange={(e) => setPairs({ ...pairs, [p.personId]: e.target.value })}
                aria-label={`Sociedad de ${person.title}`}
                className="h-10 rounded-xl border border-line bg-surface-solid px-3 text-sm text-ink sm:w-64"
              >
                <option value="" disabled>Elige…</option>
                {civChoices.map((cid) => <option key={cid} value={cid}>{getCivilization(cid)?.title}</option>)}
              </select>
              {checked && !ok && <span className="text-xs text-muted">Correcto: {getCivilization(p.civilizationId)?.title}</span>}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="card p-5 sm:p-7" data-testid="question" data-question-id={question.id}>
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-faint">
        <span>{DIFFICULTY_LABELS[question.difficulty]}</span>
      </div>
      <h2 className="mb-5 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">{question.prompt}</h2>
      {body}
      {checked && result && (
        <div className={cx('mt-5 rounded-2xl p-4', result.correct ? 'bg-success/10' : 'bg-gold-soft')} role="status" aria-live="polite" data-testid="feedback">
          <div className="font-semibold text-ink">
            {result.correct ? '¡Correcto!' : result.score > 0 ? `Parcialmente correcto (${Math.round(result.score * 100)} %)` : 'No es correcto'}
          </div>
          <p className="mt-1 text-[15px] leading-relaxed text-ink">{question.explanation}</p>
          {question.related.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {question.related.map((r) => {
                const ent = getEntity(r);
                return ent ? <Link key={`${r.type}:${r.id}`} to={entityPath(r.type, r.id)} className="rounded-full border border-line px-3 py-1 text-sm text-accent hover:border-line-strong">{ent.title}</Link> : null;
              })}
            </div>
          )}
          <details className="mt-3 text-xs text-muted">
            <summary className="cursor-pointer">Fuentes</summary>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">{question.sources.map((s) => { const src = getSource(s); return src ? <li key={s}>{formatCitation(src)}</li> : null; })}</ul>
          </details>
        </div>
      )}
      <div className="mt-6 flex justify-end">
        {!checked ? (
          <Button variant="primary" onClick={check} disabled={!current}>Comprobar</Button>
        ) : (
          <Button variant="primary" onClick={onNext} icon={isLast ? 'check' : 'chevronRight'}>{isLast ? 'Ver resultados' : 'Siguiente'}</Button>
        )}
      </div>
    </div>
  );
}
