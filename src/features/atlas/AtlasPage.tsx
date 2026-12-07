import {
  Camera,
  Eye,
  EyeOff,
  Focus,
  Ghost,
  RotateCcw,
  Tag,
  TestTube2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useState } from "react";
import { catalog } from "@/core/catalog";
import { SYSTEM_BY_ID } from "@/core/labels";
import { useModelStatus } from "@/engine/sceneManager";
import { Viewer } from "@/engine/Viewer";
import { viewerApi } from "@/engine/viewerApi";
import { nativeSaveScreenshot } from "@/persistence/sqliteRepository";
import { runningInDesktop } from "@/persistence";
import { useApp } from "@/state/appStore";
import { useAtlas, type ViewPreset } from "@/state/atlasStore";
import { ExplorerPanel } from "./ExplorerPanel";
import { InfoPanel } from "./InfoPanel";

const VIEWS: { id: ViewPreset; label: string; short: string; key: string }[] = [
  { id: "anterior", label: "Vista anterior", short: "Ant", key: "1" },
  { id: "posterior", label: "Vista posterior", short: "Post", key: "2" },
  { id: "right", label: "Vista lateral derecha", short: "Lat D", key: "3" },
  { id: "left", label: "Vista lateral izquierda", short: "Lat I", key: "4" },
  { id: "superior", label: "Vista superior", short: "Sup", key: "5" },
  { id: "inferior", label: "Vista inferior", short: "Inf", key: "6" },
];

export function AtlasPage({ active }: { active: boolean }) {
  return (
    <div className="atlas">
      <ExplorerPanel />
      <section className="viewer" aria-label="Visor anatómico">
        {active && <Viewer />}
        <ViewerOverlay />
      </section>
      <InfoPanel />
    </div>
  );
}

export async function captureViewer(): Promise<string | null> {
  const data = viewerApi.capture?.();
  if (!data) return null;
  const name = `corpus3d-${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}.png`;
  if (runningInDesktop) return nativeSaveScreenshot(name, data);
  const a = document.createElement("a");
  a.href = data;
  a.download = name;
  a.click();
  return name;
}

function ViewerOverlay() {
  const sel = useAtlas((s) => s.selectedId);
  const hovered = useAtlas((s) => s.hoveredId);
  const practice = useAtlas((s) => s.practice);
  const labels = useAtlas((s) => s.labels);
  const ghost = useAtlas((s) => s.ghostOthers);
  const isolated = useAtlas((s) => s.isolated);
  const hiddenCount = useAtlas((s) => s.hidden.size);
  const region = useAtlas((s) => s.regionFilter);
  const loading = useModelStatus((s) => s.loading);
  const errors = useModelStatus((s) => s.errors);
  const notify = useApp((s) => s.notify);
  const a = useAtlas.getState();
  const s = catalog.get(sel);
  const [mouse, setMouse] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = document.querySelector(".viewer");
    if (!el) return;
    const onMove = (e: Event) => {
      const me = e as PointerEvent;
      const r = (el as HTMLElement).getBoundingClientRect();
      setMouse({ x: me.clientX - r.left, y: me.clientY - r.top });
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, []);

  const hov = catalog.get(hovered);
  const errorList = Object.entries(errors);

  return (
    <div className="viewer-overlay">
      {labels && s && (
        <div className="viewer-title">
          <span className="big">{practice ? "Estructura seleccionada" : s.nameEs}</span>
          {!practice && (
            <span className="faint small">
              {SYSTEM_BY_ID[s.system].label} · {s.nameEn}
            </span>
          )}
        </div>
      )}
      {labels && hov && hov.id !== sel && mouse && (
        <div className="hover-tip" style={{ left: mouse.x, top: mouse.y }}>
          {practice ? "?" : hov.nameEs}
        </div>
      )}
      {loading.size > 0 && (
        <div className="loading-pill" role="status">
          <span className="spinner" /> Cargando {[...loading].map((x) => SYSTEM_BY_ID[x].label.toLowerCase()).join(", ")}…
        </div>
      )}
      {errorList.length > 0 && (
        <div className="loading-pill" role="alert" style={{ top: 54, color: "var(--danger)" }}>
          No se pudo cargar: {errorList.map(([k]) => SYSTEM_BY_ID[k as keyof typeof SYSTEM_BY_ID].label).join(", ")}
        </div>
      )}

      <div className="toolbar right-v" role="toolbar" aria-label="Vistas de cámara">
        {VIEWS.map((v) => (
          <button key={v.id} className="icon-btn" title={`${v.label} (${v.key})`} aria-label={v.label} onClick={() => a.view(v.id)}>
            <span style={{ fontSize: 10.5, fontWeight: 700 }}>{v.short}</span>
          </button>
        ))}
        <div className="sep" />
        <button className="icon-btn" title="Acercar" aria-label="Acercar" onClick={() => viewerApi.zoom?.(1.25)}>
          <ZoomIn size={17} />
        </button>
        <button className="icon-btn" title="Alejar" aria-label="Alejar" onClick={() => viewerApi.zoom?.(0.8)}>
          <ZoomOut size={17} />
        </button>
        <button className="icon-btn" title="Restablecer vista (R)" aria-label="Restablecer vista" onClick={() => a.resetView()}>
          <RotateCcw size={17} />
        </button>
      </div>

      <div className="toolbar bottom" role="toolbar" aria-label="Herramientas del visor">
        <button className="icon-btn" disabled={!sel} title="Ocultar selección (H)" aria-label="Ocultar selección" onClick={() => sel && a.toggleHidden(sel)}>
          <EyeOff size={17} />
        </button>
        <button
          className="icon-btn"
          aria-pressed={!!isolated}
          disabled={!sel && !isolated}
          title="Aislar selección (I)"
          aria-label="Aislar selección"
          onClick={() => {
            if (isolated) a.isolate(null);
            else if (sel) {
              a.isolate([sel]);
              a.focus([sel]);
            }
          }}
        >
          <Focus size={17} />
        </button>
        <button className="icon-btn" aria-pressed={ghost} title="Atenuar lo no seleccionado (G)" aria-label="Atenuar el resto" onClick={() => a.setGhost(!ghost)}>
          <Ghost size={17} />
        </button>
        <button
          className="icon-btn"
          title="Mostrar todo"
          aria-label="Mostrar todo"
          disabled={!hiddenCount && !isolated && !region}
          onClick={() => a.showAll()}
        >
          <Eye size={17} />
        </button>
        <div className="sep" />
        <button className="icon-btn" aria-pressed={labels} title="Etiquetas (L)" aria-label="Etiquetas" onClick={() => a.setLabels(!labels)}>
          <Tag size={17} />
        </button>
        <button
          className="icon-btn"
          aria-pressed={practice}
          title="Modo práctica sin nombres"
          aria-label="Modo práctica sin nombres"
          onClick={() => a.setPractice(!practice)}
        >
          <TestTube2 size={17} />
        </button>
        <div className="sep" />
        <button
          className="icon-btn"
          title="Capturar imagen del visor"
          aria-label="Capturar imagen"
          onClick={async () => {
            try {
              const r = await captureViewer();
              if (r) notify(runningInDesktop ? `Captura guardada en ${r}` : "Captura descargada", "ok");
            } catch (e) {
              notify(`No se pudo guardar la captura: ${String(e)}`, "error");
            }
          }}
        >
          <Camera size={17} />
        </button>
      </div>

      <div className="status-bar">
        {region && "Región filtrada · "}
        {isolated && `${isolated.size} aislada(s) · `}
        {hiddenCount > 0 && `${hiddenCount} oculta(s) · `}
        BodyParts3D © DBCLS · CC BY-SA 2.1 JP
      </div>
    </div>
  );
}
