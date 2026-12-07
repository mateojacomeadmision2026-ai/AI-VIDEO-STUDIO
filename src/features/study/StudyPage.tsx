import { ArrowLeft, ArrowRight, BookOpen, Box, Check, Cpu, Map as MapIcon, MessageCircle, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { catalog } from "@/core/catalog";
import { cardByKey, cardTitle, structuresOfCard } from "@/content";
import { repo } from "@/persistence";
import { answer, answerToText, type TutorAnswer } from "@/tutor/engine";
import { ollamaExplain } from "@/tutor/ollama";
import { TOURS, TOUR_BY_ID, type Tour } from "@/tutor/tours";
import { useTutorBridge } from "@/tutor/bridge";
import { useApp } from "@/state/appStore";
import { useAtlas } from "@/state/atlasStore";
import { studyLaunch } from "@/state/launch";
import { openInAtlas, restoreAtlas, snapshotAtlas } from "@/state/navigation";
import { Segmented } from "@/ui/controls";
import { ViewerPane } from "../shared/ViewerPane";

type Tab = "tutor" | "tours" | "faq";


export default function StudyPage() {
  const [tab, setTab] = useState<Tab>(() => studyLaunch.tab ?? "tutor");
  const [tourId, setTourId] = useState<string | null>(() => studyLaunch.tourId ?? null);
  useEffect(() => {
    studyLaunch.tab = undefined;
    studyLaunch.tourId = undefined;
  }, []);

  if (tourId && TOUR_BY_ID[tourId]) return <TourRunner tour={TOUR_BY_ID[tourId]} onExit={() => setTourId(null)} />;

  return (
    <div className="page-scroll">
      <div className="container" style={{ maxWidth: 980 }}>
        <div className="row between wrap" style={{ marginBottom: 18 }}>
          <div>
            <h1 className="page-title">Modo estudio</h1>
            <p className="page-sub" style={{ marginBottom: 0 }}>Tutor sin conexión, recorridos guiados y preguntas frecuentes.</p>
          </div>
          <Segmented<Tab>
            label="Sección"
            value={tab}
            onChange={setTab}
            options={[
              { value: "tutor", label: <span className="row" style={{ gap: 6 }}><MessageCircle size={15} /> Tutor</span> },
              { value: "tours", label: <span className="row" style={{ gap: 6 }}><MapIcon size={15} /> Recorridos</span> },
              { value: "faq", label: <span className="row" style={{ gap: 6 }}><BookOpen size={15} /> Preguntas frecuentes</span> },
            ]}
          />
        </div>
        {tab === "tutor" && <Tutor />}
        {tab === "tours" && <TourList onOpen={setTourId} />}
        {tab === "faq" && <Faq />}
      </div>
    </div>
  );
}

// ─────────────────────────── Tutor ───────────────────────────

interface Msg {
  id: number;
  role: "user" | "bot";
  text?: string;
  answer?: TutorAnswer;
  generated?: { text: string } | { error: string } | "loading";
}

const EXAMPLES = ["¿Qué es el fémur?", "¿Qué nervio inerva el deltoides?", "Origen e inserción del sartorio", "Compara tibia y peroné", "¿Dónde está el páncreas?", "Funciones del cerebelo"];
let msgId = 0;
const history: Msg[] = []; // conserva la conversación mientras la app esté abierta

function Tutor() {
  const [msgs, setMsgs] = useState<Msg[]>(history);
  const [q, setQ] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const settings = useApp((s) => s.settings);

  const push = (m: Msg[]) => {
    history.splice(0, history.length, ...m);
    setMsgs(m);
  };

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const a = answer(t);
    push([...history, { id: ++msgId, role: "user", text: t }, { id: ++msgId, role: "bot", answer: a }]);
    setQ("");
  };

  useEffect(() => {
    const p = useTutorBridge.getState().take();
    if (p) ask(p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs]);

  const explain = async (m: Msg, question: string) => {
    if (!m.answer) return;
    const set = (g: Msg["generated"]) => push(history.map((x) => (x.id === m.id ? { ...x, generated: g } : x)));
    set("loading");
    try {
      const text = await ollamaExplain({ url: settings.ollamaUrl, model: settings.ollamaModel }, question, answerToText(m.answer));
      set({ text });
    } catch (e) {
      set({ error: `No se pudo contactar con Ollama en ${settings.ollamaUrl}: ${String(e)}` });
    }
  };

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="notice">
        El tutor es un <strong>sistema de reglas sin conexión</strong>: reconoce la estructura y lo que preguntas, y responde con el texto
        de las fichas locales y sus fuentes. No genera información nueva y, si un dato no está en las fichas, lo indica.
      </div>
      <div className="card chat" style={{ minHeight: 320 }} aria-live="polite">
        {msgs.length === 0 && (
          <div className="stack" style={{ alignItems: "flex-start" }}>
            <p className="muted">Prueba con alguna de estas preguntas:</p>
            <div className="chips">
              {EXAMPLES.map((e) => (
                <button key={e} className="chip" onClick={() => ask(e)}>{e}</button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={m.id} className="msg user">{m.text}</div>
          ) : (
            <BotMessage
              key={m.id}
              m={m}
              onAsk={ask}
              ollama={settings.ollamaEnabled}
              onExplain={() => void explain(m, msgs[i - 1]?.text ?? "")}
            />
          ),
        )}
        <div ref={endRef} />
      </div>
      <form
        className="search"
        style={{ padding: "6px 6px 6px 14px" }}
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
      >
        <input
          aria-label="Pregunta para el tutor"
          placeholder="Pregunta sobre una estructura: «¿qué inerva…?», «compara…», «¿dónde está…?»"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button className="btn primary sm" type="submit" disabled={!q.trim()}>
          <Send size={14} /> Preguntar
        </button>
      </form>
    </div>
  );
}

function BotMessage({ m, onAsk, ollama, onExplain }: { m: Msg; onAsk: (q: string) => void; ollama: boolean; onExplain: () => void }) {
  const a = m.answer!;
  return (
    <div className="msg bot" style={{ maxWidth: "92%", whiteSpace: "normal" }}>
      {a.draft && <div className="badge warn" style={{ marginBottom: 8 }}>Ficha en borrador · pendiente de revisión docente</div>}
      <div className="stack" style={{ gap: 10 }}>
        {a.sections.map((s, i) => (
          <div key={i}>
            <div style={{ fontWeight: 650, marginBottom: 3 }}>{s.heading}</div>
            {s.lines.length === 1 ? (
              <p className="small">{s.lines[0]}</p>
            ) : (
              <ul className="small" style={{ paddingLeft: 18, margin: 0 }}>
                {s.lines.map((l, j) => <li key={j}>{l}</li>)}
              </ul>
            )}
          </div>
        ))}
      </div>
      {a.sources.length > 0 && <div className="src">Fuentes: {a.sources.join(" · ")}</div>}
      <div className="row wrap" style={{ marginTop: 10, gap: 6 }}>
        {a.structureIds.length > 0 && (
          <button className="btn sm" onClick={() => openInAtlas(a.structureIds)}>
            <Box size={14} /> Ver en el atlas
          </button>
        )}
        {ollama && !a.notFound && (
          <button className="btn sm" onClick={onExplain} disabled={m.generated === "loading"} title="Usa el modelo de lenguaje local configurado en Ollama">
            <Cpu size={14} /> Explicar con modelo local
          </button>
        )}
        {a.suggestions.map((s) => (
          <button key={s} className="chip" onClick={() => onAsk(s)}>{s}</button>
        ))}
      </div>
      {m.generated && (
        <div className="notice warn" style={{ marginTop: 10 }}>
          {m.generated === "loading" ? (
            <span className="row"><span className="spinner" /> Generando con el modelo local…</span>
          ) : "error" in m.generated ? (
            m.generated.error
          ) : (
            <>
              <div className="badge warn" style={{ marginBottom: 6 }}>Texto generado por un modelo de lenguaje local · no verificado</div>
              <p className="small" style={{ whiteSpace: "pre-wrap" }}>{m.generated.text}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────── Recorridos ───────────────────────────

function TourList({ onOpen }: { onOpen: (id: string) => void }) {
  const [progress, setProgress] = useState<Record<string, { step: number; completed: boolean } | undefined>>({});
  useEffect(() => {
    void Promise.all(TOURS.map(async (t) => [t.id, await repo.getTour(t.id)] as const)).then((e) => setProgress(Object.fromEntries(e)));
  }, []);
  return (
    <div className="grid c2">
      {TOURS.map((t) => {
        const p = progress[t.id];
        const pct = p ? (p.completed ? 100 : Math.round((p.step / t.steps.length) * 100)) : 0;
        return (
          <button key={t.id} className="card hover stack" style={{ textAlign: "left", gap: 8 }} onClick={() => onOpen(t.id)}>
            <div className="row between">
              <strong>{t.title}</strong>
              {p?.completed ? <span className="badge ok"><Check size={12} /> Completado</span> : p ? <span className="badge accent">En curso</span> : null}
            </div>
            <span className="muted small">{t.description}</span>
            <span className="faint small">{t.steps.length} pasos</span>
            <div className="bar"><i style={{ width: `${pct}%` }} /></div>
          </button>
        );
      })}
    </div>
  );
}

function stepIds(keys: string[]): string[] {
  return keys.flatMap((k) => {
    const c = cardByKey(k);
    return (c ? structuresOfCard(c) : catalog.byBase.get(k) ?? []).map((s) => s.id);
  });
}

function TourRunner({ tour, onExit }: { tour: Tour; onExit: () => void }) {
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const bump = useApp((s) => s.bumpProgress);

  useEffect(() => {
    const snap = snapshotAtlas();
    void repo.getTour(tour.id).then((p) => {
      if (p && !p.completed) setStep(Math.min(p.step, tour.steps.length - 1));
      setReady(true);
    });
    const a = useAtlas.getState();
    a.setOnlySystems(tour.systems);
    a.setPractice(false);
    a.isolate(null);
    a.select(null);
    // atenuar el resto para que las estructuras profundas resaltadas se vean
    a.setGhost(true);
    useAtlas.setState({ hidden: new Set(), regionFilter: null });
    return () => restoreAtlas(snap);
  }, [tour]);

  const st = tour.steps[step];
  useEffect(() => {
    if (!ready) return;
    const ids = stepIds(st.keys);
    const a = useAtlas.getState();
    a.setHighlight(ids);
    if (st.view) a.view(st.view);
    const t = setTimeout(() => useAtlas.getState().focus(ids), st.view ? 700 : 0);
    void repo.setTour(tour.id, step, false);
    return () => clearTimeout(t);
  }, [st, step, tour, ready]);

  const finish = async () => {
    await repo.setTour(tour.id, tour.steps.length, true);
    bump();
    onExit();
  };

  const cards = st.keys.map((k) => cardByKey(k)).filter((c): c is NonNullable<typeof c> => !!c);
  return (
    <div className="identify-layout" style={{ gridTemplateColumns: "1fr 420px" }}>
      <ViewerPane />
      <aside className="identify-side" aria-label="Recorrido guiado">
        <div className="row between">
          <button className="btn ghost sm" onClick={onExit}><ArrowLeft size={14} /> Recorridos</button>
          <span className="faint small">Paso {step + 1} de {tour.steps.length}</span>
        </div>
        <h2 style={{ fontSize: 19 }}>{tour.title}</h2>
        <div className="progress-dots" aria-hidden>
          {tour.steps.map((_, i) => <i key={i} className={i < step ? "ok" : i === step ? "cur" : ""} />)}
        </div>
        <p className="notice">{st.hint}</p>
        {cards.map((c) => (
          <div key={c.key} className="card stack" style={{ gap: 6, padding: 14 }}>
            <div className="row between">
              <strong>{cardTitle(c)}</strong>
              {c.review !== "reviewed" && <span className="badge warn">Borrador</span>}
            </div>
            <p className="small muted">{c.summary}</p>
            <button className="btn ghost sm" style={{ alignSelf: "flex-start" }} onClick={() => openInAtlas(structuresOfCard(c).map((s) => s.id))}>
              Abrir ficha completa en el atlas
            </button>
          </div>
        ))}
        <div className="spacer" />
        <div className="row">
          <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={15} /> Anterior</button>
          <div className="spacer" />
          {step < tour.steps.length - 1 ? (
            <button className="btn primary" onClick={() => setStep(step + 1)}>Siguiente <ArrowRight size={15} /></button>
          ) : (
            <button className="btn primary" onClick={() => void finish()}><Check size={15} /> Finalizar</button>
          )}
        </div>
      </aside>
    </div>
  );
}

// ─────────────────────────── Preguntas frecuentes ───────────────────────────

const FAQ: { q: string; a: string }[] = [
  { q: "¿Necesito internet, una cuenta o una suscripción?", a: "No. Los modelos 3D, las fichas, el tutor y las evaluaciones están dentro de la aplicación, y tu progreso se guarda en una base de datos SQLite en tu equipo. No hay inicio de sesión, claves ni fechas de caducidad." },
  { q: "¿De dónde salen los modelos 3D?", a: "De BodyParts3D 3.0 (Database Center for Life Science, Japón), con licencia CC BY-SA 2.1 JP. Cada malla corresponde a una estructura real con su identificador FMA. Se han simplificado (menos triángulos) para funcionar en equipos con gráficos integrados." },
  { q: "¿Qué significa «ficha en borrador»?", a: "La ficha se redactó a partir de la bibliografía que cita, pero todavía no ha sido revisada y firmada por un docente. Por eso se marca y, por defecto, no se usa en las evaluaciones. Puedes activarlas en Evaluaciones." },
  { q: "¿El tutor es una inteligencia artificial?", a: "No. Es un sistema de reglas que reconoce la estructura y el tipo de pregunta y muestra el texto de las fichas. Si activas Ollama en Configuración, puedes pedir además una explicación a un modelo de lenguaje que tú ejecutes en tu propio equipo; esas respuestas se marcan como generadas y no verificadas." },
  { q: "¿Cómo funciona la repetición espaciada?", a: "Cada respuesta actualiza una tarjeta por estructura (algoritmo SM-2). Si aciertas, el siguiente repaso se programa cada vez más lejos (1 día, 6 días…); si fallas, vuelve a la cola de repaso en 10 minutos. En Evaluaciones → Repaso tienes las pendientes." },
  { q: "¿Cómo selecciono una estructura que está debajo de otra?", a: "Oculta la capa superior (H), baja la opacidad del sistema en el panel izquierdo o aísla la estructura (I). Las capas casi transparentes se ignoran al hacer clic." },
  { q: "¿Dónde se guardan mis datos y cómo hago una copia?", a: "En la carpeta de datos de la aplicación (corpus3d.sqlite). En Mi progreso puedes exportar todo a un archivo JSON, importarlo en otro equipo o crear una copia de seguridad de la base de datos." },
  { q: "La aplicación va lenta en mi portátil", a: "En Configuración elige calidad gráfica «Baja», activa el límite de 30 FPS y muestra sólo los sistemas que estés estudiando: cada sistema visible añade geometría a la escena." },
];

function Faq() {
  return (
    <div className="stack">
      {FAQ.map((f) => (
        <details key={f.q} className="card" style={{ padding: "14px 18px" }}>
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>{f.q}</summary>
          <p className="muted small" style={{ marginTop: 8 }}>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
