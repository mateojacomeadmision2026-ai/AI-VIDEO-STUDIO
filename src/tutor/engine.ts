/**
 * Tutor sin conexión de CORPUS 3D.
 *
 * Es un sistema de REGLAS, no una IA generativa: reconoce la intención de la pregunta
 * (qué es, inervación, origen/inserción, comparación…) y la estructura mencionada, y
 * responde citando textualmente los campos de las fichas locales y sus fuentes. Si la
 * información no está en las fichas, lo dice; nunca la inventa.
 */
import { catalog } from "@/core/catalog";
import { REGION_LABEL, SYSTEM_BY_ID } from "@/core/labels";
import { normalize, SearchIndex, type SearchDoc } from "@/core/search";
import type { Structure } from "@/core/types";
import { ALL_CARDS, cardByKey, cardFor, cardTitle, relatedStructures, structuresOfCard } from "@/content";
import { SOURCES } from "@/content/sources";
import { FIELD_LABELS, FIELD_ORDER, KIND_LABEL, type Card } from "@/content/types";

export type Intent =
  | "summary"
  | "compare"
  | "location"
  | "origin"
  | "insertion"
  | "originInsertion"
  | "innervation"
  | "bloodSupply"
  | "action"
  | "articulations"
  | "landmarks"
  | "clinical"
  | "relations"
  | "branches"
  | "related";

export interface Entity {
  /** "card:<key>" o "base:<baseEn>" */
  ref: string;
  title: string;
  card?: Card;
  structures: Structure[];
}

export interface AnswerSection {
  heading: string;
  lines: string[];
}

export interface TutorAnswer {
  /** Pregunta tal como se entendió. */
  understood: string;
  sections: AnswerSection[];
  /** Estructuras que se pueden mostrar en el atlas. */
  structureIds: string[];
  sources: string[];
  /** Hay contenido de fichas sin revisión docente. */
  draft: boolean;
  /** No se encontró información local. */
  notFound?: boolean;
  suggestions: string[];
}

// ─────────────────────────── Entidades ───────────────────────────

const entities = new Map<string, Entity>();
const docs: SearchDoc[] = [];
const stripSide = (n: string) => n.replace(/ (derech|izquierd)(o|a|os|as)$/, "");

for (const c of ALL_CARDS) {
  const list = structuresOfCard(c);
  if (!list.length) continue;
  const ref = `card:${c.key}`;
  const title = cardTitle(c);
  entities.set(ref, { ref, title, card: c, structures: list });
  const names = new Set(list.map((s) => stripSide(s.nameEs)));
  docs.push({
    id: ref,
    fields: [
      { text: title, weight: 1.1 },
      { text: title.replace(/^(músculo|hueso|nervio|arteria|vena|glándula) /i, ""), weight: 1 },
      ...[...names].map((n) => ({ text: n, weight: 0.9 })),
      { text: c.latin ?? "", weight: 0.8 },
      ...(c.synonyms ?? []).map((t) => ({ text: t, weight: 0.85 })),
      { text: c.key, weight: 0.6 },
    ],
  });
}
for (const [base, list] of catalog.byBase) {
  if (list.some((s) => cardFor(s))) continue;
  const ref = `base:${base}`;
  const title = stripSide(list[0].nameEs);
  entities.set(ref, { ref, title, structures: list });
  docs.push({ id: ref, fields: [{ text: title, weight: 0.95 }, { text: base, weight: 0.6 }] });
}
const index = new SearchIndex(docs);

export function entityByRef(ref: string): Entity | undefined {
  return entities.get(ref);
}

export function entityForStructure(s: Structure): Entity | undefined {
  const c = cardFor(s);
  return c ? entities.get(`card:${c.key}`) : entities.get(`base:${s.baseEn}`);
}

// ─────────────────────────── Intenciones ───────────────────────────

const INTENT_PATTERNS: [Intent, RegExp][] = [
  ["compare", /\b(compar\w*|diferencia\w*|distingu\w*|versus|vs)\b/],
  ["originInsertion", /\borigen\b.*\binserci\w*|\binserci\w*.*\borigen\b/],
  ["innervation", /\b(inerv\w*|nervio que|que nervio)\b/],
  ["bloodSupply", /\b(irriga\w*|vasculariza\w*|que arteria|riego)\b/],
  ["origin", /\b(origen|origina\w*|nace\w*|de donde sale)\b/],
  ["insertion", /\b(inserci\w*|se inserta\w*|termina en)\b/],
  ["action", /\b(accion\w*|funcion\w*|que hace|para que sirve|movimiento\w*)\b/],
  ["location", /\b(donde (esta|se encuentra|se ubica|queda)|ubicaci\w*|localiza\w*|situad\w*)\b/],
  ["articulations", /\b(articula\w*)\b/],
  ["landmarks", /\b(accidente\w*|reparo\w*|partes de)\b/],
  ["clinical", /\b(clinic\w*|lesion\w*|patolog\w*|fractura\w*|enfermedad\w*|importancia)\b/],
  ["relations", /\b(relacion\w*|limita\w*|vecin\w*)\b/],
  ["branches", /\b(rama\w*|afluente\w*)\b/],
  ["related", /\b(relacionad\w*|que mas estudiar|asociad\w*)\b/],
];

/** Palabras que no ayudan a identificar la estructura. */
const STOP = new Set(
  (
    "que cual cuales cual es como donde de del la las el los un una unos unas y o e a al en con por para su sus se es son esta estan " +
    "me puedes dime explica explicame quiero saber sobre acerca hay tiene tienen entre muestra ver mostrar informacion info ficha " +
    "compara comparar comparacion diferencia diferencias distinguir versus vs " +
    "origen inserta insercion inervacion inerva inervado irrigacion irriga funcion funciones accion acciones hace sirve movimiento " +
    "ubicacion localizacion encuentra situado situada esta queda ubica articula articulaciones articulacion accidentes reparos partes " +
    "clinica importancia lesion lesiones relaciones relaciona ramas afluentes relacionado relacionados asociado nace sale termina " +
    "nervio que arteria musculo hueso organo"
  ).split(" "),
);

/** Palabras de tipo que sí sirven cuando forman parte del nombre («nervio óptico»). */
function residual(q: string): string {
  const words = normalize(q).split(" ");
  const kept = words.filter((w) => !STOP.has(w) && w.length > 1);
  return kept.join(" ");
}

export function detectIntent(q: string): Intent {
  const n = normalize(q);
  for (const [intent, re] of INTENT_PATTERNS) if (re.test(n)) return intent;
  return "summary";
}

/** Busca la entidad mencionada: primero la frase completa, luego sin palabras de intención. */
export function findEntity(text: string): Entity | undefined {
  const tries = [normalize(text), residual(text)].filter(Boolean);
  for (const t of tries) {
    const hit = index.search(t, 1)[0];
    if (hit) return entities.get(hit.id);
  }
  // último recurso: probar la palabra más larga
  const longest = residual(text)
    .split(" ")
    .sort((a, b) => b.length - a.length)[0];
  if (longest && longest.length >= 4) {
    const hit = index.search(longest, 1)[0];
    if (hit) return entities.get(hit.id);
  }
  return undefined;
}

function splitComparison(q: string): [string, string] | null {
  const n = normalize(q)
    .replace(/\b(compara\w*|diferencia\w*( entre)?|distingu\w*|entre)\b/g, " ")
    .trim();
  const parts = n.split(/\b(?:y|vs|versus|con|frente a|e)\b/).map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  return [parts[0], parts.slice(1).join(" ")];
}

// ─────────────────────────── Respuestas ───────────────────────────

const INTENT_FIELDS: Record<Intent, string[]> = {
  summary: [],
  compare: [],
  related: [],
  location: ["location"],
  origin: ["origin"],
  insertion: ["insertion"],
  originInsertion: ["origin", "insertion"],
  innervation: ["innervation"],
  bloodSupply: ["bloodSupply"],
  action: ["action", "secondaryActions", "function", "functions"],
  articulations: ["articulations"],
  landmarks: ["landmarks"],
  clinical: ["clinical", "lesion"],
  relations: ["relations"],
  branches: ["branches"],
};

function fieldLines(c: Card, field: string): string[] | null {
  if (c.pending?.includes(field)) return ["(Campo pendiente de verificación en la ficha.)"];
  const v = (c as unknown as Record<string, unknown>)[field];
  if (typeof v === "string" && v.trim()) return [v];
  if (Array.isArray(v) && v.length) return v.map(String);
  return null;
}

function sourcesOf(c: Card): string[] {
  return c.sources.map((r) => (SOURCES[r.id]?.citation ?? r.id) + (r.detail ? ` (${r.detail})` : ""));
}

function catalogFacts(e: Entity): AnswerSection {
  const s = e.structures[0];
  const sides = e.structures.length > 1 ? `${e.structures.length} mallas (${e.structures.map((x) => x.nameEs).join(", ")})` : s.nameEs;
  return {
    heading: "Datos del modelo 3D",
    lines: [
      `Sistema: ${SYSTEM_BY_ID[s.system].label}`,
      `Región: ${REGION_LABEL[s.region]}`,
      `En el atlas: ${sides}`,
      `Nombre en inglés (FMA): ${stripSide(s.nameEn.replace(/^(right|left) /, ""))}`,
    ],
  };
}

function suggestionsFor(e: Entity): string[] {
  const t = e.title.toLowerCase();
  const k = e.card?.kind;
  const out: string[] = [];
  if (k === "muscle") out.push(`¿Cuál es el origen y la inserción del ${t}?`, `¿Qué nervio inerva el ${t}?`);
  else if (k === "bone") out.push(`¿Con qué se articula el ${t}?`, `Accidentes anatómicos del ${t}`);
  else if (k) out.push(`¿Dónde está ${t}?`, `Importancia clínica de ${t}`);
  const rel = e.card ? relatedStructures(e.card)[0] : undefined;
  if (rel) out.push(`Compara ${e.title.toLowerCase()} y ${rel.label.toLowerCase()}`);
  return out.slice(0, 3);
}

function describe(e: Entity, intent: Intent): TutorAnswer {
  const c = e.card;
  const ids = e.structures.map((s) => s.id);
  if (!c) {
    return {
      understood: e.title,
      sections: [
        catalogFacts(e),
        { heading: "Ficha", lines: ["Esta estructura todavía no tiene ficha descriptiva en CORPUS 3D. Sólo puedo darte los datos del modelo."] },
      ],
      structureIds: ids,
      sources: [SOURCES.bp3d.citation],
      draft: false,
      suggestions: [],
    };
  }
  const sections: AnswerSection[] = [];
  const kindLabel = KIND_LABEL[c.kind];
  if (intent === "summary") {
    sections.push({ heading: `${e.title} · ${kindLabel}`, lines: [c.summary] });
    const key = FIELD_ORDER[c.kind].filter((f) => !["relations", "clinical"].includes(f)).slice(0, 4);
    for (const f of key) {
      const l = fieldLines(c, f);
      if (l) sections.push({ heading: FIELD_LABELS[f], lines: l });
    }
  } else if (intent === "related") {
    const rel = relatedStructures(c);
    sections.push({
      heading: `Estructuras relacionadas con ${e.title}`,
      lines: rel.length ? rel.map((r) => r.label) : ["La ficha no registra estructuras relacionadas."],
    });
  } else {
    const fields = INTENT_FIELDS[intent];
    let found = false;
    for (const f of fields) {
      const l = fieldLines(c, f);
      if (l) {
        found = true;
        sections.push({ heading: `${FIELD_LABELS[f]} · ${e.title}`, lines: l });
      }
    }
    if (!found) {
      const what = fields.map((f) => FIELD_LABELS[f]?.toLowerCase()).filter(Boolean)[0] ?? "ese dato";
      sections.push({
        heading: e.title,
        lines: [
          `La ficha de ${e.title} no incluye «${what}» (no corresponde a una estructura de tipo ${kindLabel.toLowerCase()} o aún no se ha redactado). No voy a inventarlo.`,
          c.summary,
        ],
      });
    }
  }
  sections.push(catalogFacts(e));
  return {
    understood: e.title,
    sections,
    structureIds: ids,
    sources: sourcesOf(c),
    draft: c.review !== "reviewed",
    suggestions: suggestionsFor(e),
  };
}

/** Comparación campo a campo entre dos estructuras (sólo los campos que ambas fichas tienen). */
export function compare(a: Entity, b: Entity): TutorAnswer {
  const sections: AnswerSection[] = [];
  const ca = a.card;
  const cb = b.card;
  const sa = a.structures[0];
  const sb = b.structures[0];
  sections.push({
    heading: "Tipo, sistema y región",
    lines: [
      `${a.title}: ${ca ? KIND_LABEL[ca.kind] : "sin ficha"} · ${SYSTEM_BY_ID[sa.system].label} · ${REGION_LABEL[sa.region]}`,
      `${b.title}: ${cb ? KIND_LABEL[cb.kind] : "sin ficha"} · ${SYSTEM_BY_ID[sb.system].label} · ${REGION_LABEL[sb.region]}`,
    ],
  });
  if (ca && cb) {
    const fields = FIELD_ORDER[ca.kind].filter((f) => FIELD_ORDER[cb.kind].includes(f));
    for (const f of fields) {
      const la = fieldLines(ca, f);
      const lb = fieldLines(cb, f);
      if (!la && !lb) continue;
      sections.push({
        heading: FIELD_LABELS[f],
        lines: [`${a.title}: ${la ? la.join("; ") : "—"}`, `${b.title}: ${lb ? lb.join("; ") : "—"}`],
      });
    }
    if (fields.length === 0) {
      sections.push({ heading: "Resumen", lines: [`${a.title}: ${ca.summary}`, `${b.title}: ${cb.summary}`] });
    }
  } else {
    sections.push({ heading: "Fichas", lines: ["Al menos una de las estructuras no tiene ficha: sólo se comparan los datos del modelo."] });
  }
  const aRel = ca?.related ?? [];
  const bRel = cb?.related ?? [];
  if (cb && aRel.some((k) => cardByKey(k) === cb)) sections.push({ heading: "Relación", lines: [`La ficha de ${a.title} menciona a ${b.title} como estructura relacionada.`] });
  else if (ca && bRel.some((k) => cardByKey(k) === ca)) sections.push({ heading: "Relación", lines: [`La ficha de ${b.title} menciona a ${a.title} como estructura relacionada.`] });
  return {
    understood: `${a.title} frente a ${b.title}`,
    sections,
    structureIds: [...a.structures, ...b.structures].map((s) => s.id),
    sources: [...new Set([...(ca ? sourcesOf(ca) : []), ...(cb ? sourcesOf(cb) : [])])],
    draft: !!((ca && ca.review !== "reviewed") || (cb && cb.review !== "reviewed")),
    suggestions: [],
  };
}

const NOT_FOUND_TIPS = [
  "Escribe el nombre de una estructura: «fémur», «bíceps braquial», «hígado».",
  "Pregunta por un dato: «¿qué nervio inerva el deltoides?», «origen e inserción del sartorio».",
  "Compara: «compara tibia y peroné».",
];

/** Punto de entrada del tutor. */
export function answer(question: string): TutorAnswer {
  const intent = detectIntent(question);
  if (intent === "compare") {
    const parts = splitComparison(question);
    if (parts) {
      const a = findEntity(parts[0]);
      const b = findEntity(parts[1]);
      if (a && b && a.ref !== b.ref) return compare(a, b);
    }
  }
  const e = findEntity(question);
  if (!e) {
    return {
      understood: question,
      sections: [
        {
          heading: "No encontré esa estructura en el contenido local",
          lines: ["El tutor sólo responde con la información de las fichas y del modelo 3D incluidos en la aplicación.", ...NOT_FOUND_TIPS],
        },
      ],
      structureIds: [],
      sources: [],
      draft: false,
      notFound: true,
      suggestions: ["¿Qué es el fémur?", "¿Qué nervio inerva el deltoides?", "Compara tibia y peroné"],
    };
  }
  return describe(e, intent === "compare" ? "summary" : intent);
}

/** Texto plano de una respuesta (para copiar o como contexto del modelo local opcional). */
export function answerToText(a: TutorAnswer): string {
  return a.sections.map((s) => `${s.heading}\n${s.lines.map((l) => `- ${l}`).join("\n")}`).join("\n\n");
}
