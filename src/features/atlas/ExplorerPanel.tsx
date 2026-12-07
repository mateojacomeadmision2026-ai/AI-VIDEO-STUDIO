import { ChevronRight, Eye, EyeOff, Focus, Search, X } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { catalog, type TreeNode } from "@/core/catalog";
import { REGIONS, SYSTEMS, SYSTEM_BY_ID } from "@/core/labels";
import { SearchIndex, structureDocs } from "@/core/search";
import type { SystemId } from "@/core/types";
import { cardFor } from "@/content";
import { useApp } from "@/state/appStore";
import { useAtlas } from "@/state/atlasStore";

export const searchIndex = new SearchIndex(
  structureDocs(catalog.structures, (s) => {
    const c = cardFor(s);
    return c ? [c.latin ?? "", ...(c.synonyms ?? [])] : [];
  }),
);

type Tab = "systems" | "regions" | "mine";

export function ExplorerPanel() {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Tab>("systems");
  const hits = useMemo(() => (q.trim() ? searchIndex.search(q, 40) : []), [q]);
  const practice = useAtlas((s) => s.practice);

  return (
    <aside className="panel" aria-label="Explorador anatómico">
      <div className="panel-head">
        <div className="search">
          <Search size={15} className="faint" />
          <input
            id="atlas-search"
            type="search"
            placeholder="Buscar estructura (español, inglés, latín)…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && hits[0]) pick(hits[0].id);
              if (e.key === "Escape") setQ("");
            }}
            aria-label="Buscar estructura"
          />
          {q ? (
            <button className="icon-btn sm" onClick={() => setQ("")} aria-label="Limpiar búsqueda">
              <X size={14} />
            </button>
          ) : (
            <span className="kbd">Ctrl K</span>
          )}
        </div>
        {!q && (
          <div className="seg" role="tablist" aria-label="Modo del explorador">
            {(
              [
                ["systems", "Sistemas"],
                ["regions", "Regiones"],
                ["mine", "Lo mío"],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button key={id} role="tab" aria-pressed={tab === id} aria-selected={tab === id} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="panel-body scroll">
        {q ? (
          <SearchResults hits={hits.map((h) => h.id)} practice={practice} />
        ) : tab === "systems" ? (
          <SystemsTab />
        ) : tab === "regions" ? (
          <RegionsTab />
        ) : (
          <MineTab />
        )}
      </div>
    </aside>
  );
}

function pick(id: string) {
  const st = catalog.get(id);
  const a = useAtlas.getState();
  if (st && !a.visibleSystems.has(st.system)) a.setSystemVisible(st.system, true);
  if (st && a.regionFilter && st.region !== a.regionFilter) a.setRegion(null);
  if (a.hidden.has(id)) a.toggleHidden(id);
  if (a.isolated && !a.isolated.has(id)) a.isolate(null);
  a.select(id, { focus: true });
}

function SearchResults({ hits, practice }: { hits: string[]; practice: boolean }) {
  const sel = useAtlas((s) => s.selectedId);
  if (!hits.length) return <p className="faint small" style={{ padding: 16 }}>Sin resultados.</p>;
  return (
    <div role="listbox" aria-label="Resultados de búsqueda" style={{ paddingTop: 6 }}>
      {hits.map((id) => {
        const s = catalog.get(id)!;
        return (
          <div
            key={id}
            role="option"
            tabIndex={0}
            aria-selected={sel === id}
            className="list-item"
            onClick={() => pick(id)}
            onKeyDown={(e) => e.key === "Enter" && pick(id)}
          >
            <span className="swatch" style={{ background: SYSTEM_BY_ID[s.system].color }} />
            <span className="grow">
              {s.nameEs}
              {!practice && <span className="faint small"> · {s.nameEn}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function SystemsTab() {
  const visible = useAtlas((s) => s.visibleSystems);
  const opacity = useAtlas((s) => s.systemOpacity);
  const setVisible = useAtlas((s) => s.setSystemVisible);
  const setOnly = useAtlas((s) => s.setOnlySystems);
  const setOpacity = useAtlas((s) => s.setSystemOpacity);
  const [treeSystem, setTreeSystem] = useState<SystemId>("skeletal");
  const present = catalog.systemsPresent();

  return (
    <>
      <div className="section-title">Capas por sistema</div>
      {SYSTEMS.filter((s) => present.includes(s.id)).map((s) => (
        <div className="system-row" key={s.id}>
          <input
            type="checkbox"
            checked={visible.has(s.id)}
            onChange={(e) => setVisible(s.id, e.target.checked)}
            aria-label={`Mostrar sistema ${s.label}`}
          />
          <span className="swatch" style={{ background: s.color }} />
          <span
            className="name"
            title={`${s.description} Clic: ver sólo este sistema.`}
            onClick={() => {
              setOnly([s.id]);
              setTreeSystem(s.id);
            }}
          >
            {s.label} <span className="count">{catalog.bySystem.get(s.id)?.length}</span>
          </span>
          <input
            className="op"
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={opacity[s.id]}
            onChange={(e) => setOpacity(s.id, Number(e.target.value))}
            aria-label={`Opacidad del sistema ${s.label}`}
            title={`Opacidad: ${Math.round(opacity[s.id] * 100)} %`}
          />
        </div>
      ))}
      <div className="section-title row between" style={{ marginRight: 14 }}>
        <span>Jerarquía</span>
        <select value={treeSystem} onChange={(e) => setTreeSystem(e.target.value as SystemId)} aria-label="Sistema del árbol">
          {SYSTEMS.filter((s) => present.includes(s.id)).map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <SystemTree system={treeSystem} />
    </>
  );
}

const SystemTree = memo(function SystemTree({ system }: { system: SystemId }) {
  const tree = useMemo(() => catalog.tree(system), [system]);
  return (
    <div style={{ paddingBottom: 24 }}>
      {tree.map((r) => (
        <details key={r.region} className="tree-group">
          <summary className="tree-head">
            <ChevronRight size={14} className="chev" />
            <span style={{ flex: 1 }}>{r.label}</span>
            <span className="count">{r.count}</span>
          </summary>
          {r.nodes.map((n) => (
            <TreeRow key={n.kind === "leaf" ? n.structure.id : n.key} node={n} />
          ))}
        </details>
      ))}
    </div>
  );
});

function TreeRow({ node }: { node: TreeNode }) {
  const sel = useAtlas((s) => s.selectedId);
  const hidden = useAtlas((s) => s.hidden);
  const ids = node.kind === "leaf" ? [node.structure.id] : node.members.map((m) => m.id);
  const label = node.kind === "leaf" ? node.structure.nameEs : node.label;
  const allHidden = ids.every((i) => hidden.has(i));
  const isSel = ids.includes(sel ?? "");
  const toggle = () => {
    const a = useAtlas.getState();
    if (allHidden) ids.forEach((i) => a.toggleHidden(i));
    else ids.filter((i) => !hidden.has(i)).forEach((i) => a.toggleHidden(i));
  };
  return (
    <div
      className={`list-item${allHidden ? " hidden-item" : ""}`}
      aria-selected={isSel}
      role="treeitem"
      tabIndex={0}
      onClick={() => pick(ids[0])}
      onKeyDown={(e) => e.key === "Enter" && pick(ids[0])}
      style={{ paddingLeft: 30 }}
    >
      <span className="grow" title={label}>
        {label}
      </span>
      {node.kind === "pair" && (
        <span className="pair-sides" onClick={(e) => e.stopPropagation()}>
          {node.members.map((m) => (
            <button key={m.id} className="side-btn" aria-pressed={sel === m.id} onClick={() => pick(m.id)} title={m.nameEs}>
              {m.side === "right" ? "D" : m.side === "left" ? "I" : "·"}
            </button>
          ))}
        </span>
      )}
      <span className="tools" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn sm" onClick={toggle} aria-label={allHidden ? "Mostrar" : "Ocultar"} title={allHidden ? "Mostrar" : "Ocultar"}>
          {allHidden ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
        <button
          className="icon-btn sm"
          onClick={() => {
            useAtlas.getState().isolate(ids);
            useAtlas.getState().focus(ids);
          }}
          aria-label="Aislar"
          title="Aislar"
        >
          <Focus size={14} />
        </button>
      </span>
    </div>
  );
}

function RegionsTab() {
  const region = useAtlas((s) => s.regionFilter);
  const setRegion = useAtlas((s) => s.setRegion);
  const visible = useAtlas((s) => s.visibleSystems);
  return (
    <>
      <div className="section-title">Exploración por regiones</div>
      <p className="faint small" style={{ margin: "0 14px 8px" }}>
        Muestra sólo las estructuras de una región en los sistemas visibles y encuadra la cámara.
      </p>
      <div
        className="list-item"
        aria-selected={region === null}
        role="option"
        tabIndex={0}
        onClick={() => {
          setRegion(null);
          useAtlas.getState().resetView();
        }}
      >
        <span className="grow">Cuerpo completo</span>
      </div>
      {REGIONS.filter((r) => r.id !== "multiple").map((r) => {
        const all = catalog.byRegion.get(r.id) ?? [];
        const inVisible = all.filter((s) => visible.has(s.system));
        return (
          <div
            key={r.id}
            className="list-item"
            aria-selected={region === r.id}
            role="option"
            tabIndex={0}
            onClick={() => {
              setRegion(r.id);
              useAtlas.getState().focus((inVisible.length ? inVisible : all).map((s) => s.id));
            }}
          >
            <span className="grow">{r.label}</span>
            <span className="count">
              {inVisible.length}/{all.length}
            </span>
          </div>
        );
      })}
    </>
  );
}

function MineTab() {
  const favorites = useApp((s) => s.favorites);
  const flags = useApp((s) => s.reviewFlags);
  const history = useAtlas((s) => s.history);
  const hidden = useAtlas((s) => s.hidden);
  const showAll = useAtlas((s) => s.showAll);
  const list = (title: string, ids: string[], empty: string) => (
    <>
      <div className="section-title">{title}</div>
      {ids.length === 0 && <p className="faint small" style={{ margin: "0 14px 6px" }}>{empty}</p>}
      {ids.map((id) => {
        const s = catalog.get(id);
        if (!s) return null;
        return (
          <div key={id} className="list-item" role="option" tabIndex={0} onClick={() => pick(id)} onKeyDown={(e) => e.key === "Enter" && pick(id)}>
            <span className="swatch" style={{ background: SYSTEM_BY_ID[s.system].color }} />
            <span className="grow">{s.nameEs}</span>
          </div>
        );
      })}
    </>
  );
  return (
    <div style={{ paddingBottom: 20 }}>
      {list("Favoritos", [...favorites], "Marca estructuras con ★ en la ficha.")}
      {list("Pendientes de repasar", [...flags], "Usa «Repasar» en la ficha para añadirlas.")}
      {list("Visitadas en esta sesión", history.slice(0, 15), "Aún no has seleccionado estructuras.")}
      <div className="section-title row between" style={{ marginRight: 14 }}>
        <span>Ocultas ({hidden.size})</span>
        {hidden.size > 0 && (
          <button className="btn sm" onClick={showAll}>
            Mostrar todo
          </button>
        )}
      </div>
      {[...hidden].slice(0, 50).map((id) => (
        <div key={id} className="list-item hidden-item" onClick={() => useAtlas.getState().toggleHidden(id)} role="option" tabIndex={0}>
          <EyeOff size={13} />
          <span className="grow">{catalog.get(id)?.nameEs}</span>
        </div>
      ))}
    </div>
  );
}
