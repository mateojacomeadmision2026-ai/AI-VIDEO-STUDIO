import { create } from "zustand";
import { repo } from "@/persistence";

export type Page = "home" | "atlas" | "library" | "study" | "quiz" | "progress" | "settings";
export type Theme = "dark" | "light" | "system";
export type Quality = "low" | "medium" | "high";

export interface Settings {
  theme: Theme;
  quality: Quality;
  /** Limitar a 30 FPS para ahorrar batería en portátiles. */
  fpsCap: boolean;
  /** Velocidad de animaciones de interfaz y de cámara. */
  reduceMotion: boolean;
  /** Integración opcional con un modelo de lenguaje local (Ollama). */
  ollamaEnabled: boolean;
  ollamaUrl: string;
  ollamaModel: string;
  dailyGoal: number;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  quality: "medium",
  fpsCap: false,
  reduceMotion: false,
  ollamaEnabled: false,
  ollamaUrl: "http://127.0.0.1:11434",
  ollamaModel: "llama3.2",
  dailyGoal: 20,
};

interface AppState {
  page: Page;
  settings: Settings;
  loaded: boolean;
  /** Versión del progreso: se incrementa al guardar algo para refrescar vistas. */
  progressRev: number;
  favorites: Set<string>;
  reviewFlags: Set<string>;
  toast: { text: string; tone: "info" | "ok" | "error"; id: number } | null;

  go(p: Page): void;
  load(): Promise<void>;
  updateSettings(p: Partial<Settings>): Promise<void>;
  bumpProgress(): void;
  toggleFavorite(id: string): Promise<void>;
  toggleReviewFlag(id: string): Promise<void>;
  notify(text: string, tone?: "info" | "ok" | "error"): void;
}

let toastId = 0;

export const useApp = create<AppState>((set, get) => ({
  page: "home",
  settings: DEFAULT_SETTINGS,
  loaded: false,
  progressRev: 0,
  favorites: new Set(),
  reviewFlags: new Set(),
  toast: null,

  go: (page) => set({ page }),
  async load() {
    try {
      const saved = (await repo.getSetting<Partial<Settings>>("settings")) ?? {};
      const [fav, flags] = await Promise.all([repo.favorites(), repo.reviewFlags()]);
      set({ settings: { ...DEFAULT_SETTINGS, ...saved }, favorites: new Set(fav), reviewFlags: new Set(flags), loaded: true });
    } catch (e) {
      console.error(e);
      set({ loaded: true });
      get().notify("No se pudo leer la base de datos local; se usan valores por defecto.", "error");
    }
  },
  async updateSettings(p) {
    const settings = { ...get().settings, ...p };
    set({ settings });
    await repo.setSetting("settings", settings);
  },
  bumpProgress: () => set({ progressRev: get().progressRev + 1 }),
  async toggleFavorite(id) {
    const f = new Set(get().favorites);
    const on = !f.has(id);
    if (on) f.add(id);
    else f.delete(id);
    set({ favorites: f });
    await repo.setFavorite(id, on);
    get().bumpProgress();
  },
  async toggleReviewFlag(id) {
    const f = new Set(get().reviewFlags);
    const on = !f.has(id);
    if (on) f.add(id);
    else f.delete(id);
    set({ reviewFlags: f });
    await repo.setReviewFlag(id, on);
    get().bumpProgress();
  },
  notify(text, tone = "info") {
    const id = ++toastId;
    set({ toast: { text, tone, id } });
    setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null });
    }, 4200);
  },
}));
