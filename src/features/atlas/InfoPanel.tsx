import { ArrowLeftRight, BookmarkPlus, Eye, EyeOff, Focus, GraduationCap, Scan, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { catalog } from "@/core/catalog";
import { REGION_LABEL, SIDE_LABEL, SYSTEM_BY_ID } from "@/core/labels";
import { cardFor, relatedStructures } from "@/content";
import { SOURCES } from "@/content/sources";
import { FIELD_LABELS, FIELD_ORDER, KIND_LABEL, type Card } from "@/content/types";
import { repo } from "@/persistence";
import { useApp } from "@/state/appStore";
import { useAtlas } from "@/state/atlasStore";
import { useTutorBridge } from "@/tutor/bridge";

export function InfoPanel() {
  const id = useAtlas((s) => s.selectedId);
  const s = catalog.get(id);

  // Registrar visita (sólo si permanece seleccionada un momento)
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => {
      void repo.recordVisit(id).then(() => useApp.getState().bumpProgress());
    }, 900);
    return () => clearTimeout(t);
  }, [id]);

  return (
    <aside className="panel right" aria-label="Información de la estructura">
      <div className="panel-body scroll">{s ? <StructureInfo key={s.id} id={s.id} /> : <Welcome />}</div>
    </aside>
  );
}

function Welcome() {
  return (
    <div className="info">
      <h2>Explora el cuerpo humano</h2>
      <p className="muted">
        Haz clic sobre cualquier estructura del modelo para ver su ficha. Arrastra para rotar, usa la rueda para acercar y el botón
        derecho para desplazar.
      </p>
      <div className="kv small">
        <dt>Clic</dt>
        <dd>Seleccionar estructura</dd>
        <dt>Arrastrar</dt>
        <dd>Rotar</dd>
        <dt>Rueda</dt>
        <dd>Zoom (hacia el cursor)</dd>
        <dt>Botón derecho</dt>
        <dd>Desplazar</dd>
        <dt>1 – 6</dt>
        <dd>Vistas anterior, posterior, lateral derecha/izquierda, superior, inferior</dd>
        <dt>H / I / F</dt>
        <dd>Ocultar / aislar / enfocar selección</dd>
        <dt>G</dt>
        <dd>Atenuar lo no seleccionado</dd>
        <dt>R</dt>
        <dd>Restablecer vista</dd>
        <dt>Esc</dt>
        <dd>Quitar aislamiento o selección</dd>
      </div>
      <div className="notice">
        Modelos: BodyParts3D © DBCLS (CC BY-SA 2.1 JP), modelo adulto masculino. {catalog.structures.length} estructuras
        individuales con identificadores FMA.
      </div>
    </div>
  );
}

function StructureInfo({ id }: { id: string }) {
  const s = catalog.get(id)!;
  const card = cardFor(s);
  const practice = useAtlas((st) => st.practice);
  const hidden = useAtlas((st) => st.hidden.has(id));
  const isolated = useAtlas((st) => !!st.isolated);
  const ghost = useAtlas((st) => st.ghostOthers);
  const favorites = useApp((st) => st.favorites);
  const flags = useApp((st) => st.reviewFlags);
  const toggleFav = useApp((st) => st.toggleFavorite);
  const toggleFlag = useApp((st) => st.toggleReviewFlag);
  const [reveal, setReveal] = useState(false);
  const counterpart = catalog.counterpart(s);
  const askTutor = useTutorBridge((b) => b.ask);
  const a = useAtlas.getState();
  const nameHidden = practice && !reveal;

  return (
    <div className="info">
      <div className="stack" style={{ gap: 6 }}>
        <div className="row wrap" style={{ gap: 6 }}>
          <span className="badge" style={{ color: SYSTEM_BY_ID[s.system].color }}>
            ● {SYSTEM_BY_ID[s.system].label}
          </span>
          <span className="badge">{REGION_LABEL[s.region]}</span>
          {s.side !== "midline" && <span className="badge">{SIDE_LABEL[s.side]}</span>}
          {card && <span className="badge accent">{KIND_LABEL[card.kind]}</span>}
        </div>
        {nameHidden ? (
          <div className="stack">
            <h2>¿Qué estructura es?</h2>
            <button className="btn sm" onClick={() => setReveal(true)}>
              Mostrar nombre
            </button>
          </div>
        ) : (
          <>
            <h2 className="selectable">{s.nameEs}</h2>
            <div className="faint small selectable">
              {card?.latin && <span className="latin">{card.latin} · </span>}
              {s.nameEn} · <span title="Identificador estable FMA / BodyParts3D">{s.id}</span>
            </div>
          </>
        )}
      </div>

      <div className="row wrap" style={{ gap: 4 }}>
        <button className="icon-btn" aria-pressed={favorites.has(id)} onClick={() => void toggleFav(id)} title="Favorito" aria-label="Marcar como favorito">
          <Star size={17} />
        </button>
        <button className="icon-btn" aria-pressed={flags.has(id)} onClick={() => void toggleFlag(id)} title="Pendiente de repasar" aria-label="Marcar como pendiente de repasar">
          <BookmarkPlus size={17} />
        </button>
        <button className="icon-btn" onClick={() => a.focus([id])} title="Enfocar (F)" aria-label="Enfocar">
          <Scan size={17} />
        </button>
        <button className="icon-btn" aria-pressed={hidden} onClick={() => a.toggleHidden(id)} title="Ocultar (H)" aria-label="Ocultar">
          {hidden ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
        <button
          className="icon-btn"
          aria-pressed={isolated}
          onClick={() => {
            a.isolate(isolated ? null : [id]);
            if (!isolated) a.focus([id]);
          }}
          title="Aislar (I)"
          aria-label="Aislar"
        >
          <Focus size={17} />
        </button>
        <button className="icon-btn" aria-pressed={ghost} onClick={() => a.setGhost(!ghost)} title="Atenuar el resto (G)" aria-label="Atenuar el resto">
          <span style={{ fontWeight: 700, fontSize: 13 }}>G</span>
        </button>
        {counterpart && (
          <button className="icon-btn" onClick={() => a.select(counterpart.id, { focus: true })} title={`Ir a: ${counterpart.nameEs}`} aria-label="Ver contralateral">
            <ArrowLeftRight size={17} />
          </button>
        )}
        {card && !nameHidden && (
          <button
            className="btn sm ghost"
            onClick={() => {
              askTutor(`¿Qué es ${s.nameEs.replace(/ (derech|izquierd)(o|a|os|as)$/, "")}?`);
              useApp.getState().go("study");
            }}
          >
            <GraduationCap size={15} /> Tutor
          </button>
        )}
      </div>

      {card ? (
        <CardBody card={card} hideNames={nameHidden} />
      ) : (
        <div className="notice">
          Esta estructura todavía no tiene ficha educativa. Su nombre, sistema, región y geometría proceden del conjunto de datos
          BodyParts3D (identificador {s.id}). Las fichas se amplían en <code>src/content/cards</code>.
        </div>
      )}

      <Notes id={id} />

      <details>
        <summary className="faint small" style={{ cursor: "pointer" }}>
          Datos técnicos de la malla
        </summary>
        <dl className="kv small" style={{ marginTop: 8 }}>
          <dt>ID</dt>
          <dd>{s.id}</dd>
          <dt>Triángulos</dt>
          <dd>
            {s.triangles.toLocaleString("es")} (original: {s.sourceTriangles.toLocaleString("es")})
          </dd>
          <dt>Sistemas FMA</dt>
          <dd>{s.systems.map((x) => SYSTEM_BY_ID[x].label).join(", ")}</dd>
          <dt>Fuente</dt>
          <dd>BodyParts3D 3.0, DBCLS</dd>
        </dl>
      </details>
    </div>
  );
}

export function CardBody({ card, hideNames, onRelated }: { card: Card; hideNames: boolean; onRelated?: (ids: string[]) => void }) {
  const rec = card as unknown as Record<string, unknown>;
  const related = relatedStructures(card);
  return (
    <>
      {card.review === "draft" && (
        <div className="notice warn small">
          Ficha en <b>borrador</b>: redactada a partir de las fuentes citadas y pendiente de revisión por un docente.
        </div>
      )}
      {!hideNames && <p className="selectable">{card.summary}</p>}
      {FIELD_ORDER[card.kind].map((f) => {
        const v = rec[f];
        if (v === undefined || (Array.isArray(v) && v.length === 0)) return null;
        const pending = card.pending?.includes(f);
        return (
          <div className="field" key={f}>
            <div className="field-label">
              {FIELD_LABELS[f]} {pending && <span className="pending">· pendiente de verificación</span>}
            </div>
            {Array.isArray(v) ? (
              <ul className="selectable">
                {(v as string[]).map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            ) : (
              <div className="field-value selectable">{String(v)}</div>
            )}
          </div>
        );
      })}
      {related.length > 0 && (
        <div className="field">
          <div className="field-label">Estructuras relacionadas</div>
          <div className="chips">
            {related.map((r) => (
              <button
                key={r.key}
                className="chip"
                onClick={() => {
                  if (onRelated) return onRelated(r.ids);
                  const a = useAtlas.getState();
                  const st = catalog.get(r.ids[0])!;
                  if (!a.visibleSystems.has(st.system)) a.setSystemVisible(st.system, true);
                  a.select(r.ids[0], { focus: true });
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="field">
        <div className="field-label">Fuentes</div>
        <ul className="small muted">
          {card.sources.map((s) => (
            <li key={s.id}>
              {SOURCES[s.id]?.citation}
              {s.detail ? ` — ${s.detail}` : ""}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function Notes({ id }: { id: string }) {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    let alive = true;
    void repo.getNote(id).then((t) => alive && setText(t));
    return () => {
      alive = false;
    };
  }, [id]);
  const save = (v: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void repo.setNote(id, v).then(() => setSaved(true));
    }, 600);
  };
  return (
    <div className="field">
      <div className="field-label row between">
        <span>Mis anotaciones</span>
        <span className="faint" style={{ textTransform: "none", letterSpacing: 0 }}>
          {saved ? "Guardado" : "Guardando…"}
        </span>
      </div>
      <textarea
        value={text}
        placeholder="Escribe tus notas sobre esta estructura…"
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
          save(e.target.value);
        }}
        aria-label="Anotaciones personales"
      />
    </div>
  );
}
