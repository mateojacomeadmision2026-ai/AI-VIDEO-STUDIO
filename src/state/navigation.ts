/** Acciones compartidas entre páginas para mostrar estructuras en el visor 3D. */
import { catalog } from "@/core/catalog";
import type { SystemId } from "@/core/types";
import { useApp } from "./appStore";
import { useAtlas, type ViewPreset } from "./atlasStore";

/** Hace visibles los sistemas de las estructuras y quita filtros que las oculten. */
export function revealStructures(ids: string[]) {
  const a = useAtlas.getState();
  const systems = new Set<SystemId>();
  for (const id of ids) {
    const s = catalog.get(id);
    if (s) systems.add(s.system);
  }
  for (const s of systems) if (!a.visibleSystems.has(s)) a.setSystemVisible(s, true);
  if (a.regionFilter && ids.some((id) => catalog.get(id)?.region !== a.regionFilter)) a.setRegion(null);
  const hidden = ids.filter((id) => a.hidden.has(id));
  for (const id of hidden) a.toggleHidden(id);
  if (a.isolated && ids.some((id) => !a.isolated!.has(id))) a.isolate(null);
}

/** Abre el atlas con las estructuras seleccionadas/resaltadas y la cámara enfocada. */
export function openInAtlas(ids: string[], opts: { view?: ViewPreset } = {}) {
  if (!ids.length) return;
  const a = useAtlas.getState();
  revealStructures(ids);
  a.setHighlight(ids.length > 1 ? ids : []);
  a.select(ids[0]);
  useApp.getState().go("atlas");
  // dar tiempo a que el visor se monte antes de enviar la orden de cámara
  setTimeout(() => {
    if (opts.view) useAtlas.getState().view(opts.view);
    setTimeout(() => useAtlas.getState().focus(ids), opts.view ? 650 : 0);
  }, 60);
}

type AtlasSnapshot = Pick<
  ReturnType<typeof useAtlas.getState>,
  "visibleSystems" | "hidden" | "isolated" | "regionFilter" | "ghostOthers" | "practice" | "selectedId" | "labels" | "systemOpacity"
>;

/** Guarda el estado del atlas para restaurarlo al salir de un cuestionario o recorrido. */
export function snapshotAtlas(): AtlasSnapshot {
  const a = useAtlas.getState();
  return {
    visibleSystems: new Set(a.visibleSystems),
    hidden: new Set(a.hidden),
    isolated: a.isolated ? new Set(a.isolated) : null,
    regionFilter: a.regionFilter,
    ghostOthers: a.ghostOthers,
    practice: a.practice,
    selectedId: a.selectedId,
    labels: a.labels,
    systemOpacity: { ...a.systemOpacity },
  };
}

export function restoreAtlas(s: AtlasSnapshot) {
  useAtlas.setState({ ...s, highlighted: new Set(), wrongId: null, pickHandler: null, hoveredId: null });
}
