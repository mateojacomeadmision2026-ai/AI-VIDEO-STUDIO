import { Cpu, Database, Keyboard, Monitor, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { catalog } from "@/core/catalog";
import { BP3D_CREDIT, BP3D_LICENSE_URL } from "@/core/credits";
import { ALL_CARDS, coveredStructureCount } from "@/content";
import { repo, runningInDesktop } from "@/persistence";
import { nativeDbInfo, type DbInfo } from "@/persistence/sqliteRepository";
import { isLocalUrl, ollamaAvailable } from "@/tutor/ollama";
import { DEFAULT_SETTINGS, useApp, type Quality, type Theme } from "@/state/appStore";
import { useAtlas } from "@/state/atlasStore";
import { Modal, Segmented, Switch } from "@/ui/controls";

const SHORTCUTS: [string, string][] = [
  ["Alt + 1 … 7", "Ir a Inicio, Atlas, Biblioteca, Modo estudio, Evaluaciones, Mi progreso, Configuración"],
  ["Ctrl + K", "Buscar una estructura en el atlas"],
  ["1 – 6", "Atlas: vistas anterior, posterior, lateral derecha, lateral izquierda, superior e inferior"],
  ["R", "Atlas: restablecer la cámara"],
  ["H", "Atlas: ocultar / mostrar la selección"],
  ["I", "Atlas: aislar la selección"],
  ["F", "Atlas: encuadrar la selección"],
  ["G", "Atlas: atenuar todo lo no seleccionado"],
  ["L", "Atlas: mostrar u ocultar etiquetas"],
  ["Esc", "Atlas: quitar aislamiento o selección"],
  ["1 – 4 / V / F", "Evaluaciones: elegir opción"],
  ["Intro", "Evaluaciones: siguiente pregunta"],
];

function Row({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="row between wrap" style={{ padding: "12px 0", borderBottom: "1px solid var(--border)", gap: 16 }}>
      <div style={{ flex: 1, minWidth: 240 }}>
        <div style={{ fontWeight: 600 }}>{title}</div>
        {desc && <div className="faint small" style={{ marginTop: 2 }}>{desc}</div>}
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const s = useApp((x) => x.settings);
  const update = useApp((x) => x.updateSettings);
  const notify = useApp((x) => x.notify);
  const [db, setDb] = useState<DbInfo | null>(null);
  const [ollama, setOllama] = useState<{ ok: boolean; models: string[] } | "checking" | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (runningInDesktop) void nativeDbInfo().then(setDb).catch(() => setDb(null));
  }, []);

  const set = (p: Partial<typeof s>) => void update(p);

  const testOllama = async () => {
    setOllama("checking");
    setOllama(await ollamaAvailable({ url: s.ollamaUrl, model: s.ollamaModel }));
  };

  return (
    <div className="page-scroll">
      <div className="container" style={{ maxWidth: 860 }}>
        <h1 className="page-title">Configuración</h1>
        <p className="page-sub">Los cambios se guardan automáticamente en tu equipo.</p>

        <div className="card" style={{ marginBottom: 14 }}>
          <strong className="row" style={{ gap: 8 }}><Monitor size={16} /> Apariencia y rendimiento</strong>
          <Row title="Tema">
            <Segmented<Theme> label="Tema" value={s.theme} onChange={(v) => set({ theme: v })} options={[
              { value: "dark", label: "Oscuro" },
              { value: "light", label: "Claro" },
              { value: "system", label: "Sistema" },
            ]} />
          </Row>
          <Row title="Calidad gráfica" desc="Baja: sin antialiasing y menor resolución interna (recomendada para gráficos integrados con batería). Alta: iluminación ambiental y resolución completa.">
            <Segmented<Quality> label="Calidad gráfica" value={s.quality} onChange={(v) => set({ quality: v })} options={[
              { value: "low", label: "Baja" },
              { value: "medium", label: "Media" },
              { value: "high", label: "Alta" },
            ]} />
          </Row>
          <Row title="Limitar a 30 FPS" desc="Reduce el consumo de la GPU al rotar el modelo.">
            <Switch checked={s.fpsCap} onChange={(v) => set({ fpsCap: v })} label="Limitar a 30 FPS" />
          </Row>
          <Row title="Reducir animaciones" desc="Transiciones de cámara e interfaz más cortas.">
            <Switch checked={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} label="Reducir animaciones" />
          </Row>
          <Row title="Objetivo diario" desc="Número de preguntas que quieres responder cada día.">
            <Segmented<string> label="Objetivo diario" value={String(s.dailyGoal)} onChange={(v) => set({ dailyGoal: Number(v) })}
              options={[10, 20, 40, 60].map((n) => ({ value: String(n), label: String(n) }))} />
          </Row>
          <Row title="Vista del atlas" desc="Vuelve a mostrar sólo el esqueleto, sin filtros ni ocultaciones.">
            <button className="btn sm" onClick={() => { useAtlas.getState().resetAll(); notify("Atlas restablecido", "ok"); }}>
              <RotateCcw size={14} /> Restablecer atlas
            </button>
          </Row>
        </div>

        <div className="card" style={{ marginBottom: 14 }}>
          <strong className="row" style={{ gap: 8 }}><Cpu size={16} /> Modelo de lenguaje local (opcional)</strong>
          <p className="faint small" style={{ marginTop: 6 }}>
            CORPUS 3D funciona completo sin esto. Si tienes <strong>Ollama</strong> instalado en este equipo, el tutor puede pedirle una
            explicación adicional basada en las fichas. Sólo se admiten direcciones locales; nada sale de tu equipo.
          </p>
          <Row title="Activar Ollama">
            <Switch checked={s.ollamaEnabled} onChange={(v) => set({ ollamaEnabled: v })} label="Activar Ollama" />
          </Row>
          {s.ollamaEnabled && (
            <>
              <Row title="Dirección" desc={isLocalUrl(s.ollamaUrl) ? undefined : "Debe ser http://127.0.0.1:… o http://localhost:…"}>
                <input className="input" style={{ width: 260 }} value={s.ollamaUrl} onChange={(e) => set({ ollamaUrl: e.target.value })} aria-label="Dirección de Ollama" />
              </Row>
              <Row title="Modelo">
                <input className="input" style={{ width: 260 }} value={s.ollamaModel} onChange={(e) => set({ ollamaModel: e.target.value })} aria-label="Modelo de Ollama" list="ollama-models" />
                {ollama && ollama !== "checking" && (
                  <datalist id="ollama-models">{ollama.models.map((m) => <option key={m} value={m} />)}</datalist>
                )}
              </Row>
              <Row title="Probar conexión" desc={
                ollama === "checking" ? "Comprobando…" :
                ollama ? (ollama.ok ? `Conectado. Modelos disponibles: ${ollama.models.join(", ") || "ninguno"}` : "No se encontró Ollama en esa dirección.") : undefined
              }>
                <button className="btn sm" onClick={() => void testOllama()}>Probar</button>
              </Row>
            </>
          )}
        </div>

        <div className="card" style={{ marginBottom: 14 }}>
          <strong className="row" style={{ gap: 8 }}><Keyboard size={16} /> Atajos de teclado</strong>
          <table className="table" style={{ marginTop: 8 }}>
            <tbody>
              {SHORTCUTS.map(([k, d]) => (
                <tr key={k}><td style={{ width: 150 }}><span className="kbd">{k}</span></td><td>{d}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card" style={{ marginBottom: 14 }}>
          <strong className="row" style={{ gap: 8 }}><Database size={16} /> Datos y contenido</strong>
          <dl className="kv" style={{ marginTop: 10 }}>
            <dt>Almacenamiento</dt><dd>{runningInDesktop ? "SQLite local" : "Navegador (localStorage) — modo de desarrollo"}</dd>
            {db && (<>
              <dt>Base de datos</dt><dd style={{ wordBreak: "break-all" }}>{db.path}</dd>
              <dt>Tamaño</dt><dd>{(db.sizeBytes / 1024).toFixed(0)} KB · esquema v{db.schemaVersion}</dd>
              <dt>Versión</dt><dd>CORPUS 3D {db.appVersion}</dd>
            </>)}
            <dt>Modelos 3D</dt><dd>{catalog.structures.length} estructuras de BodyParts3D 3.0, simplificadas y convertidas a GLB (obra derivada bajo CC BY-SA 2.1 JP)</dd>
            <dt>Crédito</dt><dd>{BP3D_CREDIT} · {BP3D_LICENSE_URL}</dd>
            <dt>Código</dt><dd>Licencia MIT. Tipografía Inter (OFL 1.1), iconos Lucide (ISC). Registro completo en ASSET_LICENSES.md y docs/DEPENDENCIES.md.</dd>
            <dt>Fichas</dt><dd>{ALL_CARDS.length} fichas que cubren {coveredStructureCount()} estructuras · {ALL_CARDS.filter((c) => c.review === "reviewed").length} revisadas</dd>
            <dt>Conexión</dt><dd>No se requiere internet, cuenta ni licencia.</dd>
          </dl>
          <Row title="Borrar todo el progreso" desc="Elimina favoritos, notas, historial, evaluaciones y repetición espaciada de este equipo.">
            <button className="btn sm danger" onClick={() => setConfirmReset(true)}><Trash2 size={14} /> Borrar progreso</button>
          </Row>
        </div>
      </div>

      {confirmReset && (
        <Modal label="Confirmar borrado" onClose={() => setConfirmReset(false)}>
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>¿Borrar todo el progreso?</h2>
          <p className="muted small" style={{ marginBottom: 16 }}>
            Esta acción no se puede deshacer. Si quieres conservar una copia, exporta antes tu progreso desde «Mi progreso».
          </p>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn" onClick={() => setConfirmReset(false)}>Cancelar</button>
            <button
              className="btn primary"
              style={{ background: "var(--danger)" }}
              onClick={async () => {
                await repo.resetAll();
                await update(DEFAULT_SETTINGS);
                await useApp.getState().load();
                useApp.getState().bumpProgress();
                setConfirmReset(false);
                notify("Progreso borrado.", "ok");
              }}
            >
              Borrar
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
