import { idbAll, idbSet, idbClear, type StoreName } from './db';

export const BACKUP_SCHEMA = 1;
const USER_STORES: StoreName[] = ['kv', 'notes', 'favorites', 'srs', 'quiz', 'lessons'];

export interface Backup {
  app: 'myolab'; schema: number; exportedAt: string; appVersion: string;
  data: Partial<Record<StoreName, Record<string, unknown>>>;
}

export async function makeBackup(appVersion: string): Promise<Backup> {
  const data: Backup['data'] = {};
  for (const s of USER_STORES) data[s] = await idbAll(s);
  return { app: 'myolab', schema: BACKUP_SCHEMA, exportedAt: new Date().toISOString(), appVersion, data };
}

export function validateBackup(x: unknown): { ok: true; backup: Backup } | { ok: false; error: string } {
  if (!x || typeof x !== 'object') return { ok: false, error: 'El archivo no contiene un objeto JSON.' };
  const b = x as Partial<Backup>;
  if (b.app !== 'myolab') return { ok: false, error: 'El archivo no es un respaldo de MyoLab.' };
  if (typeof b.schema !== 'number' || b.schema > BACKUP_SCHEMA) return { ok: false, error: `Versión de respaldo no compatible (${String(b.schema)}).` };
  if (!b.data || typeof b.data !== 'object') return { ok: false, error: 'Falta la sección «data».' };
  for (const [k, v] of Object.entries(b.data)) {
    if (!USER_STORES.includes(k as StoreName)) return { ok: false, error: `Almacén desconocido: ${k}` };
    if (!v || typeof v !== 'object' || Array.isArray(v)) return { ok: false, error: `Formato inválido en ${k}` };
  }
  return { ok: true, backup: b as Backup };
}

export async function restoreBackup(b: Backup, mode: 'merge' | 'replace'): Promise<number> {
  let n = 0;
  for (const s of USER_STORES) {
    const rec = b.data[s];
    if (!rec) continue;
    if (mode === 'replace') await idbClear(s);
    for (const [k, v] of Object.entries(rec)) { await idbSet(s, k, v); n++; }
  }
  return n;
}

export function downloadJSON(obj: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
