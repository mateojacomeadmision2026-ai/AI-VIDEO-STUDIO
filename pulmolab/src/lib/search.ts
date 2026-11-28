import { FICHAS, GLOSARIO, LECCIONES, CASOS, TUTOR, CATEGORIA_LABEL, LAB_LABEL } from '../content';

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9/+ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export type SearchKind = 'ficha' | 'leccion' | 'glosario' | 'caso' | 'laboratorio' | 'tutor';

export interface SearchDoc {
  kind: SearchKind;
  id: string;
  title: string;
  subtitle: string;
  href: string;
  /** campo prioritario (nombre, sinónimos, latín) */
  primary: string;
  /** texto completo normalizado */
  body: string;
}

function doc(kind: SearchKind, id: string, title: string, subtitle: string, href: string, primary: string[], body: string[]): SearchDoc {
  return { kind, id, title, subtitle, href, primary: normalize(primary.join(' ')), body: normalize(body.join(' ')) };
}

let INDEX: SearchDoc[] | null = null;

export function buildIndex(): SearchDoc[] {
  if (INDEX) return INDEX;
  const docs: SearchDoc[] = [];
  for (const f of FICHAS) {
    docs.push(doc('ficha', f.id, f.nombre, `${CATEGORIA_LABEL[f.categoria]} · ${f.latin ?? ''}`, `#/ficha/${f.id}`,
      [f.nombre, f.latin ?? '', ...f.sinonimos, f.codigo ?? ''],
      [f.descripcion, f.funcion ?? '', f.clinica ?? '', ...(f.relaciones ?? [])]));
  }
  for (const l of LECCIONES) {
    docs.push(doc('leccion', l.id, l.titulo, 'Lección', `#/leccion/${l.id}`, [l.titulo],
      [...l.objetivos, ...l.secciones.flatMap((s) => [s.titulo, ...s.texto])]));
  }
  for (const g of GLOSARIO) {
    docs.push(doc('glosario', g.id, g.termino, 'Glosario', `#/glosario?t=${g.id}`, [g.termino], [g.definicion]));
  }
  for (const c of CASOS) {
    docs.push(doc('caso', c.id, c.titulo, `Caso · ${c.tema}`, `#/caso/${c.id}`, [c.titulo, c.tema], [c.presentacion]));
  }
  for (const [id, label] of Object.entries(LAB_LABEL)) {
    docs.push(doc('laboratorio', id, label, 'Laboratorio', `#/lab/${id}`, [label], []));
  }
  for (const t of TUTOR) {
    docs.push(doc('tutor', t.id, t.pregunta, 'Tutor', `#/tutor?q=${t.id}`, [t.pregunta, ...t.claves], [t.respuesta]));
  }
  INDEX = docs;
  return docs;
}

export interface SearchHit extends SearchDoc { score: number }

/** Búsqueda local, sin acentos, con prioridad para nombres, sinónimos y términos latinos. */
export function search(query: string, limit = 30, kinds?: SearchKind[]): SearchHit[] {
  const q = normalize(query);
  if (!q) return [];
  const terms = q.split(' ').filter(Boolean);
  const hits: SearchHit[] = [];
  for (const d of buildIndex()) {
    if (kinds && !kinds.includes(d.kind)) continue;
    let score = 0;
    let all = true;
    for (const t of terms) {
      const inPrimary = d.primary.includes(t);
      const inBody = d.body.includes(t);
      if (!inPrimary && !inBody) { all = false; break; }
      score += inPrimary ? 10 : 2;
      if (d.primary.startsWith(t)) score += 5;
      if (new RegExp(`(^| )${t.replace(/[+/]/g, '\\$&')}( |$)`).test(d.primary)) score += 4;
    }
    if (!all) continue;
    if (d.primary === q) score += 30;
    if (d.kind === 'ficha') score += 1;
    hits.push({ ...d, score });
  }
  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'es'));
  return hits.slice(0, limit);
}
