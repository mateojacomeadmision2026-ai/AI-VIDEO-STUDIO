import { catalog } from "@/core/catalog";
import type { Structure } from "@/core/types";
import { boneCards } from "./cards/bones";
import { muscleCards } from "./cards/muscles";
import { nervousCards } from "./cards/nervous";
import { organCards } from "./cards/organs";
import { vesselCards } from "./cards/vessels";
import type { Card } from "./types";

export const ALL_CARDS: Card[] = [...boneCards, ...muscleCards, ...organCards, ...nervousCards, ...vesselCards];

/** baseEn → ficha */
const byBase = new Map<string, Card>();
/** clave principal → ficha */
const byKey = new Map<string, Card>();
for (const c of ALL_CARDS) {
  byKey.set(c.key, c);
  for (const k of [c.key, ...(c.alsoKeys ?? [])]) if (!byBase.has(k)) byBase.set(k, c);
}

export function cardFor(s: Structure | undefined): Card | undefined {
  return s ? byBase.get(s.baseEn) : undefined;
}

export function cardByKey(key: string): Card | undefined {
  return byKey.get(key) ?? byBase.get(key);
}

/** Todas las estructuras del atlas que comparten una ficha. */
export function structuresOfCard(c: Card): Structure[] {
  const out: Structure[] = [];
  for (const k of [c.key, ...(c.alsoKeys ?? [])]) out.push(...(catalog.byBase.get(k) ?? []));
  return out;
}

/** Estructuras relacionadas resueltas (clave baseEn o clave de ficha). */
export function relatedStructures(c: Card): { key: string; label: string; ids: string[] }[] {
  return (c.related ?? []).flatMap((k) => {
    const direct = catalog.byBase.get(k);
    const card = cardByKey(k);
    const list = direct ?? (card ? structuresOfCard(card) : []);
    if (!list.length) return [];
    const label = list[0].nameEs.replace(/ (derech|izquierd)(o|a|os|as)$/, "");
    return [{ key: k, label, ids: list.map((s) => s.id) }];
  });
}

export function cardTitle(c: Card): string {
  const list = structuresOfCard(c);
  if (!list.length) return c.key;
  // nombre del par sin lateralidad; para fichas compartidas por porciones, el nombre base del músculo
  if (c.alsoKeys?.length && !catalog.byBase.has(c.key)) {
    const m = list[0].nameEs.match(/(músculo [^,]+?)( derech| izquierd|$)/i);
    if (m) return m[1].charAt(0).toUpperCase() + m[1].slice(1);
  }
  return list[0].nameEs.replace(/ (derech|izquierd)(o|a|os|as)$/, "");
}

export const coveredStructureCount = () => catalog.structures.filter((s) => byBase.has(s.baseEn)).length;
