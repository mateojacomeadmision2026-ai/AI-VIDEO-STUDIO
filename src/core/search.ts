import type { Structure } from "./types";

/** Normaliza para búsqueda: minúsculas, sin tildes ni signos. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface SearchDoc {
  id: string;
  /** Textos indexados con su peso. */
  fields: { text: string; weight: number }[];
}

export interface SearchHit {
  id: string;
  score: number;
}

/**
 * Índice de búsqueda local (sin red): puntúa coincidencias exactas, por prefijo
 * de palabra y por subcadena en nombres en español, inglés, latín y sinónimos.
 */
export class SearchIndex {
  private docs: { id: string; fields: { norm: string; words: string[]; weight: number }[] }[];

  constructor(docs: SearchDoc[]) {
    this.docs = docs.map((d) => ({
      id: d.id,
      fields: d.fields
        .filter((f) => f.text)
        .map((f) => {
          const norm = normalize(f.text);
          return { norm, words: norm.split(" "), weight: f.weight };
        }),
    }));
  }

  search(query: string, limit = 30): SearchHit[] {
    const q = normalize(query);
    if (!q) return [];
    const terms = q.split(" ");
    const hits: SearchHit[] = [];
    for (const d of this.docs) {
      let best = 0;
      for (const f of d.fields) {
        let s = 0;
        if (f.norm === q) s = 100;
        else if (f.norm.startsWith(q)) s = 70;
        else {
          // todas las palabras de la consulta deben aparecer (prefijo de palabra o subcadena)
          let all = true;
          let partial = 0;
          for (const t of terms) {
            if (f.words.some((w) => w.startsWith(t))) partial += 12;
            else if (f.norm.includes(t)) partial += 6;
            else {
              all = false;
              break;
            }
          }
          if (all) s = 20 + partial;
        }
        if (s) best = Math.max(best, s * f.weight - f.norm.length * 0.05);
      }
      if (best > 0) hits.push({ id: d.id, score: best });
    }
    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, limit);
  }
}

export function structureDocs(list: Structure[], extra?: (s: Structure) => string[]): SearchDoc[] {
  return list.map((s) => ({
    id: s.id,
    fields: [
      { text: s.nameEs, weight: 1 },
      { text: s.nameEn, weight: 0.85 },
      { text: s.id, weight: 0.6 },
      ...(extra ? extra(s).map((t) => ({ text: t, weight: 0.8 })) : []),
    ],
  }));
}
