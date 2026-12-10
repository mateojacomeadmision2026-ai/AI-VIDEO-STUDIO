import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CHALLENGES, type Challenge } from '@/educational-content/challenges';
import { REFERENCES } from '@/educational-content/references';
import { QUESTIONS, TOPIC_LABEL, type QuestionTopic } from '@/educational-content/questions';
import { Button } from '@/components/ui/Button';
import { Pill, ProgressBar, SectionHeader } from '@/components/ui/Panel';
import { Disclaimer } from '@/components/ui/Disclaimer';
import { useProgress } from '@/stores/progressStore';
import { seededRandom } from '@/simulations/geometry/vec';

interface Decision { stepId: string; optionId: string; points: number }

function ChallengePlayer({ challenge, onExit }: { challenge: Challenge; onExit: () => void }) {
  const [stage, setStage] = useState<'intro' | number | 'end'>('intro');
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const addChallengeResult = useProgress((s) => s.addChallengeResult);
  const maxScore = challenge.steps.reduce((a, s) => a + Math.max(...s.options.map((o) => o.points)), 0);
  const score = decisions.reduce((a, d) => a + d.points, 0);
  const step = typeof stage === 'number' ? challenge.steps[stage] : undefined;

  const next = () => {
    if (typeof stage !== 'number') return;
    setPicked(null);
    if (stage + 1 < challenge.steps.length) setStage(stage + 1);
    else {
      setStage('end');
      addChallengeResult({ challengeId: challenge.id, score, maxScore, decisions });
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-5 py-8 md:py-12">
      <button type="button" onClick={onExit} className="mb-6 text-[13px] text-ink-400 hover:text-white">← Todos los desafíos</button>
      <p className="eyebrow">{challenge.focus} · Escenario ficticio</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">{challenge.title}</h1>
      {typeof stage === 'number' && <div className="mt-4"><ProgressBar value={(stage + (picked ? 1 : 0)) / challenge.steps.length} /></div>}
      <AnimatePresence mode="wait">
        <motion.div key={String(stage)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="mt-6">
          {stage === 'intro' && (
            <div className="glass rounded-3xl p-6">
              <p className="eyebrow">Introducción</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-100">{challenge.intro}</p>
              <p className="eyebrow mt-5">Objetivo</p>
              <p className="mt-2 text-[14px] text-ink-200">{challenge.objective}</p>
              <Button className="mt-6" variant="primary" onClick={() => setStage(0)}>Comenzar</Button>
            </div>
          )}
          {step && (
            <div className="glass rounded-3xl p-6">
              <p className="text-[14.5px] leading-relaxed text-ink-200">{step.situation}</p>
              <p className="mt-4 text-[16px] font-semibold text-white">{step.question}</p>
              <div className="mt-4 grid gap-2">
                {step.options.map((o) => {
                  const best = Math.max(...step.options.map((x) => x.points));
                  const tone = !picked ? 'border-white/[0.08] hover:bg-white/[0.05]' : o.points === best ? 'border-signal-green/50 bg-signal-green/10' : o.id === picked ? 'border-signal-amber/50 bg-signal-amber/10' : 'border-white/[0.05] opacity-55';
                  return (
                    <button
                      key={o.id}
                      type="button"
                      disabled={!!picked}
                      onClick={() => { setPicked(o.id); setDecisions((d) => [...d, { stepId: step.id, optionId: o.id, points: o.points }]); }}
                      className={`rounded-2xl border px-4 py-3 text-left text-[14px] text-ink-100 transition-colors ${tone}`}
                    >
                      {o.text}
                    </button>
                  );
                })}
              </div>
              {picked && (
                <div className="mt-5 space-y-3 text-[13.5px] leading-relaxed">
                  <div className="rounded-2xl bg-white/[0.04] p-4">
                    <p className="eyebrow mb-1">Consecuencia didáctica</p>
                    <p className="text-ink-100">{step.options.find((o) => o.id === picked)?.consequence}</p>
                  </div>
                  <div className="rounded-2xl bg-clinical-500/[0.07] p-4">
                    <p className="eyebrow mb-1">Explicación</p>
                    <p className="text-ink-200">{step.explanation}</p>
                  </div>
                  <Button variant="primary" onClick={next}>{typeof stage === 'number' && stage + 1 < challenge.steps.length ? 'Continuar' : 'Ver resultado'}</Button>
                </div>
              )}
            </div>
          )}
          {stage === 'end' && (
            <div className="glass rounded-3xl p-6">
              <p className="eyebrow">Puntuación</p>
              <p className="tabular mt-2 text-5xl font-semibold text-white">{score}<span className="text-xl text-ink-400"> / {maxScore}</span></p>
              <p className="eyebrow mt-6 mb-2">Revisión de decisiones</p>
              <ol className="space-y-3">
                {challenge.steps.map((s, i) => {
                  const d = decisions.find((x) => x.stepId === s.id);
                  const o = s.options.find((x) => x.id === d?.optionId);
                  const best = s.options.reduce((a, b) => (b.points > a.points ? b : a));
                  return (
                    <li key={s.id} className="rounded-2xl bg-white/[0.03] p-4 text-[13px]">
                      <p className="text-ink-400">Paso {i + 1}: {s.question}</p>
                      <p className="mt-1 text-white">Tu elección: {o?.text} <Pill tone={o?.points === best.points ? 'green' : 'amber'}>{o?.points ?? 0} pts</Pill></p>
                      {o?.id !== best.id && <p className="mt-1 text-ink-300">Mejor opción: {best.text}</p>}
                    </li>
                  );
                })}
              </ol>
              <p className="eyebrow mt-6 mb-2">Referencias</p>
              <ul className="space-y-1 text-[12px] text-ink-400">
                {challenge.references.map((r) => REFERENCES[r]).filter(Boolean).map((r) => (
                  <li key={r!.id}>{r!.url ? <a href={r!.url} target="_blank" rel="noreferrer" className="hover:text-clinical-300">{r!.citation}</a> : r!.citation}</li>
                ))}
              </ul>
              <div className="mt-6 flex gap-2">
                <Button icon="reset" onClick={() => { setStage('intro'); setDecisions([]); setPicked(null); }}>Repetir</Button>
                <Button variant="primary" onClick={onExit}>Otros desafíos</Button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function QuestionBank({ onExit }: { onExit: () => void }) {
  const [topic, setTopic] = useState<QuestionTopic | 'todas'>('todas');
  const [started, setStarted] = useState<typeof QUESTIONS | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const addQuizResult = useProgress((s) => s.addQuizResult);

  const start = () => {
    const pool = QUESTIONS.filter((q) => topic === 'todas' || q.topic === topic);
    const rnd = seededRandom(Date.now() % 100000);
    setStarted([...pool].sort(() => rnd() - 0.5).slice(0, 10));
    setI(0); setPicked(null); setCorrect(0);
  };

  const q = started?.[i];
  return (
    <div className="mx-auto max-w-2xl px-5 py-8 md:py-12">
      <button type="button" onClick={onExit} className="mb-6 text-[13px] text-ink-400 hover:text-white">← Volver</button>
      <SectionHeader eyebrow={`Banco de preguntas · ${QUESTIONS.length} preguntas originales`} title="Cuestionario" subtitle="Preguntas de selección múltiple con justificación de cada respuesta." />
      {!started && (
        <div className="glass mt-6 rounded-3xl p-6">
          <p className="eyebrow mb-3">Tema</p>
          <div className="flex flex-wrap gap-2">
            {(['todas', ...Object.keys(TOPIC_LABEL)] as (QuestionTopic | 'todas')[]).map((t) => (
              <Button key={t} size="sm" active={topic === t} variant="ghost" onClick={() => setTopic(t)}>{t === 'todas' ? 'Todas' : TOPIC_LABEL[t as QuestionTopic]}</Button>
            ))}
          </div>
          <Button className="mt-6" variant="primary" onClick={start}>Empezar</Button>
        </div>
      )}
      {started && q && (
        <div className="glass mt-6 rounded-3xl p-6">
          <div className="flex items-center justify-between"><p className="eyebrow">Pregunta {i + 1} de {started.length}</p><Pill>{TOPIC_LABEL[q.topic]}</Pill></div>
          <p className="mt-3 text-[16px] font-semibold text-white">{q.prompt}</p>
          <div className="mt-4 grid gap-2">
            {q.options.map((o, k) => {
              const tone = picked === null ? 'border-white/[0.08] hover:bg-white/[0.05]' : k === q.answer ? 'border-signal-green/50 bg-signal-green/10' : k === picked ? 'border-signal-red/50 bg-signal-red/10' : 'border-white/[0.05] opacity-55';
              return (
                <button key={o} type="button" disabled={picked !== null} onClick={() => { setPicked(k); if (k === q.answer) setCorrect((c) => c + 1); }} className={`rounded-2xl border px-4 py-3 text-left text-[14px] text-ink-100 ${tone}`}>{o}</button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="mt-4">
              <p className="text-[13.5px] leading-relaxed text-ink-200">{picked === q.answer ? '✓ Correcto. ' : '✗ Incorrecto. '}{q.explanation}</p>
              <Button
                className="mt-4"
                variant="primary"
                onClick={() => {
                  if (i + 1 >= started.length) addQuizResult({ source: 'question-bank', topic: topic === 'todas' ? 'general' : topic, correct, total: started.length });
                  setI(i + 1);
                  setPicked(null);
                }}
              >
                {i + 1 >= started.length ? 'Ver resultado' : 'Siguiente'}
              </Button>
            </div>
          )}
        </div>
      )}
      {started && !q && (
        <div className="glass mt-6 rounded-3xl p-6 text-center">
          <p className="eyebrow">Resultado</p>
          <p className="tabular mt-2 text-5xl font-semibold text-white">{correct}/{started.length}</p>
          <div className="mt-5 flex justify-center gap-2">
            <Button icon="reset" onClick={start}>Otra ronda</Button>
            <Button variant="primary" onClick={() => setStarted(null)}>Cambiar tema</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ChallengesPage() {
  const [active, setActive] = useState<Challenge | null>(null);
  const [bank, setBank] = useState(false);
  const results = useProgress((s) => s.data.challengeResults);
  if (active) return <div className="h-full overflow-y-auto"><ChallengePlayer challenge={active} onExit={() => setActive(null)} /></div>;
  if (bank) return <div className="h-full overflow-y-auto"><QuestionBank onExit={() => setBank(false)} /></div>;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-5 py-8 pt-16 md:px-10 md:py-12 lg:pt-12">
        <SectionHeader eyebrow="Desafíos clínicos educativos" title="Razonamiento y seguridad" subtitle="Escenarios ficticios sobre seguridad, comunicación y funciones del equipo. No simulan decisiones terapéuticas ni ofrecen recomendaciones para pacientes." right={<Button icon="quiz" onClick={() => setBank(true)}>Banco de preguntas</Button>} />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {CHALLENGES.map((c) => {
            const best = results.filter((r) => r.challengeId === c.id).reduce((a, r) => Math.max(a, r.maxScore ? r.score / r.maxScore : 0), -1);
            return (
              <button key={c.id} type="button" onClick={() => setActive(c)} className="glass group rounded-3xl p-5 text-left transition-colors hover:bg-white/[0.06]">
                <div className="flex items-center justify-between">
                  <Pill tone="blue">{c.focus}</Pill>
                  <span className="text-[12px] text-ink-500">{c.minutes} min · {c.steps.length} decisiones</span>
                </div>
                <p className="mt-3 text-[17px] font-semibold text-white">{c.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-300">{c.objective}</p>
                <p className="mt-3 text-[12px] text-ink-400">{best >= 0 ? `Mejor resultado: ${Math.round(best * 100)} %` : 'Sin completar'}</p>
              </button>
            );
          })}
        </div>
        <div className="mt-8"><Disclaimer /></div>
      </div>
    </div>
  );
}
