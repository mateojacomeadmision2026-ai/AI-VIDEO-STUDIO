import { muscles, glossary, lessons, nerves, regions, cases } from '../data';
import { norm } from './text';

export interface Hit { kind: 'músculo' | 'glosario' | 'lección' | 'nervio' | 'región' | 'caso'; id: string; title: string; subtitle: string; href: string; score: number }

interface Doc { kind: Hit['kind']; id: string; title: string; subtitle: string; href: string; fields: { text: string; w: number }[] }

let index: Doc[] | null = null;
function build(): Doc[] {
  const docs: Doc[] = [];
  for (const m of muscles) docs.push({ kind: 'músculo', id: m.id, title: m.es, subtitle: `${m.la} · ${m.group}`, href: `/musculo/${m.id}`,
    fields: [{ text: m.es, w: 10 }, { text: m.la, w: 8 }, { text: m.syn.join(' '), w: 6 }, { text: m.group + ' ' + m.region, w: 2 }, { text: m.o + ' ' + m.i, w: 1 }, { text: (m.parts ?? []).map((p) => p.es + ' ' + (p.la ?? '')).join(' '), w: 3 }] });
  for (const g of glossary) docs.push({ kind: 'glosario', id: g.id, title: g.term, subtitle: g.def.slice(0, 90) + (g.def.length > 90 ? '…' : ''), href: `/glosario?t=${g.id}`, fields: [{ text: g.term, w: 10 }, { text: g.la ?? '', w: 6 }, { text: g.def, w: 1 }] });
  for (const l of lessons) docs.push({ kind: 'lección', id: l.id, title: l.title, subtitle: `${l.topic} · ${l.summary}`, href: `/lecciones/${l.id}`, fields: [{ text: l.title, w: 8 }, { text: l.topic + ' ' + l.summary, w: 3 }, { text: l.sections.map((s) => s.h + ' ' + s.p.join(' ')).join(' '), w: 1 }] });
  for (const n of nerves) docs.push({ kind: 'nervio', id: n.id, title: n.es, subtitle: `${n.la}${n.roots.length ? ' · ' + n.roots.join(', ') : ''}`, href: `/labs/inervacion?n=${n.id}`, fields: [{ text: n.es, w: 9 }, { text: n.la, w: 6 }] });
  for (const r of regions) docs.push({ kind: 'región', id: r.id, title: r.es, subtitle: r.desc, href: `/atlas/${r.id}`, fields: [{ text: r.es, w: 9 }, { text: r.groups.join(' '), w: 3 }] });
  for (const c of cases) docs.push({ kind: 'caso', id: c.id, title: c.title, subtitle: 'Caso educativo', href: `/repaso/casos?c=${c.id}`, fields: [{ text: c.title, w: 6 }, { text: c.vignette, w: 1 }] });
  return docs.map((d) => ({ ...d, fields: d.fields.map((f) => ({ ...f, text: norm(f.text) })) }));
}

export function search(q: string, limit = 30): Hit[] {
  const nq = norm(q);
  if (nq.length < 2) return [];
  index ??= build();
  const terms = nq.split(' ').filter(Boolean);
  const hits: Hit[] = [];
  for (const d of index) {
    let score = 0; let all = true;
    for (const t of terms) {
      let best = 0;
      for (const f of d.fields) {
        if (!f.text) continue;
        const words = f.text.split(' ');
        if (words.includes(t)) best = Math.max(best, f.w * 3);
        else if (words.some((w) => w.startsWith(t))) best = Math.max(best, f.w * 2);
        else if (t.length >= 3 && f.text.includes(t)) best = Math.max(best, f.w);
      }
      if (!best) { all = false; break; }
      score += best;
    }
    if (all && score > 0) {
      if (norm(d.title) === nq) score += 50;
      else if (norm(d.title).startsWith(nq)) score += 20;
      hits.push({ kind: d.kind, id: d.id, title: d.title, subtitle: d.subtitle, href: d.href, score });
    }
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'es')).slice(0, limit);
}
