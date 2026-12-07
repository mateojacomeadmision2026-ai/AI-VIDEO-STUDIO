import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { catalog } from "./catalog";
import { SYSTEMS } from "./labels";
import { normalize, SearchIndex, structureDocs } from "./search";

describe("catálogo anatómico", () => {
  it("contiene las 931 estructuras con identificadores únicos y estables", () => {
    expect(catalog.structures.length).toBe(931);
    expect(new Set(catalog.structures.map((s) => s.id)).size).toBe(931);
    for (const s of catalog.structures) expect(s.id).toMatch(/^(FMA\d+|BP\d+)(nsn)?$/);
  });

  it("toda estructura tiene nombre en español distinto del inglés original", () => {
    for (const s of catalog.structures) {
      expect(s.nameEs.length).toBeGreaterThan(2);
      expect(s.nameEs).not.toBe(s.nameEn);
    }
  });

  it("la lateralidad del nombre español coincide con el lado", () => {
    for (const s of catalog.structures) {
      if (s.side === "right") expect(s.nameEs).toMatch(/derech(o|a|os|as)$/);
      if (s.side === "left") expect(s.nameEs).toMatch(/izquierd(o|a|os|as)$/);
    }
  });

  it("cada sistema tiene su archivo GLB distribuido localmente", () => {
    for (const sys of catalog.systemsPresent()) {
      const meta = SYSTEMS.find((m) => m.id === sys)!;
      expect(existsSync(resolve(__dirname, "../../public/models", meta.file))).toBe(true);
    }
  });

  it("encuentra la contrapartida contralateral", () => {
    const rf = catalog.structures.find((s) => s.nameEn === "right femur")!;
    expect(catalog.counterpart(rf)?.nameEn).toBe("left femur");
  });

  it("construye el árbol sistema → región → pares", () => {
    const tree = catalog.tree("skeletal");
    const total = tree.reduce((n, r) => n + r.count, 0);
    expect(total).toBe(catalog.bySystem.get("skeletal")!.length);
    const ll = tree.find((r) => r.region === "lower_limb")!;
    expect(ll.nodes.some((n) => n.kind === "pair" && n.label === "Fémur")).toBe(true);
  });
});

describe("búsqueda", () => {
  const idx = new SearchIndex(structureDocs(catalog.structures));
  it("ignora tildes y mayúsculas", () => {
    expect(normalize("Fémur DERECHO")).toBe("femur derecho");
  });
  it("encuentra por español, inglés e ID", () => {
    const top = (q: string) => catalog.get(idx.search(q)[0]?.id)?.nameEn;
    expect(top("femur derecho")).toBe("right femur");
    expect(top("left humerus")).toBe("left humerus");
    expect(top("higado")).toBe("liver");
    expect(top("biceps braquial")).toMatch(/biceps brachii/);
  });
});
