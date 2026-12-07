import { describe, expect, it } from "vitest";
import { catalog } from "@/core/catalog";
import { normalize } from "@/core/search";
import { ALL_CARDS, cardByKey } from "@/content";
import { FIELD_LABELS } from "@/content/types";
import {
  cardFieldQuestion,
  cardTrueFalseQuestion,
  checkAnswer,
  DEFAULT_CONFIG,
  identifyQuestion,
  nameQuestion,
  QuizSession,
  scopeCards,
  seededRng,
  type Question,
} from "./engine";
import { DAY, qualityFor, RELEARN_DELAY, review } from "./srs";

const femur = catalog.structures.find((s) => s.nameEn === "right femur")!;

function assertWellFormed(q: Question) {
  expect(q.prompt.length).toBeGreaterThan(5);
  expect(q.explanation.length).toBeGreaterThan(5);
  if (q.kind === "mcq" || q.kind === "name3d") {
    expect(q.options).toHaveLength(4);
    expect(q.options).toContain(q.answer);
    expect(new Set(q.options.map(normalize)).size).toBe(4);
  }
  if (q.kind === "tf") expect(q.options).toEqual(["Verdadero", "Falso"]);
  if (q.kind === "identify") expect(q.acceptIds).toContain(q.answer);
}

describe("generación de preguntas", () => {
  it("identificación 3D acepta la estructura objetivo y rechaza la contralateral con explicación", () => {
    const q = identifyQuestion(femur, 1);
    assertWellFormed(q);
    expect(checkAnswer(q, femur.id).correct).toBe(true);
    const left = catalog.counterpart(femur)!;
    const r = checkAnswer(q, left.id);
    expect(r.correct).toBe(false);
    expect(r.note).toMatch(/lado contrario/);
  });

  it("nombrar la estructura usa nombres reales del catálogo; en avanzado incluye la contralateral", () => {
    const rng = seededRng(7);
    const q = nameQuestion(femur, 3, rng)!;
    assertWellFormed(q);
    expect(q.answer).toBe(femur.nameEs);
    expect(q.options).toContain(catalog.counterpart(femur)!.nameEs);
    const names = new Set(catalog.structures.map((s) => s.nameEs));
    for (const o of q.options) expect(names.has(o)).toBe(true);
  });

  it("las preguntas de fichas usan valores reales de otras fichas y respuesta única", () => {
    const deltoid = cardByKey("deltoid")!;
    for (let seed = 1; seed < 30; seed++) {
      for (const dir of ["forward", "reverse"] as const) {
        const q = cardFieldQuestion(deltoid, "innervation", dir, 2, seededRng(seed))!;
        assertWellFormed(q);
        expect(q.draft).toBe(deltoid.review !== "reviewed");
        if (dir === "forward") {
          expect(q.answer).toBe((deltoid as { innervation: string }).innervation);
          const allValues = new Set(ALL_CARDS.map((c) => (c as unknown as Record<string, unknown>).innervation));
          for (const o of q.options) expect(allValues.has(o)).toBe(true);
        }
      }
    }
  });

  it("verdadero/falso: el enunciado falso nunca coincide con el valor verdadero", () => {
    for (const c of ALL_CARDS.filter((c) => c.kind === "muscle").slice(0, 20)) {
      for (let seed = 1; seed < 10; seed++) {
        const q = cardTrueFalseQuestion(c, "insertion", 1, seededRng(seed));
        if (!q) continue;
        assertWellFormed(q);
        const value = normalize((c as unknown as Record<string, string>).insertion);
        const shown = normalize(q.prompt.split("«")[1].replace(/»$/, ""));
        expect(shown === value).toBe(q.answer === "Verdadero");
        expect(q.explanation).toContain(FIELD_LABELS.insertion.toLowerCase().slice(1));
      }
    }
  });

  it("los campos marcados como pendientes no se evalúan", () => {
    const c = { ...cardByKey("deltoid")!, pending: ["innervation"] } as (typeof ALL_CARDS)[number];
    expect(cardFieldQuestion(c, "innervation", "forward", 1, seededRng(1))).toBeNull();
  });
});

describe("sesión", () => {
  it("por defecto excluye fichas en borrador (sólo contenido validado)", () => {
    expect(DEFAULT_CONFIG.includeDraft).toBe(false);
    const drafts = ALL_CARDS.filter((c) => c.review !== "reviewed").length;
    expect(scopeCards(DEFAULT_CONFIG).length).toBe(ALL_CARDS.length - drafts);
    const s = new QuizSession({ ...DEFAULT_CONFIG, count: 30 }, { seed: 3 });
    for (let i = 0; i < 30; i++) {
      const q = s.next()!;
      assertWellFormed(q);
      expect(q.draft).toBe(false);
    }
  });

  it("respeta el ámbito por sistema y región", () => {
    const s = new QuizSession({ ...DEFAULT_CONFIG, systems: ["skeletal"], regions: ["lower_limb"], includeDraft: true }, { seed: 11 });
    for (let i = 0; i < 25; i++) {
      const q = s.next()!;
      assertWellFormed(q);
      expect(q.system).toBe("skeletal");
      if (q.kind === "identify" || q.kind === "name3d") expect(catalog.get(q.structureId)!.region).toBe("lower_limb");
    }
  });

  it("no repite preguntas y adapta la dificultad", () => {
    const s = new QuizSession({ ...DEFAULT_CONFIG, includeDraft: true }, { seed: 5 });
    const ids = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const q = s.next()!;
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
    }
    expect(s.level).toBe(1);
    for (let i = 0; i < 6; i++) s.report({ correct: true });
    expect(s.level).toBe(3);
    s.report({ correct: false });
    s.report({ correct: false });
    expect(s.level).toBe(2);
  });

  it("modo repaso pregunta por las estructuras indicadas", () => {
    const ids = [femur.id, catalog.counterpart(femur)!.id];
    const s = new QuizSession({ ...DEFAULT_CONFIG, mode: "review" }, { seed: 2, reviewIds: ids });
    expect(s.available).toBe(true);
    const targets = [s.next()!.structureId, s.next()!.structureId];
    expect(targets.sort()).toEqual([...ids].sort());
  });
});

describe("repetición espaciada (SM-2)", () => {
  it("intervalos 1 → 6 → ×facilidad y reprogramación tras un fallo", () => {
    const t0 = 1_700_000_000_000;
    let c = review(undefined, "X", 4, t0);
    expect(c.interval).toBe(1);
    expect(c.dueAt).toBe(t0 + DAY);
    c = review(c, "X", 4, t0);
    expect(c.interval).toBe(6);
    c = review(c, "X", 5, t0);
    expect(c.interval).toBe(Math.round(6 * c.ease));
    const failed = review(c, "X", 1, t0);
    expect(failed.reps).toBe(0);
    expect(failed.lapses).toBe(1);
    expect(failed.dueAt).toBe(t0 + RELEARN_DELAY);
    expect(failed.ease).toBeGreaterThanOrEqual(1.3);
  });

  it("calidad según acierto y tiempo", () => {
    expect(qualityFor(true, 2000)).toBe(5);
    expect(qualityFor(true, 10000)).toBe(4);
    expect(qualityFor(true, 30000)).toBe(3);
    expect(qualityFor(false, 1000, true)).toBe(2);
    expect(qualityFor(false, 1000)).toBe(1);
  });
});
