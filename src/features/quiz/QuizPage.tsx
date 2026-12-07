import { ArrowRight, Check, Flag, ListChecks, MousePointerClick, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { catalog } from "@/core/catalog";
import { REGIONS, SYSTEMS, SYSTEM_BY_ID } from "@/core/labels";
import type { RegionId, SystemId } from "@/core/types";
import { ALL_CARDS } from "@/content";
import { repo } from "@/persistence";
import {
  checkAnswer,
  DEFAULT_CONFIG,
  DIFFICULTY_LABEL,
  MODE_LABEL,
  QuizSession,
  type Difficulty,
  type Question,
  type QuizConfig,
  type QuizMode,
} from "@/quiz/engine";
import { qualityFor, review } from "@/quiz/srs";
import { useApp } from "@/state/appStore";
import { useAtlas } from "@/state/atlasStore";
import { quizLaunch } from "@/state/launch";
import { restoreAtlas, revealStructures, snapshotAtlas } from "@/state/navigation";
import { Segmented, Switch } from "@/ui/controls";
import { ViewerPane } from "../shared/ViewerPane";

interface Answered {
  q: Question;
  given: string;
  givenLabel: string;
  correct: boolean;
  note?: string;
}

type Phase = { kind: "setup" } | { kind: "run"; session: QuizSession; attemptId: number } | { kind: "done"; answers: Answered[]; cfg: QuizConfig };


export default function QuizPage() {
  const [phase, setPhase] = useState<Phase>({ kind: "setup" });
  const [cfg, setCfg] = useState<QuizConfig>(() => ({ ...DEFAULT_CONFIG, ...(quizLaunch.cfg ?? {}) }));
  const [reviewIds, setReviewIds] = useState<string[]>(quizLaunch.reviewIds ?? []);
  const notify = useApp((s) => s.notify);

  // restaurar el atlas al salir de la página
  useEffect(() => {
    const snap = snapshotAtlas();
    return () => restoreAtlas(snap);
  }, []);

  // cola de repaso: repetición espaciada vencida + errores recientes
  useEffect(() => {
    if (quizLaunch.reviewIds?.length) {
      quizLaunch.reviewIds = undefined;
      quizLaunch.cfg = undefined;
      return;
    }
    void (async () => {
      const [due, wrong] = await Promise.all([repo.dueSrs(Date.now(), 50), repo.wrongAnswers(50)]);
      const ids = [...new Set([...due.map((d) => d.structureId), ...wrong.map((w) => w.structureId).filter((x): x is string => !!x)])];
      setReviewIds(ids.filter((id) => catalog.byId.has(id)));
    })();
  }, []);

  const start = async (c: QuizConfig) => {
    const session = new QuizSession(c, { reviewIds });
    if (!session.available) {
      notify(
        c.mode === "review"
          ? "No hay estructuras pendientes de repaso."
          : c.mode === "cards"
            ? "No hay suficientes fichas revisadas en este ámbito. Activa «Incluir fichas en borrador» o amplía el ámbito."
            : "No hay suficientes estructuras en el ámbito elegido.",
        "error",
      );
      return;
    }
    const label = MODE_LABEL[c.mode];
    const attemptId = await repo.startAttempt(c.mode, { systems: c.systems, regions: c.regions, difficulty: c.difficulty, label });
    setPhase({ kind: "run", session, attemptId });
  };

  if (phase.kind === "setup") return <Setup cfg={cfg} setCfg={setCfg} reviewCount={reviewIds.length} onStart={(c) => void start(c)} />;
  if (phase.kind === "run")
    return (
      <Runner
        key={phase.attemptId}
        session={phase.session}
        attemptId={phase.attemptId}
        onDone={(answers) => setPhase({ kind: "done", answers, cfg: phase.session.cfg })}
      />
    );
  return (
    <Results
      answers={phase.answers}
      onAgain={() => setPhase({ kind: "setup" })}
      onReviewErrors={() => {
        const ids = [...new Set(phase.answers.filter((a) => !a.correct && a.q.structureId).map((a) => a.q.structureId!))];
        setReviewIds(ids);
        const c = { ...phase.cfg, mode: "review" as QuizMode, count: Math.max(ids.length, 1) };
        setCfg(c);
        const session = new QuizSession(c, { reviewIds: ids });
        void repo.startAttempt("review", { systems: c.systems, regions: c.regions, difficulty: c.difficulty, label: MODE_LABEL.review }).then((attemptId) =>
          setPhase({ kind: "run", session, attemptId }),
        );
      }}
    />
  );
}

// ─────────────────────────── Configuración ───────────────────────────

function Setup({
  cfg,
  setCfg,
  reviewCount,
  onStart,
}: {
  cfg: QuizConfig;
  setCfg: (c: QuizConfig) => void;
  reviewCount: number;
  onStart: (c: QuizConfig) => void;
}) {
  const set = (p: Partial<QuizConfig>) => setCfg({ ...cfg, ...p });
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const preview = useMemo(() => new QuizSession(cfg), [cfg]);
  const available = cfg.mode === "review" ? reviewCount > 0 : preview.available;
  const reviewed = ALL_CARDS.filter((c) => c.review === "reviewed").length;

  return (
    <div className="page-scroll">
      <div className="container" style={{ maxWidth: 920 }}>
        <h1 className="page-title">Evaluaciones</h1>
        <p className="page-sub">
          Preguntas generadas a partir del contenido local: identificación en el modelo 3D, nombres y sistemas del catálogo BodyParts3D/FMA
          y datos de las fichas anatómicas.
        </p>

        <div className="stack" style={{ gap: 18 }}>
          <div className="card stack">
            <div className="section-title" style={{ margin: 0 }}>Tipo de evaluación</div>
            <div className="grid c3">
              {(["mixed", "identify", "name3d", "cards", "review"] as QuizMode[]).map((m) => (
                <button
                  key={m}
                  className={`option${cfg.mode === m ? " correct" : ""}`}
                  aria-pressed={cfg.mode === m}
                  onClick={() => set({ mode: m })}
                  style={{ flexDirection: "column", alignItems: "flex-start", gap: 4 }}
                >
                  <strong>{MODE_LABEL[m]}</strong>
                  <span className="faint small">
                    {m === "mixed" && "Combina todos los tipos de pregunta."}
                    {m === "identify" && "Haz clic sobre la estructura que se pide."}
                    {m === "name3d" && "Elige el nombre de la estructura resaltada."}
                    {m === "cards" && "Origen, inserción, inervación, función…"}
                    {m === "review" && `${reviewCount} estructura(s) pendiente(s).`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="card stack">
            <div className="row between">
              <div className="section-title" style={{ margin: 0 }}>Sistemas</div>
              <button className="btn ghost sm" onClick={() => set({ systems: [] })}>Todos</button>
            </div>
            <div className="chips">
              {SYSTEMS.filter((s) => s.id !== "integumentary").map((s) => (
                <button key={s.id} className="chip" aria-pressed={cfg.systems.includes(s.id)} onClick={() => set({ systems: toggle<SystemId>(cfg.systems, s.id) })}>
                  <span className="swatch" style={{ background: s.color }} /> {s.label}
                </button>
              ))}
            </div>
            <div className="row between">
              <div className="section-title" style={{ margin: 0 }}>Regiones</div>
              <button className="btn ghost sm" onClick={() => set({ regions: [] })}>Todas</button>
            </div>
            <div className="chips">
              {REGIONS.filter((r) => r.id !== "multiple").map((r) => (
                <button key={r.id} className="chip" aria-pressed={cfg.regions.includes(r.id)} onClick={() => set({ regions: toggle<RegionId>(cfg.regions, r.id) })}>
                  {r.label}
                </button>
              ))}
            </div>
            <p className="faint small">
              Ámbito actual: {preview.structures.length} estructuras · {preview.cards.length} fichas utilizables.
            </p>
          </div>

          <div className="card stack">
            <div className="row wrap" style={{ gap: 24 }}>
              <div className="stack" style={{ gap: 6 }}>
                <span className="faint small">Dificultad inicial</span>
                <Segmented<string>
                  label="Dificultad"
                  value={String(cfg.difficulty)}
                  onChange={(v) => set({ difficulty: Number(v) as Difficulty })}
                  options={[1, 2, 3].map((d) => ({ value: String(d), label: DIFFICULTY_LABEL[d as Difficulty] }))}
                />
              </div>
              <div className="stack" style={{ gap: 6 }}>
                <span className="faint small">Preguntas</span>
                <Segmented<string>
                  label="Número de preguntas"
                  value={String(cfg.count)}
                  onChange={(v) => set({ count: Number(v) })}
                  options={[5, 10, 20, 30].map((n) => ({ value: String(n), label: String(n) }))}
                />
              </div>
              <label className="row small" style={{ gap: 10 }}>
                <Switch checked={cfg.adaptive} onChange={(v) => set({ adaptive: v })} label="Dificultad progresiva" />
                Dificultad progresiva
              </label>
            </div>
            <label className="row small" style={{ gap: 10, alignItems: "flex-start" }}>
              <Switch checked={cfg.includeDraft} onChange={(v) => set({ includeDraft: v })} label="Incluir fichas en borrador" />
              <span>
                Incluir preguntas de fichas en borrador
                <span className="faint" style={{ display: "block", marginTop: 2 }}>
                  Las fichas se redactaron a partir de la bibliografía citada pero aún no tienen revisión docente ({reviewed} de {ALL_CARDS.length} revisadas).
                  Por defecto sólo se evalúa contenido validado; estas preguntas se marcarán como «borrador».
                </span>
              </span>
            </label>
          </div>

          <div className="row">
            <button className="btn primary" disabled={!available} onClick={() => onStart(cfg)}>
              <ListChecks size={16} /> Comenzar evaluación
            </button>
            {!available && (
              <span className="faint small">
                {cfg.mode === "review" ? "No hay estructuras pendientes de repaso." : "No hay material suficiente con este ámbito y configuración."}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── Ejecución ───────────────────────────

/** Prepara el visor para la pregunta sin revelar la respuesta. */
function stageViewer(q: Question) {
  const a = useAtlas.getState();
  const target = catalog.get(q.structureId);
  a.setPickHandler(null);
  a.setHighlight([]);
  a.select(null);
  a.setGhost(false);
  a.setPractice(true);
  a.isolate(null);
  useAtlas.setState({ hidden: new Set(), regionFilter: null });
  if (!target) return;
  a.setOnlySystems([target.system]);
  if (q.kind === "name3d") {
    a.setHighlight([target.id]);
    a.focus([target.id]);
  } else if (q.kind === "identify") {
    // encuadrar la región, no la estructura (no revelar la respuesta)
    const around = (catalog.bySystem.get(target.system) ?? []).filter((s) => s.region === target.region).map((s) => s.id);
    a.focus(around.length ? around : [target.id]);
  } else {
    a.resetView();
  }
}

function Runner({ session, attemptId, onDone }: { session: QuizSession; attemptId: number; onDone: (a: Answered[]) => void }) {
  const total = session.cfg.count;
  const [q, setQ] = useState<Question | null>(() => session.next());
  const [answers, setAnswers] = useState<Answered[]>([]);
  const [current, setCurrent] = useState<Answered | null>(null);
  const shownAt = useRef(performance.now());
  const bump = useApp((s) => s.bumpProgress);
  const uses3d = session.cfg.mode !== "cards";

  useEffect(() => {
    if (!q) return;
    shownAt.current = performance.now();
    if (uses3d) stageViewer(q);
  }, [q, uses3d]);

  const finish = useCallback(
    async (list: Answered[]) => {
      await repo.finishAttempt(attemptId, list.filter((a) => a.correct).length, list.length);
      bump();
      onDone(list);
    },
    [attemptId, bump, onDone],
  );

  const respond = useCallback(
    async (given: string) => {
      if (!q || current) return;
      const ms = Math.round(performance.now() - shownAt.current);
      const r = checkAnswer(q, given);
      const givenLabel = q.kind === "identify" ? catalog.get(given)?.nameEs ?? given : given;
      const ans: Answered = { q, given, givenLabel, correct: r.correct, note: r.note };
      setCurrent(ans);
      session.report({ correct: r.correct });
      const a = useAtlas.getState();
      if (uses3d && q.structureId) {
        a.setPickHandler(null);
        revealStructures([q.structureId]);
        a.setHighlight([q.structureId], q.kind === "identify" && !r.correct ? given : null);
        a.focus(q.kind === "identify" && !r.correct ? [q.structureId, given] : [q.structureId]);
        a.setPractice(false);
      }
      const target = catalog.get(q.structureId);
      await repo.recordAnswer({
        attemptId,
        questionId: q.id,
        kind: q.kind,
        structureId: q.structureId,
        prompt: q.prompt,
        given: givenLabel,
        expected: q.kind === "identify" ? target?.nameEs ?? q.answer : q.answer,
        correct: r.correct,
        answeredAt: Date.now(),
        ms,
      });
      if (q.structureId) {
        const prev = await repo.getSrs(q.structureId);
        await repo.putSrs(review(prev, q.structureId, qualityFor(r.correct, ms, !!r.note?.includes("contrario")), Date.now()));
      }
    },
    [q, current, session, attemptId, uses3d],
  );

  // modo identificación: el clic en el visor es la respuesta
  useEffect(() => {
    if (q?.kind !== "identify" || current) return;
    useAtlas.getState().setPickHandler((id) => void respond(id));
    return () => useAtlas.getState().setPickHandler(null);
  }, [q, current, respond]);

  const next = useCallback(() => {
    if (!current) return;
    const list = [...answers, current];
    setAnswers(list);
    setCurrent(null);
    const n = list.length < total ? session.next() : null;
    if (!n) void finish(list);
    else setQ(n);
  }, [answers, current, total, session, finish]);

  // teclado: 1–4 / V / F para responder, Intro para continuar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (current && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        next();
        return;
      }
      if (!q || current || !q.options.length) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) void respond(q.options[n - 1]);
      if (q.kind === "tf" && (e.key === "v" || e.key === "V")) void respond("Verdadero");
      if (q.kind === "tf" && (e.key === "f" || e.key === "F")) void respond("Falso");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, current, next, respond]);

  if (!q) {
    return (
      <div className="quiz-wrap">
        <p>No se pudieron generar más preguntas con este ámbito.</p>
        <button className="btn" onClick={() => void finish(answers)}>Ver resultados</button>
      </div>
    );
  }

  const side = (
    <QuestionPanel
      q={q}
      index={answers.length}
      total={total}
      answers={answers}
      current={current}
      level={session.level}
      onRespond={(g) => void respond(g)}
      onNext={next}
      onStop={() => void finish(current ? [...answers, current] : answers)}
    />
  );

  if (!uses3d) return <div className="page-scroll"><div className="quiz-wrap">{side}</div></div>;
  return (
    <div className="identify-layout" style={{ gridTemplateColumns: "1fr 440px" }}>
      <ViewerPane
        hint={
          q.kind === "identify" && !current ? (
            <span className="row small"><MousePointerClick size={15} /> Haz clic sobre la estructura en el modelo</span>
          ) : undefined
        }
      />
      <aside className="identify-side" aria-label="Pregunta">{side}</aside>
    </div>
  );
}

function QuestionPanel({
  q,
  index,
  total,
  answers,
  current,
  level,
  onRespond,
  onNext,
  onStop,
}: {
  q: Question;
  index: number;
  total: number;
  answers: Answered[];
  current: Answered | null;
  level: Difficulty;
  onRespond: (g: string) => void;
  onNext: () => void;
  onStop: () => void;
}) {
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (current) nextRef.current?.focus();
  }, [current]);
  const letters = q.kind === "tf" ? ["V", "F"] : ["1", "2", "3", "4"];
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="row between">
        <span className="faint small">
          Pregunta {index + 1} de {total} · {DIFFICULTY_LABEL[level]}
        </span>
        <button className="btn ghost sm" onClick={onStop} title="Terminar y ver resultados">
          <Flag size={14} /> Terminar
        </button>
      </div>
      <div className="progress-dots" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < answers.length ? (answers[i].correct ? "ok" : "bad") : i === index ? "cur" : ""} />
        ))}
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        <span className="badge">{SYSTEM_BY_ID[q.system].label}</span>
        {q.draft && <span className="badge warn" title="Pregunta basada en una ficha sin revisión docente">Ficha en borrador</span>}
      </div>
      <h2 style={{ fontSize: 19, lineHeight: 1.35, letterSpacing: "-0.01em" }}>{q.prompt}</h2>

      {q.kind === "identify" && !current && (
        <p className="muted small">Gira y acerca el modelo si lo necesitas; un clic (sin arrastrar) registra tu respuesta.</p>
      )}

      {q.options.length > 0 && (
        <div className="stack" role="group" aria-label="Opciones">
          {q.options.map((o, i) => {
            const state = current ? (o === q.answer ? " correct" : o === current.given ? " wrong" : "") : "";
            return (
              <button key={o} className={`option${state}`} disabled={!!current} onClick={() => onRespond(o)}>
                <span className="letter">{letters[i]}</span>
                <span style={{ textAlign: "left" }}>{o}</span>
              </button>
            );
          })}
        </div>
      )}

      {current && (
        <div className={`feedback ${current.correct ? "ok" : "bad"}`} role="status">
          <div className="row" style={{ fontWeight: 650, marginBottom: 6 }}>
            {current.correct ? <Check size={17} color="var(--ok)" /> : <X size={17} color="var(--danger)" />}
            {current.correct ? "¡Correcto!" : "Incorrecto"}
          </div>
          {current.note && <p className="small" style={{ marginBottom: 6 }}>{current.note}</p>}
          {q.kind === "identify" && !current.correct && (
            <p className="small" style={{ marginBottom: 6 }}>La respuesta correcta está resaltada en azul{current.given ? "; tu selección, en rojo" : ""}.</p>
          )}
          <p className="small">{q.explanation}</p>
          <p className="faint small" style={{ marginTop: 6 }}>Fuente: {q.source}</p>
        </div>
      )}
      {current && (
        <button ref={nextRef} className="btn primary" onClick={onNext}>
          {index + 1 >= total ? "Ver resultados" : "Siguiente"} <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

// ─────────────────────────── Resultados ───────────────────────────

function Results({ answers, onAgain, onReviewErrors }: { answers: Answered[]; onAgain: () => void; onReviewErrors: () => void }) {
  const ok = answers.filter((a) => a.correct).length;
  const pct = answers.length ? Math.round((ok / answers.length) * 100) : 0;
  const errors = answers.filter((a) => !a.correct);
  return (
    <div className="page-scroll">
      <div className="quiz-wrap stack" style={{ gap: 18 }}>
        <h1 className="page-title">Resultado</h1>
        <div className="card row" style={{ gap: 32 }}>
          <div className="stat">
            <span className="v" style={{ color: pct >= 70 ? "var(--ok)" : pct >= 50 ? "var(--warn)" : "var(--danger)" }}>{pct} %</span>
            <span className="l">aciertos</span>
          </div>
          <div className="stat">
            <span className="v">{ok}/{answers.length}</span>
            <span className="l">preguntas correctas</span>
          </div>
          <div className="spacer" />
          <div className="row">
            {errors.length > 0 && (
              <button className="btn" onClick={onReviewErrors}>
                <RotateCcw size={15} /> Repasar errores
              </button>
            )}
            <button className="btn primary" onClick={onAgain}>Nueva evaluación</button>
          </div>
        </div>
        <p className="faint small">Los resultados se guardaron en tu historial local y alimentan la repetición espaciada.</p>
        <table className="table">
          <thead>
            <tr>
              <th></th>
              <th>Pregunta</th>
              <th>Tu respuesta</th>
              <th>Respuesta correcta</th>
            </tr>
          </thead>
          <tbody>
            {answers.map((a, i) => (
              <tr key={i}>
                <td>{a.correct ? <Check size={15} color="var(--ok)" /> : <X size={15} color="var(--danger)" />}</td>
                <td>{a.q.prompt}</td>
                <td className={a.correct ? "" : "muted"}>{a.givenLabel}</td>
                <td>{a.q.kind === "identify" ? catalog.get(a.q.structureId)?.nameEs : a.q.answer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
