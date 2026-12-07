import { describe, expect, it } from "vitest";
import { catalog } from "@/core/catalog";
import { cardByKey, structuresOfCard } from "@/content";
import { answer, detectIntent, findEntity } from "./engine";
import { isLocalUrl } from "./ollama";
import { recommend } from "./recommend";
import { TOURS } from "./tours";

describe("tutor por reglas", () => {
  it("detecta intenciones", () => {
    expect(detectIntent("¿Qué nervio inerva el deltoides?")).toBe("innervation");
    expect(detectIntent("origen e inserción del sartorio")).toBe("originInsertion");
    expect(detectIntent("compara tibia y peroné")).toBe("compare");
    expect(detectIntent("¿dónde está el hígado?")).toBe("location");
    expect(detectIntent("fémur")).toBe("summary");
  });

  it("resuelve estructuras por nombre español, sinónimo o latín", () => {
    expect(findEntity("deltoides")?.card?.key).toBe("deltoid");
    expect(findEntity("peroné")?.card?.key).toBe("fibula");
    expect(findEntity("hígado")?.card?.key).toBe("liver");
  });

  it("responde citando textualmente la ficha", () => {
    const a = answer("¿Qué nervio inerva el deltoides?");
    const inn = (cardByKey("deltoid") as { innervation: string }).innervation;
    expect(a.sections[0].lines).toContain(inn);
    expect(a.sources.length).toBeGreaterThan(0);
    expect(a.draft).toBe(cardByKey("deltoid")!.review !== "reviewed");
    expect(a.structureIds.length).toBeGreaterThan(0);
  });

  it("compara dos estructuras campo a campo", () => {
    const a = answer("Compara tibia y peroné");
    expect(a.understood).toMatch(/Tibia/);
    expect(a.understood).toMatch(/Fíbula|peroné/i);
    expect(a.sections.some((s) => s.heading === "Articulaciones")).toBe(true);
  });

  it("no inventa: si falta el dato o la estructura, lo dice", () => {
    expect(answer("¿quién ganó el mundial?").notFound).toBe(true);
    const a = answer("¿qué nervio inerva el fémur?");
    expect(a.sections[0].lines[0]).toMatch(/no incluye/);
  });
});

describe("recorridos guiados", () => {
  it("todas las claves existen en el atlas", () => {
    for (const t of TOURS)
      for (const st of t.steps)
        for (const k of st.keys) {
          const c = cardByKey(k);
          const n = (catalog.byBase.get(k) ?? []).length + (c ? structuresOfCard(c).length : 0);
          expect(n, `${t.id}: ${k}`).toBeGreaterThan(0);
        }
  });
});

describe("recomendaciones", () => {
  it("prioriza repasos vencidos y errores", () => {
    const id = catalog.structures[0].id;
    const r = recommend({
      stats: [{ structureId: id, correct: 0, wrong: 3, lastAt: 1 }],
      srs: [{ structureId: id, ease: 2.5, interval: 0, reps: 0, lapses: 1, dueAt: 0, lastAt: 0 }],
      visits: [],
      tours: {},
      now: 1000,
    });
    expect(r[0].id).toBe("srs");
    expect(r[1].id).toBe("weak");
  });
});

describe("Ollama opcional", () => {
  it("sólo acepta direcciones locales", () => {
    expect(isLocalUrl("http://127.0.0.1:11434")).toBe(true);
    expect(isLocalUrl("http://localhost:11434")).toBe(true);
    expect(isLocalUrl("https://api.example.com")).toBe(false);
  });
});
