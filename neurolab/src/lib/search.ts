// Búsqueda local, insensible a acentos y mayúsculas, sobre fichas, lecciones, glosario, laboratorios y tutor.
import { fichas, glossary, lessons, tutorEntries, cases } from './content';
import { LABS } from './labs';

export function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ\s.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export type ResultType = 'ficha' | 'leccion' | 'glosario' | 'laboratorio' | 'tutor' | 'caso';

export interface SearchDoc {
  id: string;
  type: ResultType;
  title: string;
  subtitle: string;
  to: string;
  /** Campos con peso: título (alto), alias (medio), cuerpo (bajo). */
  title_n: string;
  alias_n: string;
  body_n: string;
}

export interface SearchResult {
  doc: SearchDoc;
  score: number;
}

let INDEX: SearchDoc[] | null = null;

export function buildIndex(): SearchDoc[] {
  const docs: SearchDoc[] = [];
  for (const f of fichas) {
    const alias = [f.nameLa ?? '', ...(f.synonyms ?? []), f.id, 'roman' in f ? `par ${(f as { roman: string }).roman}` : ''].join(' ');
    const body = [f.description, f.function ?? '', f.clinical ?? '', f.region].join(' ');
    docs.push({ id: f.id, type: 'ficha', title: f.nameEs, subtitle: f.region, to: `#/ficha/${f.id}`, title_n: norm(f.nameEs), alias_n: norm(alias), body_n: norm(body) });
  }
  for (const l of lessons) {
    docs.push({ id: l.id, type: 'leccion', title: l.title, subtitle: l.summary, to: `#/leccion/${l.id}`, title_n: norm(l.title), alias_n: norm(l.objectives.join(' ')), body_n: norm(l.sections.map((s) => s.heading + ' ' + s.body.join(' ')).join(' ')) });
  }
  for (const g of glossary) {
    docs.push({ id: 'g:' + g.term, type: 'glosario', title: g.term, subtitle: g.def, to: `#/glosario?t=${encodeURIComponent(g.term)}`, title_n: norm(g.term), alias_n: norm(g.la ?? ''), body_n: norm(g.def) });
  }
  for (const lab of LABS) {
    docs.push({ id: 'lab:' + lab.id, type: 'laboratorio', title: lab.title, subtitle: lab.summary, to: `#/lab/${lab.id}`, title_n: norm(lab.title), alias_n: norm(lab.keywords.join(' ')), body_n: norm(lab.summary) });
  }
  for (const t of tutorEntries) {
    docs.push({ id: t.id, type: 'tutor', title: t.q, subtitle: 'Tutor offline', to: `#/tutor?id=${t.id}`, title_n: norm(t.q), alias_n: norm(t.keywords.join(' ')), body_n: norm(t.answer) });
  }
  for (const c of cases) {
    docs.push({ id: c.id, type: 'caso', title: c.title, subtitle: 'Caso educativo', to: `#/caso/${c.id}`, title_n: norm(c.title), alias_n: '', body_n: norm(c.vignette) });
  }
  return docs;
}

function index(): SearchDoc[] {
  if (!INDEX) INDEX = buildIndex();
  return INDEX;
}

export function search(query: string, limit = 30, types?: ResultType[]): SearchResult[] {
  const q = norm(query);
  if (!q) return [];
  const terms = q.split(' ').filter((t) => t.length > 0);
  const out: SearchResult[] = [];
  for (const doc of index()) {
    if (types && !types.includes(doc.type)) continue;
    let score = 0;
    let allMatched = true;
    for (const t of terms) {
      let s = 0;
      if (doc.title_n === t) s += 30;
      if (doc.title_n.startsWith(t)) s += 12;
      if (new RegExp(`(^|\\s)${escapeRe(t)}`).test(doc.title_n)) s += 10;
      else if (doc.title_n.includes(t)) s += 6;
      if (new RegExp(`(^|\\s)${escapeRe(t)}(\\s|$)`).test(doc.alias_n)) s += 8;
      else if (doc.alias_n.includes(t)) s += 4;
      if (doc.body_n.includes(t)) s += 1;
      if (s === 0) allMatched = false;
      score += s;
    }
    if (doc.title_n === q) score += 40;
    if (allMatched && score > 0) out.push({ doc, score: score + (doc.type === 'ficha' ? 1 : 0) });
  }
  out.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title, 'es'));
  return out.slice(0, limit);
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
