import { ArrowLeftRight, Box, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { REGION_LABEL, SYSTEMS, SYSTEM_BY_ID } from "@/core/labels";
import { normalize } from "@/core/search";
import type { SystemId } from "@/core/types";
import { ALL_CARDS, cardTitle, structuresOfCard } from "@/content";
import { KIND_LABEL, type Card } from "@/content/types";
import { compare, entityByRef } from "@/tutor/engine";
import { openInAtlas } from "@/state/navigation";
import { CardBody } from "../atlas/InfoPanel";

type KindFilter = Card["kind"] | "all";

interface Row {
  card: Card;
  title: string;
  system: SystemId;
  region: string;
  ids: string[];
  haystack: string;
}

const ROWS: Row[] = ALL_CARDS.map((c) => {
  const list = structuresOfCard(c);
  const title = cardTitle(c);
  return {
    card: c,
    title,
    system: list[0]?.system ?? "skeletal",
    region: list[0] ? REGION_LABEL[list[0].region] : "",
    ids: list.map((s) => s.id),
    haystack: normalize([title, c.latin, ...(c.synonyms ?? []), c.key, ...list.map((s) => s.nameEn)].join(" ")),
  };
})
  .filter((r) => r.ids.length)
  .sort((a, b) => a.title.localeCompare(b.title, "es"));

export default function LibraryPage() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [system, setSystem] = useState<SystemId | "all">("all");
  const [selected, setSelected] = useState<string | null>(ROWS[0]?.card.key ?? null);
  const [compareWith, setCompareWith] = useState<string | null>(null);
  const [comparing, setComparing] = useState(false);

  const rows = useMemo(() => {
    const nq = normalize(q);
    return ROWS.filter(
      (r) =>
        (kind === "all" || r.card.kind === kind || (kind === "nerve" && r.card.kind === "brain")) &&
        (system === "all" || r.system === system) &&
        (!nq || nq.split(" ").every((t) => r.haystack.includes(t))),
    );
  }, [q, kind, system]);

  const sel = ROWS.find((r) => r.card.key === selected) ?? null;
  const other = ROWS.find((r) => r.card.key === compareWith) ?? null;
  const systemsPresent = SYSTEMS.filter((s) => ROWS.some((r) => r.system === s.id));

  const choose = (key: string) => {
    if (comparing && sel && key !== sel.card.key) {
      setCompareWith(key);
      setComparing(false);
    } else {
      setSelected(key);
      setCompareWith(null);
    }
  };

  return (
    <div className="atlas" style={{ gridTemplateColumns: "340px 1fr" }}>
      <aside className="panel" aria-label="Lista de fichas">
        <div className="panel-head stack" style={{ gap: 10 }}>
          <div className="search">
            <Search size={15} className="faint" />
            <input type="search" placeholder="Buscar ficha…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar ficha" />
          </div>
          <div className="row" style={{ gap: 6 }}>
            <select value={kind} onChange={(e) => setKind(e.target.value as KindFilter)} aria-label="Tipo" style={{ flex: 1 }}>
              <option value="all">Todos los tipos</option>
              <option value="bone">Huesos</option>
              <option value="muscle">Músculos</option>
              <option value="organ">Órganos</option>
              <option value="nerve">Sistema nervioso</option>
              <option value="vessel">Vasos</option>
            </select>
            <select value={system} onChange={(e) => setSystem(e.target.value as SystemId | "all")} aria-label="Sistema" style={{ flex: 1 }}>
              <option value="all">Todos los sistemas</option>
              {systemsPresent.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          {comparing && (
            <div className="notice small row between">
              Elige la segunda ficha para comparar
              <button className="icon-btn" aria-label="Cancelar comparación" onClick={() => setComparing(false)}><X size={14} /></button>
            </div>
          )}
          <span className="faint small">{rows.length} fichas</span>
        </div>
        <div className="panel-body scroll-y" role="listbox" aria-label="Fichas">
          {rows.map((r) => (
            <button
              key={r.card.key}
              role="option"
              aria-selected={r.card.key === selected || r.card.key === compareWith}
              className="list-item"
              style={{ width: "100%" }}
              onClick={() => choose(r.card.key)}
            >
              <span className="swatch" style={{ background: SYSTEM_BY_ID[r.system].color }} />
              <span className="grow" style={{ textAlign: "left" }}>{r.title}</span>
              {r.card.review !== "reviewed" && <span className="faint small" title="Borrador">·</span>}
            </button>
          ))}
        </div>
      </aside>

      <section className="page-scroll" aria-label="Ficha">
        <div className="container" style={{ maxWidth: comparing || other ? 1100 : 820 }}>
          {!sel && <p className="muted">Selecciona una ficha.</p>}
          {sel && other ? (
            <Comparison a={sel} b={other} onClose={() => setCompareWith(null)} />
          ) : (
            sel && (
              <div className="stack" style={{ gap: 14 }}>
                <div className="row between wrap">
                  <div>
                    <div className="row wrap" style={{ gap: 6, marginBottom: 6 }}>
                      <span className="badge">{KIND_LABEL[sel.card.kind]}</span>
                      <span className="badge">{SYSTEM_BY_ID[sel.system].label}</span>
                      <span className="badge">{sel.region}</span>
                      {sel.card.review === "reviewed" ? <span className="badge ok">Revisada</span> : <span className="badge warn">Borrador</span>}
                    </div>
                    <h1 className="page-title">{sel.title}</h1>
                    {sel.card.latin && <p className="faint"><i>{sel.card.latin}</i></p>}
                  </div>
                  <div className="row">
                    <button className="btn" onClick={() => setComparing(true)}><ArrowLeftRight size={15} /> Comparar</button>
                    <button className="btn primary" onClick={() => openInAtlas(sel.ids)}><Box size={15} /> Ver en el atlas</button>
                  </div>
                </div>
                <div className="card info stack">
                  <CardBody card={sel.card} hideNames={false} onRelated={(ids) => openInAtlas(ids)} />
                </div>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
}

function Comparison({ a, b, onClose }: { a: Row; b: Row; onClose: () => void }) {
  const ea = entityByRef(`card:${a.card.key}`);
  const eb = entityByRef(`card:${b.card.key}`);
  if (!ea || !eb) return null;
  const res = compare(ea, eb);
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="row between wrap">
        <h1 className="page-title">{a.title} <span className="faint">frente a</span> {b.title}</h1>
        <div className="row">
          <button className="btn" onClick={() => openInAtlas([...a.ids, ...b.ids])}><Box size={15} /> Ver ambas en el atlas</button>
          <button className="btn ghost" onClick={onClose}><X size={15} /> Cerrar</button>
        </div>
      </div>
      {res.draft && <div className="notice warn small">Al menos una de las fichas está en borrador (pendiente de revisión docente).</div>}
      <table className="table">
        <thead>
          <tr><th style={{ width: 170 }}></th><th>{a.title}</th><th>{b.title}</th></tr>
        </thead>
        <tbody>
          {res.sections.map((s) => {
            const [la, lb] = s.lines;
            const strip = (l: string | undefined, t: string) => (l?.startsWith(`${t}: `) ? l.slice(t.length + 2) : l ?? "");
            if (s.lines.length !== 2 || !la.startsWith(`${a.title}:`))
              return (
                <tr key={s.heading}><td className="faint">{s.heading}</td><td colSpan={2}>{s.lines.join(" ")}</td></tr>
              );
            return (
              <tr key={s.heading} style={{ verticalAlign: "top" }}>
                <td className="faint">{s.heading}</td>
                <td>{strip(la, a.title)}</td>
                <td>{strip(lb, b.title)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="faint small">Fuentes: {res.sources.join(" · ")}</p>
    </div>
  );
}
