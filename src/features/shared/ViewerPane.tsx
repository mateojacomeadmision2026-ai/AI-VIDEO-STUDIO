import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import type { ReactNode } from "react";
import { SYSTEM_BY_ID } from "@/core/labels";
import { useModelStatus } from "@/engine/sceneManager";
import { Viewer } from "@/engine/Viewer";
import { viewerApi } from "@/engine/viewerApi";
import { useAtlas, type ViewPreset } from "@/state/atlasStore";

const VIEWS: { id: ViewPreset; short: string; label: string }[] = [
  { id: "anterior", short: "Ant", label: "Vista anterior" },
  { id: "posterior", short: "Post", label: "Vista posterior" },
  { id: "right", short: "Lat D", label: "Vista lateral derecha" },
  { id: "left", short: "Lat I", label: "Vista lateral izquierda" },
  { id: "superior", short: "Sup", label: "Vista superior" },
  { id: "inferior", short: "Inf", label: "Vista inferior" },
];

/**
 * Visor 3D compacto para Modo estudio y Evaluaciones. Comparte la escena con el atlas
 * (las mallas ya cargadas no se vuelven a descargar ni a procesar).
 */
export function ViewerPane({ children, hint }: { children?: ReactNode; hint?: ReactNode }) {
  const loading = useModelStatus((s) => s.loading);
  const a = useAtlas.getState();
  return (
    <section className="viewer" aria-label="Visor anatómico">
      <Viewer />
      <div className="viewer-overlay">
        {hint && <div className="viewer-title">{hint}</div>}
        {loading.size > 0 && (
          <div className="loading-pill" role="status">
            <span className="spinner" /> Cargando {[...loading].map((x) => SYSTEM_BY_ID[x].label.toLowerCase()).join(", ")}…
          </div>
        )}
        <div className="toolbar right-v" role="toolbar" aria-label="Vistas de cámara">
          {VIEWS.map((v) => (
            <button key={v.id} className="icon-btn" title={v.label} aria-label={v.label} onClick={() => a.view(v.id)}>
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
          <button className="icon-btn" title="Restablecer vista" aria-label="Restablecer vista" onClick={() => a.resetView()}>
            <RotateCcw size={17} />
          </button>
        </div>
        {children}
        <div className="status-bar">BodyParts3D © DBCLS · CC BY-SA 2.1 JP</div>
      </div>
    </section>
  );
}
