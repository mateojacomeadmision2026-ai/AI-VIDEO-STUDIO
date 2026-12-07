import { ArrowRight, Box, GraduationCap, ListChecks, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { catalog } from "@/core/catalog";
import { SYSTEMS } from "@/core/labels";
import type { SystemId } from "@/core/types";
import { ALL_CARDS, coveredStructureCount } from "@/content";
import { repo } from "@/persistence";
import type { Visit } from "@/persistence/repository";
import { recommend, type Recommendation } from "@/tutor/recommend";
import { TOURS } from "@/tutor/tours";
import { useApp } from "@/state/appStore";
import { useAtlas } from "@/state/atlasStore";
import { openInAtlas } from "@/state/navigation";
import { Stat } from "@/ui/controls";
import { BP3D_CREDIT } from "@/core/credits";
import { quizLaunch, studyLaunch } from "@/state/launch";

function showSystem(id: SystemId) {
  const a = useAtlas.getState();
  a.setHighlight([]);
  a.select(null);
  a.showAll();
  a.setOnlySystems(id === "skeletal" ? ["skeletal"] : ["skeletal", id]);
  if (id !== "skeletal") a.setSystemOpacity("skeletal", 0.35);
  a.resetView();
  useApp.getState().go("atlas");
}

export function runRecommendation(r: Recommendation) {
  const go = useApp.getState().go;
  switch (r.action.kind) {
    case "review":
      quizLaunch.cfg = { mode: "review", count: Math.min(Math.max(r.action.ids.length, 5), 30) };
      quizLaunch.reviewIds = r.action.ids;
      go("quiz");
      break;
    case "tour":
      studyLaunch.tab = "tours";
      studyLaunch.tourId = r.action.tourId;
      go("study");
      break;
    case "system":
      showSystem(r.action.system);
      break;
    case "quiz":
      quizLaunch.cfg = { mode: "identify", systems: ["skeletal"], count: 10 };
      go("quiz");
      break;
  }
}

export function HomePage() {
  const go = useApp((s) => s.go);
  const rev = useApp((s) => s.progressRev);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [recent, setRecent] = useState<Visit[]>([]);
  const [answered, setAnswered] = useState(0);

  useEffect(() => {
    void (async () => {
      const [stats, srs, visits, attempts, ...tours] = await Promise.all([
        repo.structureStats(),
        repo.allSrs(),
        repo.recentVisits(200),
        repo.attempts(200),
        ...TOURS.map((t) => repo.getTour(t.id)),
      ]);
      setRecs(recommend({ stats, srs, visits, now: Date.now(), tours: Object.fromEntries(TOURS.map((t, i) => [t.id, tours[i]])) }));
      const seen = new Set<string>();
      setRecent(visits.filter((v) => !seen.has(v.structureId) && seen.add(v.structureId)).slice(0, 6));
      setAnswered(attempts.reduce((s, a) => s + a.total, 0));
    })();
  }, [rev]);

  return (
    <div className="page-scroll">
      <div className="container">
        <section className="hero">
          <div>
            <span className="badge accent" style={{ marginBottom: 14 }}>Atlas de anatomía humana en 3D · sin conexión</span>
            <h1>Explora el cuerpo humano, estructura por estructura.</h1>
            <p>
              {catalog.structures.length} estructuras anatómicas reales con nombre en español, fichas con fuentes, tutor sin conexión y
              evaluaciones con repetición espaciada. Todo funciona en tu equipo: sin cuentas, sin suscripciones, sin internet.
            </p>
            <div className="row wrap" style={{ marginTop: 22 }}>
              <button className="btn primary" onClick={() => go("atlas")}><Box size={16} /> Abrir el atlas 3D</button>
              <button className="btn" onClick={() => go("study")}><GraduationCap size={16} /> Modo estudio</button>
              <button className="btn" onClick={() => go("quiz")}><ListChecks size={16} /> Evaluarme</button>
            </div>
          </div>
          <div className="card grid c2" style={{ padding: 24, gap: 22 }}>
            <Stat value={catalog.structures.length} label="estructuras 3D" />
            <Stat value={SYSTEMS.length} label="sistemas corporales" />
            <Stat value={ALL_CARDS.length} label={`fichas (${coveredStructureCount()} estructuras)`} />
            <Stat value={answered} label="preguntas respondidas" />
          </div>
        </section>

        <div className="grid c2" style={{ marginBottom: 26 }}>
          <div className="card stack">
            <strong className="row" style={{ gap: 8 }}><Sparkles size={16} /> Recomendado para ti</strong>
            <p className="faint small">Sugerencias calculadas con reglas a partir de tu progreso local.</p>
            {recs.map((r) => (
              <button key={r.id} className="list-item" style={{ width: "100%", alignItems: "flex-start" }} onClick={() => runRecommendation(r)}>
                <div style={{ flex: 1, textAlign: "left" }}>
                  <div style={{ fontWeight: 600, color: "var(--text)" }}>{r.title}</div>
                  <div className="small faint">{r.detail}</div>
                </div>
                <ArrowRight size={16} style={{ marginTop: 3 }} />
              </button>
            ))}
          </div>
          <div className="card stack">
            <strong>Continuar donde lo dejaste</strong>
            {recent.length === 0 ? (
              <p className="faint small">Las estructuras que consultes en el atlas aparecerán aquí.</p>
            ) : (
              recent.map((v) => {
                const s = catalog.get(v.structureId);
                if (!s) return null;
                return (
                  <button key={v.structureId} className="list-item" style={{ width: "100%" }} onClick={() => openInAtlas([s.id])}>
                    <span className="swatch" style={{ background: SYSTEMS.find((x) => x.id === s.system)!.color }} />
                    <span className="grow" style={{ textAlign: "left" }}>{s.nameEs}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <h2 style={{ fontSize: 18, marginBottom: 12 }}>Sistemas corporales</h2>
        <div className="grid c4">
          {SYSTEMS.map((s) => (
            <button key={s.id} className="card hover stack" style={{ textAlign: "left", gap: 6 }} onClick={() => showSystem(s.id)}>
              <div className="row between">
                <strong className="row" style={{ gap: 8 }}><span className="swatch" style={{ background: s.color, width: 12, height: 12 }} />{s.label}</strong>
                <span className="faint small">{catalog.bySystem.get(s.id)?.length ?? 0}</span>
              </div>
              <span className="small muted">{s.description}</span>
            </button>
          ))}
        </div>

        <p className="faint small" style={{ marginTop: 30 }}>
          Modelos anatómicos: {BP3D_CREDIT}. Los modelos se han simplificado y convertido para esta aplicación (obra derivada,
          misma licencia). Detalles en ASSET_LICENSES.md, instalado junto a la aplicación.
        </p>
      </div>
    </div>
  );
}
