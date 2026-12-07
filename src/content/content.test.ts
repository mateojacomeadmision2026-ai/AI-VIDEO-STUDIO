import { describe, expect, it } from "vitest";
import { catalog } from "@/core/catalog";
import { ALL_CARDS, cardByKey, cardTitle, coveredStructureCount, structuresOfCard } from "./index";
import { SOURCES } from "./sources";
import { FIELD_ORDER } from "./types";

describe("fichas anatómicas", () => {
  it("cada ficha está vinculada al menos a una geometría real del atlas", () => {
    const orphan = ALL_CARDS.filter((c) => structuresOfCard(c).length === 0).map((c) => c.key);
    expect(orphan).toEqual([]);
  });

  it("no hay claves duplicadas", () => {
    const keys = ALL_CARDS.flatMap((c) => [c.key, ...(c.alsoKeys ?? [])]);
    const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
    expect(dup).toEqual([]);
  });

  it("cada ficha cita fuentes registradas", () => {
    for (const c of ALL_CARDS) {
      expect(c.sources.length).toBeGreaterThan(0);
      for (const s of c.sources) expect(SOURCES[s.id], `${c.key}: fuente ${s.id}`).toBeDefined();
    }
  });

  it("las relaciones apuntan a estructuras existentes", () => {
    const broken: string[] = [];
    for (const c of ALL_CARDS)
      for (const r of c.related ?? []) if (!catalog.byBase.has(r) && !cardByKey(r)) broken.push(`${c.key} → ${r}`);
    expect(broken).toEqual([]);
  });

  it("los campos obligatorios por tipo no están vacíos", () => {
    const required: Record<string, string[]> = {
      bone: ["classification", "location", "articulations"],
      muscle: ["origin", "insertion", "innervation", "bloodSupply", "action"],
      organ: ["location", "gross", "function", "bloodSupply", "innervation"],
      nerve: ["functions"],
      brain: ["functions", "location"],
      vessel: ["origin", "course", "territory"],
    };
    for (const c of ALL_CARDS) {
      for (const f of required[c.kind]) {
        const v = (c as unknown as Record<string, unknown>)[f];
        expect(v, `${c.key}.${f}`).toBeTruthy();
      }
      expect(FIELD_ORDER[c.kind]).toBeDefined();
      expect(c.summary.length).toBeGreaterThan(20);
    }
  });

  it("el estado editorial es explícito y honesto", () => {
    for (const c of ALL_CARDS) {
      expect(["draft", "reviewed"]).toContain(c.review);
      if (c.review === "reviewed") expect(c.reviewedBy).toBeTruthy();
    }
  });

  it("los títulos se resuelven en español", () => {
    for (const c of ALL_CARDS) expect(cardTitle(c)).not.toMatch(/^[a-z ]+$/);
  });

  it("cobertura mínima de fichas", () => {
    expect(ALL_CARDS.length).toBeGreaterThanOrEqual(150);
    expect(coveredStructureCount()).toBeGreaterThan(300);
  });
});
