/**
 * Recomendaciones de estudio a partir del progreso local (reglas deterministas).
 */
import { catalog } from "@/core/catalog";
import { SYSTEMS } from "@/core/labels";
import type { SystemId } from "@/core/types";
import type { SrsCard, StructureStats, Visit } from "@/persistence/repository";
import { TOURS } from "./tours";

export interface Recommendation {
  id: string;
  title: string;
  detail: string;
  action:
    | { kind: "review"; ids: string[] }
    | { kind: "tour"; tourId: string }
    | { kind: "system"; system: SystemId }
    | { kind: "quiz" };
}

export interface ProgressInput {
  stats: StructureStats[];
  srs: SrsCard[];
  visits: Visit[];
  tours: Record<string, { step: number; completed: boolean } | undefined>;
  now: number;
}

export function recommend(p: ProgressInput, limit = 4): Recommendation[] {
  const out: Recommendation[] = [];

  const due = p.srs.filter((c) => c.dueAt <= p.now && catalog.byId.has(c.structureId));
  if (due.length) {
    out.push({
      id: "srs",
      title: `Repasar ${due.length} estructura${due.length === 1 ? "" : "s"} pendiente${due.length === 1 ? "" : "s"}`,
      detail: "La repetición espaciada indica que es buen momento para repasarlas.",
      action: { kind: "review", ids: due.map((c) => c.structureId) },
    });
  }

  const weak = p.stats
    .filter((s) => s.wrong > 0 && s.wrong >= s.correct && catalog.byId.has(s.structureId))
    .sort((a, b) => b.wrong - b.correct - (a.wrong - a.correct) || b.lastAt - a.lastAt)
    .slice(0, 12);
  if (weak.length) {
    const names = weak.slice(0, 3).map((s) => catalog.byId.get(s.structureId)!.nameEs);
    out.push({
      id: "weak",
      title: "Reforzar tus errores frecuentes",
      detail: `${names.join(", ")}${weak.length > 3 ? "…" : ""}`,
      action: { kind: "review", ids: weak.map((s) => s.structureId) },
    });
  }

  const started = TOURS.find((t) => p.tours[t.id] && !p.tours[t.id]!.completed);
  if (started) {
    out.push({
      id: `tour-${started.id}`,
      title: `Continuar el recorrido «${started.title}»`,
      detail: `Paso ${p.tours[started.id]!.step + 1} de ${started.steps.length}.`,
      action: { kind: "tour", tourId: started.id },
    });
  }

  // sistema menos explorado (proporción de estructuras visitadas)
  const visited = new Set(p.visits.map((v) => v.structureId));
  const coverage = SYSTEMS.filter((s) => s.id !== "integumentary").map((s) => {
    const list = catalog.bySystem.get(s.id) ?? [];
    const seen = list.filter((x) => visited.has(x.id)).length;
    return { s, ratio: list.length ? seen / list.length : 1, n: list.length };
  });
  const least = coverage.filter((c) => c.n >= 3).sort((a, b) => a.ratio - b.ratio)[0];
  if (least && least.ratio < 0.5) {
    out.push({
      id: `system-${least.s.id}`,
      title: `Explorar el sistema ${least.s.label.toLowerCase()}`,
      detail: `Has consultado el ${Math.round(least.ratio * 100)} % de sus ${least.n} estructuras.`,
      action: { kind: "system", system: least.s.id },
    });
  }

  const fresh = TOURS.find((t) => !p.tours[t.id]);
  if (fresh) {
    out.push({
      id: `tour-${fresh.id}`,
      title: `Recorrido guiado: ${fresh.title}`,
      detail: fresh.description,
      action: { kind: "tour", tourId: fresh.id },
    });
  }

  if (!p.stats.length) {
    out.push({ id: "first-quiz", title: "Haz tu primera evaluación", detail: "Identifica estructuras en el modelo 3D.", action: { kind: "quiz" } });
  }
  return out.slice(0, limit);
}
