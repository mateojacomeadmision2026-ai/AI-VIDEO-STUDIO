/**
 * Motor de evaluaciones de CORPUS 3D.
 *
 * Todas las preguntas se construyen a partir de datos locales:
 *  - Catálogo BodyParts3D/FMA (nombre de cada malla y sistema corporal): preguntas de
 *    identificación en el modelo 3D, nombre de la estructura resaltada y sistema.
 *  - Fichas anatómicas (src/content/cards): preguntas sobre origen, inserción, inervación,
 *    función, etc. Sólo se usan fichas revisadas, salvo que el usuario active
 *    explícitamente las fichas en borrador; esas preguntas se marcan como tales.
 *
 * No hay texto aleatorio ni inventado: cada opción incorrecta es el valor real de otra
 * estructura y la respuesta correcta es el valor registrado en la ficha o en el catálogo.
 */
import { catalog } from "@/core/catalog";
import { REGION_LABEL, SYSTEMS, SYSTEM_BY_ID } from "@/core/labels";
import { normalize } from "@/core/search";
import type { RegionId, Structure, SystemId } from "@/core/types";
import { ALL_CARDS, cardFor, cardTitle, structuresOfCard } from "@/content";
import { SOURCES } from "@/content/sources";
import { FIELD_LABELS, KIND_LABEL, type Card } from "@/content/types";

export type Difficulty = 1 | 2 | 3;
export type QuestionKind = "mcq" | "tf" | "identify" | "name3d";
export type QuizMode = "mixed" | "identify" | "name3d" | "cards" | "review";

export interface Question {
  /** Identificador estable de la plantilla (para el historial). */
  id: string;
  kind: QuestionKind;
  prompt: string;
  /** Opciones (mcq / name3d) o ["Verdadero", "Falso"] (tf). */
  options: string[];
  /** Respuesta correcta: texto de la opción, o id de estructura en «identify». */
  answer: string;
  /** Identificación 3D: cualquier id de esta lista es correcto. */
  acceptIds?: string[];
  /** Estructura objetivo (se usa para repaso espaciado, foco de cámara y estadísticas). */
  structureId: string | null;
  explanation: string;
  /** Procedencia del dato evaluado. */
  source: string;
  /** Pregunta basada en una ficha en borrador (sin revisión docente). */
  draft: boolean;
  difficulty: Difficulty;
  system: SystemId;
}

export interface QuizConfig {
  mode: QuizMode;
  systems: SystemId[]; // vacío = todos
  regions: RegionId[]; // vacío = todas
  difficulty: Difficulty;
  /** Ajusta la dificultad según los aciertos consecutivos. */
  adaptive: boolean;
  count: number;
  /** Incluir preguntas generadas a partir de fichas aún no revisadas. */
  includeDraft: boolean;
}

export const DEFAULT_CONFIG: QuizConfig = {
  mode: "mixed",
  systems: [],
  regions: [],
  difficulty: 1,
  adaptive: true,
  count: 10,
  includeDraft: false,
};

export const MODE_LABEL: Record<QuizMode, string> = {
  mixed: "Mixto",
  identify: "Identificar en el modelo 3D",
  name3d: "Nombrar la estructura resaltada",
  cards: "Preguntas de las fichas",
  review: "Repaso (errores y repetición espaciada)",
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { 1: "Básico", 2: "Intermedio", 3: "Avanzado" };

const BP3D = "BodyParts3D 3.0 / FMA (nombre y sistema de la malla)";

// ─────────────────────────── Utilidades ───────────────────────────

export type Rng = () => number;

/** Generador pseudoaleatorio reproducible (mulberry32). */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const pick = <T,>(arr: T[], rng: Rng): T => arr[Math.floor(rng() * arr.length)];

/** Tamaño característico (m): mayor dimensión de la caja envolvente. */
export function structureSize(s: Structure): number {
  const [a, b] = s.bbox;
  return Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
}

/** Tamaño mínimo para preguntas 3D según la dificultad: lo pequeño es más difícil de encontrar. */
const MIN_SIZE: Record<Difficulty, number> = { 1: 0.06, 2: 0.025, 3: 0 };

/** Nombre → ids (algunas mallas comparten nombre, p. ej. varios cartílagos costales). */
const idsByName = new Map<string, string[]>();
for (const s of catalog.structures) {
  const k = normalize(s.nameEs);
  idsByName.set(k, [...(idsByName.get(k) ?? []), s.id]);
}
export const idsWithSameName = (s: Structure) => idsByName.get(normalize(s.nameEs)) ?? [s.id];

const stripSide = (name: string) => name.replace(/ (derech|izquierd)(o|a|os|as)$/, "");

/** Cita abreviada: primer autor y año, tomados de la referencia completa. */
export function shortCitation(id: string): string {
  const c = SOURCES[id]?.citation;
  if (!c) return id;
  const author = c.split(/[,.(]/)[0].trim().split(" ")[0];
  const year = c.match(/(19|20)\d\d/)?.[0];
  return year ? `${author} ${year}` : author;
}

function sourceLabel(card: Card): string {
  return card.sources.map((r) => shortCitation(r.id)).join("; ");
}

// ─────────────────────────── Ámbito ───────────────────────────

export function inScope(s: Structure, cfg: Pick<QuizConfig, "systems" | "regions">): boolean {
  if (cfg.systems.length && !cfg.systems.includes(s.system)) return false;
  if (cfg.regions.length && !cfg.regions.includes(s.region)) return false;
  return true;
}

export function scopeStructures(cfg: Pick<QuizConfig, "systems" | "regions">): Structure[] {
  return catalog.structures.filter((s) => inScope(s, cfg));
}

export function scopeCards(cfg: Pick<QuizConfig, "systems" | "regions" | "includeDraft">): Card[] {
  return ALL_CARDS.filter(
    (c) => (cfg.includeDraft || c.review === "reviewed") && structuresOfCard(c).some((s) => inScope(s, cfg)),
  );
}

// ─────────────────────────── Preguntas del catálogo ───────────────────────────

/** «Haz clic sobre X» en el visor. */
export function identifyQuestion(s: Structure, difficulty: Difficulty): Question {
  const accept = idsWithSameName(s);
  return {
    id: `identify:${s.id}`,
    kind: "identify",
    prompt: `Señala en el modelo: ${s.nameEs}`,
    options: [],
    answer: s.id,
    acceptIds: accept,
    structureId: s.id,
    explanation: `${s.nameEs} (${s.nameEn}) pertenece al sistema ${SYSTEM_BY_ID[s.system].label.toLowerCase()}, región: ${REGION_LABEL[s.region].toLowerCase()}.`,
    source: BP3D,
    draft: false,
    difficulty,
    system: s.system,
  };
}

/**
 * «¿Qué estructura está resaltada?». Distractores reales del catálogo:
 * básico → otras estructuras del mismo sistema; intermedio → misma región;
 * avanzado → incluye la contralateral y vecinas de la misma región y sistema.
 */
export function nameQuestion(s: Structure, difficulty: Difficulty, rng: Rng, pool = catalog.structures): Question | null {
  const correct = s.nameEs;
  const taken = new Set([normalize(correct)]);
  const distractors: string[] = [];
  const add = (cand: Structure[]) => {
    for (const c of shuffle(cand, rng)) {
      if (distractors.length >= 3) return;
      const k = normalize(c.nameEs);
      if (taken.has(k)) continue;
      taken.add(k);
      distractors.push(c.nameEs);
    }
  };
  if (difficulty === 3) {
    const cp = catalog.counterpart(s);
    if (cp) add([cp]);
    add(pool.filter((o) => o.system === s.system && o.region === s.region && o.id !== s.id));
  } else if (difficulty === 2) {
    add(pool.filter((o) => o.region === s.region && o.id !== s.id && o.baseEn !== s.baseEn));
  }
  add(pool.filter((o) => o.system === s.system && o.baseEn !== s.baseEn));
  add(catalog.structures.filter((o) => o.baseEn !== s.baseEn));
  if (distractors.length < 3) return null;
  return {
    id: `name3d:${s.id}`,
    kind: "name3d",
    prompt: "¿Qué estructura está resaltada en el modelo?",
    options: shuffle([correct, ...distractors], rng),
    answer: correct,
    structureId: s.id,
    explanation: `La estructura resaltada es ${correct} (${s.nameEn}), del sistema ${SYSTEM_BY_ID[s.system].label.toLowerCase()}.`,
    source: BP3D,
    draft: false,
    difficulty,
    system: s.system,
  };
}

/** «¿A qué sistema pertenece X?» (clasificación FMA usada por BodyParts3D). */
export function systemQuestion(s: Structure, rng: Rng): Question {
  const correct = SYSTEM_BY_ID[s.system].label;
  const others = shuffle(
    SYSTEMS.filter((x) => x.id !== s.system && !s.systems.includes(x.id) && x.id !== "integumentary"),
    rng,
  )
    .slice(0, 3)
    .map((x) => x.label);
  return {
    id: `system:${s.id}`,
    kind: "mcq",
    prompt: `¿A qué sistema corporal pertenece: ${s.nameEs}?`,
    options: shuffle([correct, ...others], rng),
    answer: correct,
    structureId: s.id,
    explanation: `${s.nameEs} se clasifica en el sistema ${correct.toLowerCase()}.`,
    source: BP3D,
    draft: false,
    difficulty: 1,
    system: s.system,
  };
}

// ─────────────────────────── Preguntas de las fichas ───────────────────────────

/** Campos evaluables por tipo de ficha (texto corto y discriminativo). */
export const QUIZ_FIELDS: Record<Card["kind"], string[]> = {
  muscle: ["origin", "insertion", "innervation", "action"],
  bone: ["classification", "location"],
  organ: ["location", "function"],
  nerve: ["functions"],
  brain: ["functions", "location"],
  vessel: ["origin", "territory"],
};

function fieldValue(c: Card, field: string): string | null {
  if (c.pending?.includes(field)) return null;
  const v = (c as unknown as Record<string, unknown>)[field];
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

/** Tipo de ficha comparable (nervio y encéfalo comparten funciones). */
const kindGroup = (k: Card["kind"]) => (k === "brain" ? "nerve" : k);

function representative(c: Card, cfg?: Pick<QuizConfig, "systems" | "regions">): Structure | undefined {
  const list = structuresOfCard(c);
  return (cfg && list.find((s) => inScope(s, cfg))) || list[0];
}

function regionOf(c: Card): RegionId | undefined {
  return structuresOfCard(c)[0]?.region;
}

/**
 * Pregunta de opción múltiple sobre un campo de una ficha.
 * direction "forward": «¿Cuál es la inervación de X?» → valores.
 * direction "reverse": «¿Qué músculo tiene esta inervación?» → nombres.
 * Los distractores son valores/nombres reales de otras fichas del mismo tipo con
 * un valor distinto; en dificultad alta se priorizan fichas de la misma región.
 */
export function cardFieldQuestion(
  c: Card,
  field: string,
  direction: "forward" | "reverse",
  difficulty: Difficulty,
  rng: Rng,
  cards: Card[] = ALL_CARDS,
): Question | null {
  const value = fieldValue(c, field);
  if (!value) return null;
  const title = cardTitle(c);
  const label = FIELD_LABELS[field] ?? field;
  const nv = normalize(value);
  const peers = cards.filter((o) => o !== c && kindGroup(o.kind) === kindGroup(c.kind));
  const region = regionOf(c);
  const ordered =
    difficulty >= 2
      ? [...shuffle(peers.filter((o) => regionOf(o) === region), rng), ...shuffle(peers.filter((o) => regionOf(o) !== region), rng)]
      : shuffle(peers, rng);

  const s = representative(c);
  const distractors: string[] = [];
  const taken = new Set<string>();
  if (direction === "forward") {
    taken.add(nv);
    for (const o of ordered) {
      const v = fieldValue(o, field);
      if (!v || taken.has(normalize(v))) continue;
      taken.add(normalize(v));
      distractors.push(v);
      if (distractors.length === 3) break;
    }
  } else {
    taken.add(normalize(title));
    for (const o of ordered) {
      const v = fieldValue(o, field);
      // la otra ficha no debe compartir el valor: la respuesta tiene que ser única
      if (!v || normalize(v) === nv) continue;
      const t = cardTitle(o);
      if (taken.has(normalize(t))) continue;
      taken.add(normalize(t));
      distractors.push(t);
      if (distractors.length === 3) break;
    }
  }
  if (distractors.length < 3 || !s) return null;
  const kindLabel = KIND_LABEL[c.kind].toLowerCase();
  const prompt =
    direction === "forward"
      ? `${label} — ${title}:`
      : `¿Qué ${c.kind === "brain" ? "estructura" : kindLabel} corresponde a esta descripción? (${label.toLowerCase()}) «${value}»`;
  const correct = direction === "forward" ? value : title;
  return {
    id: `card:${c.key}:${field}:${direction}`,
    kind: "mcq",
    prompt,
    options: shuffle([correct, ...distractors], rng),
    answer: correct,
    structureId: s.id,
    explanation: `${label} de ${title}: ${value}`,
    source: sourceLabel(c),
    draft: c.review !== "reviewed",
    difficulty,
    system: s.system,
  };
}

/** Verdadero/Falso: el enunciado falso usa el valor real de otra ficha del mismo tipo. */
export function cardTrueFalseQuestion(c: Card, field: string, difficulty: Difficulty, rng: Rng, cards: Card[] = ALL_CARDS): Question | null {
  const value = fieldValue(c, field);
  const s = representative(c);
  if (!value || !s) return null;
  const title = cardTitle(c);
  const label = FIELD_LABELS[field] ?? field;
  const truth = rng() < 0.5;
  let shown = value;
  if (!truth) {
    const nv = normalize(value);
    const others = shuffle(
      cards.filter((o) => o !== c && kindGroup(o.kind) === kindGroup(c.kind)),
      rng,
    )
      .map((o) => fieldValue(o, field))
      .filter((v): v is string => !!v && normalize(v) !== nv);
    if (!others.length) return null;
    shown = others[0];
  }
  return {
    id: `tf:${c.key}:${field}`,
    kind: "tf",
    prompt: `${label} de ${title}: «${shown}»`,
    options: ["Verdadero", "Falso"],
    answer: truth ? "Verdadero" : "Falso",
    structureId: s.id,
    explanation: truth ? `Correcto según la ficha: ${label.toLowerCase()} de ${title}: ${value}` : `Es falso. ${label} de ${title}: ${value}`,
    source: sourceLabel(c),
    draft: c.review !== "reviewed",
    difficulty,
    system: s.system,
  };
}

function cardQuestion(c: Card, difficulty: Difficulty, rng: Rng, cards: Card[]): Question | null {
  const fields = shuffle(QUIZ_FIELDS[c.kind] ?? [], rng);
  for (const f of fields) {
    const roll = rng();
    const q =
      difficulty === 1 && roll < 0.4
        ? cardTrueFalseQuestion(c, f, difficulty, rng, cards)
        : cardFieldQuestion(c, f, roll < 0.7 ? "forward" : "reverse", difficulty, rng, cards);
    if (q) return q;
  }
  return null;
}

// ─────────────────────────── Sesión ───────────────────────────

export interface Outcome {
  correct: boolean;
}

/**
 * Genera preguntas una a una para que la dificultad pueda adaptarse
 * a las respuestas (progresión: 3 aciertos seguidos suben un nivel, 2 fallos lo bajan).
 */
export class QuizSession {
  readonly cfg: QuizConfig;
  private rng: Rng;
  level: Difficulty;
  private streak = 0;
  private misses = 0;
  private used = new Set<string>();
  private usedTargets = new Set<string>();
  private reviewQueue: string[];
  readonly structures: Structure[];
  readonly cards: Card[];

  constructor(cfg: QuizConfig, opts: { seed?: number; reviewIds?: string[] } = {}) {
    this.cfg = cfg;
    this.rng = seededRng(opts.seed ?? Date.now());
    this.level = cfg.difficulty;
    this.structures = scopeStructures(cfg);
    this.cards = scopeCards(cfg);
    this.reviewQueue = (opts.reviewIds ?? []).filter((id) => catalog.byId.has(id));
  }

  /** ¿Hay material para este modo y ámbito? */
  get available(): boolean {
    if (this.cfg.mode === "cards") return this.cards.length >= 4;
    if (this.cfg.mode === "review") return this.reviewQueue.length > 0;
    return this.structures.length >= 4;
  }

  report(o: Outcome) {
    if (!this.cfg.adaptive) return;
    if (o.correct) {
      this.streak++;
      this.misses = 0;
      if (this.streak >= 3 && this.level < 3) {
        this.level = (this.level + 1) as Difficulty;
        this.streak = 0;
      }
    } else {
      this.misses++;
      this.streak = 0;
      if (this.misses >= 2 && this.level > 1) {
        this.level = (this.level - 1) as Difficulty;
        this.misses = 0;
      }
    }
  }

  next(): Question | null {
    for (let tries = 0; tries < 60; tries++) {
      const q = this.generate();
      if (!q) continue;
      if (this.used.has(q.id) || (q.structureId && this.usedTargets.has(q.structureId) && tries < 40)) continue;
      this.used.add(q.id);
      if (q.structureId) this.usedTargets.add(q.structureId);
      return q;
    }
    return null;
  }

  private sized(): Structure[] {
    const min = MIN_SIZE[this.level];
    const list = this.structures.filter((s) => structureSize(s) >= min && s.system !== "integumentary");
    return list.length >= 4 ? list : this.structures.filter((s) => s.system !== "integumentary");
  }

  private generate(): Question | null {
    const rng = this.rng;
    const mode = this.cfg.mode;
    if (mode === "review") return this.reviewNext();
    if (mode === "identify") return identifyQuestion(pick(this.sized(), rng), this.level);
    if (mode === "name3d") return nameQuestion(pick(this.sized(), rng), this.level, rng, this.structures);
    if (mode === "cards") return this.cards.length ? cardQuestion(pick(this.cards, rng), this.level, rng, this.cards) : null;
    // mixto
    const r = rng();
    if (this.cards.length >= 4 && r < 0.45) return cardQuestion(pick(this.cards, rng), this.level, rng, this.cards);
    const s = pick(this.sized(), rng);
    if (r < 0.7) return identifyQuestion(s, this.level);
    if (r < 0.92 || this.level > 1) return nameQuestion(s, this.level, rng, this.structures);
    return systemQuestion(s, rng);
  }

  /** Repaso: estructuras pendientes (errores o repetición espaciada vencida). */
  private reviewNext(): Question | null {
    const id = this.reviewQueue.shift();
    if (!id) return null;
    this.reviewQueue.push(id); // si no se genera, vuelve a la cola
    const s = catalog.byId.get(id)!;
    const card = cardFor(s);
    const rng = this.rng;
    let q: Question | null = null;
    if (card && (this.cfg.includeDraft || card.review === "reviewed") && rng() < 0.5) q = cardQuestion(card, this.level, rng, ALL_CARDS);
    if (!q) q = rng() < 0.5 ? identifyQuestion(s, this.level) : nameQuestion(s, this.level, rng);
    if (q) this.reviewQueue = this.reviewQueue.filter((x) => x !== id);
    return q;
  }
}

/** Comprueba una respuesta. En «identify», `given` es el id de la estructura señalada. */
export function checkAnswer(q: Question, given: string): { correct: boolean; note?: string } {
  if (q.kind === "identify") {
    if (q.acceptIds?.includes(given)) return { correct: true };
    const target = catalog.get(q.structureId);
    const g = catalog.get(given);
    if (target && g && g.baseEn === target.baseEn) return { correct: false, note: "Has señalado la estructura del lado contrario." };
    return { correct: false, note: g ? `Has señalado: ${g.nameEs}.` : undefined };
  }
  return { correct: normalize(given) === normalize(q.answer) };
}

export { stripSide };
