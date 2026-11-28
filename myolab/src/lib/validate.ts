import type { Muscle, Joint, Nerve, Region, Source } from '../data/types';

export interface Issue {
  target: string;
  check: string;
  severity: 'error' | 'warning';
  message: string;
}

export interface Catalog {
  muscles: Muscle[]; joints: Joint[]; nerves: Nerve[]; regions: Region[]; sources: Source[];
  opposites: Record<string, string>;
}

const LATIN_OK = /^(Musculus|Musculi|Platysma|Diaphragma)\b/;

function allActions(m: Muscle) { return [...m.a1, ...m.a2]; }

/** Valida la coherencia interna de una ficha muscular (origen/inserción, lado, nervio, acciones, relaciones). */
export function validateMuscle(m: Muscle, cat: Catalog): Issue[] {
  const out: Issue[] = [];
  const err = (check: string, message: string) => out.push({ target: m.id, check, severity: 'error', message });
  const warn = (check: string, message: string) => out.push({ target: m.id, check, severity: 'warning', message });
  const muscleIds = new Set(cat.muscles.map((x) => x.id));
  const nerveIds = new Set(cat.nerves.map((x) => x.id));
  const region = cat.regions.find((r) => r.id === m.region);

  for (const f of ['id', 'es', 'la', 'region', 'group', 'layer', 'side', 'o', 'i', 'desc'] as const) {
    if (!m[f] || String(m[f]).trim() === '') err('campos', `Campo obligatorio vacío: ${f}`);
  }
  if (!/^[a-z0-9-]+$/.test(m.id)) err('id', 'El ID debe ser ASCII en minúsculas con guiones');
  if (!LATIN_OK.test(m.la)) warn('latín', `Nombre latino con formato no habitual: «${m.la}»`);

  // Origen / inserción
  if (m.o.trim().toLowerCase() === m.i.trim().toLowerCase()) err('origen-inserción', 'Origen e inserción idénticos');
  for (const p of m.parts ?? []) {
    if (!p.o || !p.i) err('origen-inserción', `Porción ${p.id} sin origen o inserción`);
    if (p.o && p.i && p.o.trim().toLowerCase() === p.i.trim().toLowerCase()) err('origen-inserción', `Porción ${p.id}: origen e inserción idénticos`);
    for (const n of p.n ?? []) {
      if (!nerveIds.has(n)) err('nervio', `Porción ${p.id}: nervio desconocido ${n}`);
      if (!m.n.includes(n)) err('nervio', `Porción ${p.id}: el nervio ${n} no figura en la ficha principal`);
    }
  }
  const partIds = (m.parts ?? []).map((p) => p.id);
  if (new Set(partIds).size !== partIds.length) err('porciones', 'IDs de porción duplicados');

  // Lado
  if (m.side !== 'par' && m.side !== 'impar') err('lado', `Lado inválido: ${m.side}`);

  // Región y capa
  if (!region) err('región', `Región desconocida: ${m.region}`);
  else if (!region.groups.includes(m.group)) err('región', `Grupo «${m.group}» no definido en la región ${region.id}`);
  if (!['superficial', 'intermedio', 'profundo'].includes(m.layer)) err('plano', `Plano inválido: ${m.layer}`);

  // Nervio
  if (!m.n.length) err('nervio', 'Sin nervio');
  for (const n of m.n) if (!nerveIds.has(n)) err('nervio', `Nervio desconocido: ${n}`);
  if (m.n.length > 1 && !m.nNote && !(m.parts ?? []).some((p) => p.n?.length)) warn('nervio', 'Inervación múltiple sin nota explicativa');

  // Acciones
  if (!m.a1.length && !m.aText.length) err('acción', 'Sin acción principal');
  for (const a of allActions(m)) {
    const [jid, mid] = a.split(':');
    const j = cat.joints.find((x) => x.id === jid);
    if (!j) { err('acción', `Articulación desconocida en «${a}»`); continue; }
    if (!j.movements.some((mv) => mv.id === mid)) err('acción', `Movimiento «${mid}» no existe en ${jid}`);
  }
  const dup = m.a1.filter((a) => m.a2.includes(a));
  if (dup.length) err('acción', `Acción simultáneamente primaria y secundaria: ${dup.join(', ')}`);
  for (const a of m.a1) {
    const [jid, mid] = a.split(':');
    const opp = cat.opposites[mid];
    if (opp && m.a1.includes(`${jid}:${opp}`)) err('acción', `Acciones primarias opuestas en la misma articulación: ${a}`);
  }

  // Relaciones funcionales
  for (const [kind, list] of [['sinergista', m.synergists], ['antagonista', m.antagonists]] as const) {
    for (const id of list) {
      if (id === m.id) err(kind, 'Se referencia a sí mismo');
      if (!muscleIds.has(id)) { err(kind, `Músculo inexistente: ${id}`); continue; }
      const other = cat.muscles.find((x) => x.id === id)!;
      const mine = allActions(m); const theirs = allActions(other);
      if (!mine.length || !theirs.length) {
        warn(kind, `Relación con ${id} es funcional/no articular: no verificable automáticamente`);
        continue;
      }
      if (kind === 'sinergista') {
        if (!mine.some((a) => theirs.includes(a))) err(kind, `Sinergista ${id} no comparte ningún movimiento`);
      } else {
        const ok = mine.some((a) => {
          const [jid, mid] = a.split(':');
          const opp = cat.opposites[mid];
          return opp && theirs.includes(`${jid}:${opp}`);
        });
        if (!ok) err(kind, `Antagonista ${id} no tiene un movimiento opuesto en la misma articulación`);
      }
    }
  }

  // Fuentes y estado
  if (!m.src.length) err('fuentes', 'Sin fuentes de referencia');
  for (const s of m.src) if (!cat.sources.some((x) => x.id === s)) err('fuentes', `Fuente desconocida: ${s}`);
  if (m.review === 'revisado-experto') warn('revisión', 'Marcado como revisado por experto: confirmar registro de revisión');
  return out;
}

export function validateJoints(cat: Catalog): Issue[] {
  const out: Issue[] = [];
  for (const j of cat.joints) {
    for (const mv of j.movements) {
      if (!mv.anim) continue;
      const lim = j.limits[mv.anim.view];
      if (!lim) { out.push({ target: `${j.id}:${mv.id}`, check: 'articulación', severity: 'error', message: `Sin límites para la vista ${mv.anim.view}` }); continue; }
      for (const v of [mv.anim.from, mv.anim.to]) {
        if (v < lim[0] || v > lim[1]) out.push({ target: `${j.id}:${mv.id}`, check: 'articulación', severity: 'error', message: `Ángulo ${v}° fuera de los límites [${lim[0]}, ${lim[1]}]` });
      }
      if (mv.anim.from === mv.anim.to) out.push({ target: `${j.id}:${mv.id}`, check: 'articulación', severity: 'error', message: 'Animación sin desplazamiento' });
    }
    if (j.kind !== 'funcion') {
      for (const mv of j.movements) {
        const prime = cat.muscles.filter((m) => m.a1.includes(`${j.id}:${mv.id}`));
        if (!prime.length) out.push({ target: `${j.id}:${mv.id}`, check: 'cobertura', severity: 'warning', message: 'Ningún agonista principal registrado' });
      }
    }
  }
  for (const [k, v] of Object.entries(cat.opposites)) {
    if (cat.opposites[v] !== k) out.push({ target: k, check: 'opuestos', severity: 'error', message: `Opuesto no simétrico: ${k} → ${v}` });
  }
  return out;
}

export function validateAll(cat: Catalog): Issue[] {
  const out: Issue[] = [];
  const ids = new Set<string>();
  for (const m of cat.muscles) {
    if (ids.has(m.id)) out.push({ target: m.id, check: 'id', severity: 'error', message: 'ID duplicado' });
    ids.add(m.id);
    out.push(...validateMuscle(m, cat));
  }
  out.push(...validateJoints(cat));
  return out;
}
