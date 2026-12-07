import { BarChart3, BookOpen, Box, GraduationCap, Home, ListChecks, Moon, Settings as SettingsIcon, Sun } from "lucide-react";
import { lazy, Suspense, useEffect } from "react";
import { useApp, type Page } from "@/state/appStore";
import { useAtlas } from "@/state/atlasStore";
import { AtlasPage } from "@/features/atlas/AtlasPage";
import { HomePage } from "@/features/home/HomePage";
import { Toast } from "@/ui/Toast";
import { ErrorBoundary } from "@/ui/ErrorBoundary";

const LibraryPage = lazy(() => import("@/features/library/LibraryPage"));
const StudyPage = lazy(() => import("@/features/study/StudyPage"));
const QuizPage = lazy(() => import("@/features/quiz/QuizPage"));
const ProgressPage = lazy(() => import("@/features/progress/ProgressPage"));
const SettingsPage = lazy(() => import("@/features/settings/SettingsPage"));

const NAV: { id: Page; label: string; icon: typeof Home; key: string }[] = [
  { id: "home", label: "Inicio", icon: Home, key: "1" },
  { id: "atlas", label: "Atlas 3D", icon: Box, key: "2" },
  { id: "library", label: "Biblioteca", icon: BookOpen, key: "3" },
  { id: "study", label: "Modo estudio", icon: GraduationCap, key: "4" },
  { id: "quiz", label: "Evaluaciones", icon: ListChecks, key: "5" },
  { id: "progress", label: "Mi progreso", icon: BarChart3, key: "6" },
  { id: "settings", label: "Configuración", icon: SettingsIcon, key: "7" },
];

function useTheme() {
  const theme = useApp((s) => s.settings.theme);
  const reduce = useApp((s) => s.settings.reduceMotion);
  useEffect(() => {
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.dataset.theme = dark ? "dark" : "light";
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
  useEffect(() => {
    document.documentElement.dataset.motion = reduce ? "reduce" : "normal";
  }, [reduce]);
}

/** Atajos globales de teclado (ver Configuración → Atajos). */
function useShortcuts() {
  const go = useApp((s) => s.go);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable;
      if (e.altKey && !e.ctrlKey) {
        const n = NAV.find((x) => x.key === e.key);
        if (n) {
          e.preventDefault();
          go(n.id);
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        go("atlas");
        setTimeout(() => document.getElementById("atlas-search")?.focus(), 30);
        return;
      }
      if (typing || useApp.getState().page !== "atlas") return;
      const a = useAtlas.getState();
      const sel = a.selectedId;
      switch (e.key) {
        case "Escape":
          if (a.isolated) a.isolate(null);
          else a.select(null);
          break;
        case "h":
        case "H":
          if (sel) a.toggleHidden(sel);
          break;
        case "i":
        case "I":
          if (sel) a.isolate(a.isolated ? null : [sel]);
          break;
        case "f":
        case "F":
          if (sel) a.focus([sel]);
          break;
        case "r":
        case "R":
          a.resetView();
          break;
        case "1":
          a.view("anterior");
          break;
        case "2":
          a.view("posterior");
          break;
        case "3":
          a.view("right");
          break;
        case "4":
          a.view("left");
          break;
        case "5":
          a.view("superior");
          break;
        case "6":
          a.view("inferior");
          break;
        case "l":
        case "L":
          a.setLabels(!a.labels);
          break;
        case "g":
        case "G":
          a.setGhost(!a.ghostOthers);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);
}

export function App() {
  const page = useApp((s) => s.page);
  const go = useApp((s) => s.go);
  const loaded = useApp((s) => s.loaded);
  const load = useApp((s) => s.load);
  const theme = useApp((s) => s.settings.theme);
  const update = useApp((s) => s.updateSettings);
  useTheme();
  useShortcuts();
  useEffect(() => {
    void load();
  }, [load]);

  if (!loaded) return <div className="app" />;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src="/icon.svg" alt="" />
          CORPUS 3D
        </div>
        <nav className="nav" aria-label="Navegación principal">
          {NAV.map((n) => (
            <button
              key={n.id}
              aria-current={page === n.id ? "page" : undefined}
              onClick={() => go(n.id)}
              title={`${n.label} (Alt+${n.key})`}
            >
              <n.icon size={16} />
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="topbar-right">
          <span className="offline-pill" title="Todos los datos y modelos están en tu equipo">
            Sin conexión · local
          </span>
          <button
            className="icon-btn"
            aria-label="Cambiar tema claro/oscuro"
            title="Cambiar tema"
            onClick={() => void update({ theme: document.documentElement.dataset.theme === "dark" ? "light" : "dark" })}
          >
            {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>
      <main className="page">
        {/* El atlas se mantiene montado para no recargar la escena al cambiar de página */}
        <div style={{ display: page === "atlas" ? "block" : "none", height: "100%" }}>
          <AtlasPage active={page === "atlas"} />
        </div>
        {page !== "atlas" && (
          <ErrorBoundary resetKey={page}>
          <Suspense fallback={null}>
            {page === "home" && <HomePage />}
            {page === "library" && <LibraryPage />}
            {page === "study" && <StudyPage />}
            {page === "quiz" && <QuizPage />}
            {page === "progress" && <ProgressPage />}
            {page === "settings" && <SettingsPage />}
          </Suspense>
          </ErrorBoundary>
        )}
      </main>
      <Toast />
    </div>
  );
}
