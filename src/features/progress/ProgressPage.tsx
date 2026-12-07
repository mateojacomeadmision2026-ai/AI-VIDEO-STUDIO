import { Box, Download, HardDriveDownload, Star, Upload, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { catalog } from "@/core/catalog";
import { SYSTEMS } from "@/core/labels";
import { repo, runningInDesktop, validateSnapshot, type QuizAnswerRecord, type QuizAttempt, type SrsCard, type StructureStats, type Visit } from "@/persistence";
import { nativeBackup, nativeBackupList, nativeExportText } from "@/persistence/sqliteRepository";
import { masteryLabel } from "@/quiz/srs";
import { MODE_LABEL } from "@/quiz/engine";
import { useApp } from "@/state/appStore";
import { openInAtlas } from "@/state/navigation";
import { Stat } from "@/ui/controls";
import { quizLaunch } from "@/state/launch";

interface Data {
  attempts: QuizAttempt[];
  wrong: QuizAnswerRecord[];
  stats: StructureStats[];
  srs: SrsCard[];
  visits: Visit[];
  visitCount: number;
  notes: { structureId: string; body: string; updatedAt: number }[];
}

const fmtDate = (t: number) => new Date(t).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" });

export async function downloadText(name: string, text: string): Promise<string> {
  if (runningInDesktop) return nativeExportText(name, text);
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return name;
}

export default function ProgressPage() {
  const rev = useApp((s) => s.progressRev);
  const favorites = useApp((s) => s.favorites);
  const flags = useApp((s) => s.reviewFlags);
  const notify = useApp((s) => s.notify);
  const go = useApp((s) => s.go);
  const [d, setD] = useState<Data | null>(null);
  const [backups, setBackups] = useState<{ name: string; path: string; sizeBytes: number }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void (async () => {
      const [attempts, wrong, stats, srs, visits, visitCount, notes] = await Promise.all([
        repo.attempts(50),
        repo.wrongAnswers(30),
        repo.structureStats(),
        repo.allSrs(),
        repo.recentVisits(40),
        repo.visitCount(),
        repo.allNotes(),
      ]);
      setD({ attempts, wrong, stats, srs, visits, visitCount, notes });
      if (runningInDesktop) setBackups(await nativeBackupList().catch(() => []));
    })();
  }, [rev]);

  const summary = useMemo(() => {
    if (!d) return null;
    const finished = d.attempts.filter((a) => a.total > 0);
    const totalQ = finished.reduce((s, a) => s + a.total, 0);
    const totalOk = finished.reduce((s, a) => s + a.correct, 0);
    const now = Date.now();
    const mastery = { nuevo: 0, aprendiendo: 0, consolidando: 0, dominado: 0 };
    for (const c of d.srs) mastery[masteryLabel(c)]++;
    const due = d.srs.filter((c) => c.dueAt <= now).length;
    const statById = new Map(d.stats.map((s) => [s.structureId, s]));
    const bySystem = SYSTEMS.filter((s) => s.id !== "integumentary").map((s) => {
      let ok = 0;
      let bad = 0;
      for (const st of catalog.bySystem.get(s.id) ?? []) {
        const x = statById.get(st.id);
        if (x) {
          ok += x.correct;
          bad += x.wrong;
        }
      }
      return { s, ok, bad };
    });
    const today = new Date().setHours(0, 0, 0, 0);
    const answeredToday = d.attempts.filter((a) => a.startedAt >= today).reduce((s, a) => s + a.total, 0);
    return { totalQ, pct: totalQ ? Math.round((totalOk / totalQ) * 100) : 0, mastery, due, bySystem, answeredToday };
  }, [d]);

  const goal = useApp((s) => s.settings.dailyGoal);

  if (!d || !summary) return <div className="page-scroll"><div className="container"><span className="spinner" /></div></div>;

  const exportJson = async () => {
    try {
      const snap = await repo.exportSnapshot();
      const name = `corpus3d-progreso-${new Date().toISOString().slice(0, 10)}.json`;
      const where = await downloadText(name, JSON.stringify(snap, null, 2));
      notify(runningInDesktop ? `Progreso exportado a ${where}` : "Progreso descargado", "ok");
    } catch (e) {
      notify(`No se pudo exportar: ${String(e)}`, "error");
    }
  };

  const importJson = async (file: File) => {
    try {
      const snap = validateSnapshot(JSON.parse(await file.text()));
      if (!confirm(`¿Reemplazar tu progreso actual por el del archivo (${snap.exportedAt.slice(0, 10)})? Esta acción no se puede deshacer; exporta antes una copia si la necesitas.`)) return;
      await repo.importSnapshot(snap);
      await useApp.getState().load();
      useApp.getState().bumpProgress();
      notify("Progreso importado correctamente.", "ok");
    } catch (e) {
      notify(`No se pudo importar: ${e instanceof Error ? e.message : String(e)}`, "error");
    }
  };

  const backup = async () => {
    try {
      const p = await nativeBackup();
      setBackups(await nativeBackupList());
      notify(`Copia de seguridad creada: ${p}`, "ok");
    } catch (e) {
      notify(`No se pudo crear la copia: ${String(e)}`, "error");
    }
  };

  const reviewIds = [...new Set(d.wrong.map((w) => w.structureId).filter((x): x is string => !!x))];
  const startReview = (ids: string[]) => {
    quizLaunch.cfg = { mode: "review", count: Math.min(Math.max(ids.length, 5), 30) };
    quizLaunch.reviewIds = ids;
    go("quiz");
  };

  return (
    <div className="page-scroll">
      <div className="container">
        <div className="row between wrap" style={{ marginBottom: 20 }}>
          <div>
            <h1 className="page-title">Mi progreso</h1>
            <p className="page-sub" style={{ marginBottom: 0 }}>Guardado sólo en este equipo{runningInDesktop ? " (SQLite)" : " (almacenamiento del navegador)"}.</p>
          </div>
          <div className="row wrap">
            <button className="btn" onClick={() => void exportJson()}><Download size={15} /> Exportar</button>
            <button className="btn" onClick={() => fileRef.current?.click()}><Upload size={15} /> Importar</button>
            {runningInDesktop && <button className="btn" onClick={() => void backup()}><HardDriveDownload size={15} /> Copia de seguridad</button>}
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void importJson(f);
                e.target.value = "";
              }}
            />
          </div>
        </div>

        <div className="grid c4" style={{ marginBottom: 14 }}>
          <div className="card"><Stat value={summary.totalQ} label="preguntas respondidas" /></div>
          <div className="card"><Stat value={`${summary.pct} %`} label="aciertos globales" /></div>
          <div className="card"><Stat value={d.visitCount} label="consultas de estructuras" /></div>
          <div className="card stack" style={{ gap: 6 }}>
            <Stat value={`${summary.answeredToday}/${goal}`} label="objetivo diario de preguntas" />
            <div className="bar"><i style={{ width: `${Math.min(100, (summary.answeredToday / Math.max(goal, 1)) * 100)}%` }} /></div>
          </div>
        </div>

        <div className="grid c2" style={{ marginBottom: 14 }}>
          <div className="card stack">
            <div className="row between">
              <strong>Repetición espaciada</strong>
              <button className="btn sm" disabled={!summary.due} onClick={() => startReview(d.srs.filter((c) => c.dueAt <= Date.now()).map((c) => c.structureId))}>
                Repasar {summary.due} pendiente(s)
              </button>
            </div>
            <div className="grid c4">
              <Stat value={summary.mastery.nuevo} label="nuevas" />
              <Stat value={summary.mastery.aprendiendo} label="aprendiendo" />
              <Stat value={summary.mastery.consolidando} label="consolidando" />
              <Stat value={summary.mastery.dominado} label="dominadas" />
            </div>
          </div>
          <div className="card stack">
            <strong>Aciertos por sistema</strong>
            {summary.bySystem.filter((x) => x.ok + x.bad > 0).length === 0 && <p className="faint small">Aún no hay respuestas registradas.</p>}
            {summary.bySystem
              .filter((x) => x.ok + x.bad > 0)
              .map(({ s, ok, bad }) => (
                <div key={s.id} className="stack" style={{ gap: 4 }}>
                  <div className="row between small"><span>{s.label}</span><span className="faint">{ok}/{ok + bad}</span></div>
                  <div className="bar"><i style={{ width: `${(ok / (ok + bad)) * 100}%`, background: s.color }} /></div>
                </div>
              ))}
          </div>
        </div>

        <div className="grid c2" style={{ marginBottom: 14 }}>
          <div className="card stack">
            <div className="row between">
              <strong>Registro de errores</strong>
              <button className="btn sm" disabled={!reviewIds.length} onClick={() => startReview(reviewIds)}>Repasar errores</button>
            </div>
            {d.wrong.length === 0 ? (
              <p className="faint small">Sin errores registrados.</p>
            ) : (
              <div className="stack" style={{ gap: 4, maxHeight: 320, overflow: "auto" }}>
                {d.wrong.map((w, i) => (
                  <div key={i} className="list-item" style={{ alignItems: "flex-start", cursor: "default" }}>
                    <X size={14} color="var(--danger)" style={{ marginTop: 3, flex: "none" }} />
                    <div style={{ flex: 1, minWidth: 0 }} className="small">
                      <div>{w.prompt}</div>
                      <div className="faint">Respondiste: {w.given ?? "—"} · Correcta: {w.expected}</div>
                    </div>
                    {w.structureId && (
                      <button className="icon-btn" title="Ver en el atlas" aria-label="Ver en el atlas" onClick={() => openInAtlas([w.structureId!])}>
                        <Box size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card stack">
            <strong>Historial de evaluaciones</strong>
            {d.attempts.length === 0 ? (
              <p className="faint small">Todavía no has hecho ninguna evaluación.</p>
            ) : (
              <table className="table">
                <thead><tr><th>Fecha</th><th>Tipo</th><th>Resultado</th></tr></thead>
                <tbody>
                  {d.attempts.slice(0, 15).map((a) => (
                    <tr key={a.id}>
                      <td>{fmtDate(a.startedAt)}</td>
                      <td>{a.scope.label ?? MODE_LABEL[a.mode as keyof typeof MODE_LABEL] ?? a.mode}</td>
                      <td>{a.total ? `${a.correct}/${a.total} (${Math.round((a.correct / a.total) * 100)} %)` : "sin terminar"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="grid c3" style={{ marginBottom: 14 }}>
          <StructureList title="Favoritos" icon={<Star size={14} />} ids={[...favorites]} empty="Marca estructuras con la estrella en su ficha." />
          <StructureList title="Pendientes de repaso" ids={[...flags]} empty="Marca estructuras como «pendiente» desde su ficha." />
          <StructureList title="Consultadas recientemente" ids={[...new Set(d.visits.map((v) => v.structureId))].slice(0, 20)} empty="Aún no has consultado estructuras." />
        </div>

        <div className="card stack">
          <strong>Notas personales ({d.notes.length})</strong>
          {d.notes.length === 0 && <p className="faint small">Escribe notas desde la ficha de cualquier estructura en el atlas.</p>}
          {d.notes.map((n) => (
            <div key={n.structureId} className="list-item" style={{ alignItems: "flex-start" }} onClick={() => openInAtlas([n.structureId])}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{catalog.get(n.structureId)?.nameEs ?? n.structureId}</div>
                <div className="small muted" style={{ whiteSpace: "pre-wrap" }}>{n.body}</div>
              </div>
              <span className="faint small">{fmtDate(n.updatedAt)}</span>
            </div>
          ))}
        </div>

        {runningInDesktop && backups.length > 0 && (
          <div className="card stack" style={{ marginTop: 14 }}>
            <strong>Copias de seguridad</strong>
            {backups.map((b) => (
              <div key={b.path} className="row between small">
                <span>{b.name}</span>
                <span className="faint">{(b.sizeBytes / 1024).toFixed(0)} KB</span>
              </div>
            ))}
            <p className="faint small">Para restaurar una copia, cierra la aplicación y reemplaza corpus3d.sqlite por el archivo de la copia (ver Guía de usuario).</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StructureList({ title, ids, empty, icon }: { title: string; ids: string[]; empty: string; icon?: React.ReactNode }) {
  const list = ids.map((id) => catalog.get(id)).filter((s): s is NonNullable<typeof s> => !!s);
  return (
    <div className="card stack" style={{ gap: 6 }}>
      <strong className="row" style={{ gap: 6 }}>{icon}{title} ({list.length})</strong>
      {list.length === 0 && <p className="faint small">{empty}</p>}
      <div style={{ maxHeight: 260, overflow: "auto" }}>
        {list.map((s) => (
          <button key={s.id} className="list-item" style={{ width: "100%" }} onClick={() => openInAtlas([s.id])}>
            <span className="grow" style={{ textAlign: "left" }}>{s.nameEs}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
