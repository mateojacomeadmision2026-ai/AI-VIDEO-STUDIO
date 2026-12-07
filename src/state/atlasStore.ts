import { create } from "zustand";
import { SYSTEMS } from "@/core/labels";
import type { RegionId, SystemId } from "@/core/types";

export type ViewPreset = "anterior" | "posterior" | "right" | "left" | "superior" | "inferior";

/** Órdenes de cámara: el visor las consume y aplica una transición suave. */
export type CameraCommand =
  | { kind: "view"; view: ViewPreset; nonce: number }
  | { kind: "focus"; ids: string[]; nonce: number }
  | { kind: "reset"; nonce: number };

interface AtlasState {
  selectedId: string | null;
  hoveredId: string | null;
  hidden: Set<string>;
  /** Si no es null, sólo estas estructuras son visibles. */
  isolated: Set<string> | null;
  visibleSystems: Set<SystemId>;
  systemOpacity: Record<SystemId, number>;
  /** Atenúa todo lo que no está seleccionado. */
  ghostOthers: boolean;
  regionFilter: RegionId | null;
  labels: boolean;
  /** Modo práctica: oculta nombres en el visor y en el panel derecho. */
  practice: boolean;
  camera: CameraCommand | null;
  history: string[];
  /** Modo identificación (cuestionario 3D): el clic responde en lugar de seleccionar. */
  pickHandler: ((id: string) => void) | null;
  /** Resaltado adicional (recorridos, respuestas del cuestionario). */
  highlighted: Set<string>;
  /** Estructura marcada como respuesta incorrecta (rojo). */
  wrongId: string | null;

  select(id: string | null, opts?: { focus?: boolean }): void;
  hover(id: string | null): void;
  toggleHidden(id: string): void;
  hide(ids: string[]): void;
  showAll(): void;
  isolate(ids: string[] | null): void;
  setSystemVisible(s: SystemId, on: boolean): void;
  setOnlySystems(s: SystemId[]): void;
  setSystemOpacity(s: SystemId, v: number): void;
  setGhost(on: boolean): void;
  setRegion(r: RegionId | null): void;
  setLabels(on: boolean): void;
  setPractice(on: boolean): void;
  view(v: ViewPreset): void;
  focus(ids: string[]): void;
  resetView(): void;
  resetAll(): void;
  setPickHandler(h: ((id: string) => void) | null): void;
  setHighlight(ids: string[], wrongId?: string | null): void;
}

let nonce = 0;
const defaultVisible = () => new Set(SYSTEMS.filter((s) => s.defaultVisible).map((s) => s.id));
const defaultOpacity = () =>
  Object.fromEntries(SYSTEMS.map((s) => [s.id, s.id === "integumentary" ? 0.35 : 1])) as Record<SystemId, number>;

export const useAtlas = create<AtlasState>((set, get) => ({
  selectedId: null,
  hoveredId: null,
  hidden: new Set(),
  isolated: null,
  visibleSystems: defaultVisible(),
  systemOpacity: defaultOpacity(),
  ghostOthers: false,
  regionFilter: null,
  labels: true,
  practice: false,
  camera: null,
  history: [],
  pickHandler: null,
  highlighted: new Set(),
  wrongId: null,

  select(id, opts) {
    const history = id ? [id, ...get().history.filter((h) => h !== id)].slice(0, 30) : get().history;
    set({ selectedId: id, history });
    if (id && opts?.focus) get().focus([id]);
  },
  hover: (id) => {
    if (get().hoveredId !== id) set({ hoveredId: id });
  },
  toggleHidden(id) {
    const hidden = new Set(get().hidden);
    if (hidden.has(id)) hidden.delete(id);
    else hidden.add(id);
    set({ hidden, selectedId: get().selectedId === id && hidden.has(id) ? null : get().selectedId });
  },
  hide(ids) {
    const hidden = new Set(get().hidden);
    ids.forEach((i) => hidden.add(i));
    set({ hidden });
  },
  showAll: () => set({ hidden: new Set(), isolated: null, regionFilter: null }),
  isolate: (ids) => set({ isolated: ids && ids.length ? new Set(ids) : null }),
  setSystemVisible(s, on) {
    const v = new Set(get().visibleSystems);
    if (on) v.add(s);
    else v.delete(s);
    set({ visibleSystems: v });
  },
  setOnlySystems: (s) => set({ visibleSystems: new Set(s) }),
  setSystemOpacity: (s, v) => set({ systemOpacity: { ...get().systemOpacity, [s]: v } }),
  setGhost: (on) => set({ ghostOthers: on }),
  setRegion: (r) => set({ regionFilter: r }),
  setLabels: (on) => set({ labels: on }),
  setPractice: (on) => set({ practice: on }),
  view: (view) => set({ camera: { kind: "view", view, nonce: ++nonce } }),
  focus: (ids) => set({ camera: { kind: "focus", ids, nonce: ++nonce } }),
  resetView: () => set({ camera: { kind: "reset", nonce: ++nonce } }),
  resetAll: () =>
    set({
      selectedId: null,
      hidden: new Set(),
      isolated: null,
      regionFilter: null,
      ghostOthers: false,
      highlighted: new Set(),
      wrongId: null,
      visibleSystems: defaultVisible(),
      systemOpacity: defaultOpacity(),
      camera: { kind: "reset", nonce: ++nonce },
    }),
  setPickHandler: (h) => set({ pickHandler: h }),
  setHighlight: (ids, wrongId = null) => set({ highlighted: new Set(ids), wrongId }),
}));
