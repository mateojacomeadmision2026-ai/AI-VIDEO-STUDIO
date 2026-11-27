// Exportación/importación de progreso, notas, favoritos, repetición espaciada y ajustes.
import { STORES, clear, getAll, putMany, type StoreName } from './db';

export const BACKUP_SCHEMA = 1;

export interface Backup {
  app: 'neurolab';
  schema: number;
  appVersion: string;
  exportedAt: string;
  data: Record<StoreName, unknown[]>;
}

export async function exportBackup(appVersion: string): Promise<Backup> {
  const data = {} as Record<StoreName, unknown[]>;
  for (const s of STORES) data[s] = await getAll(s);
  return { app: 'neurolab', schema: BACKUP_SCHEMA, appVersion, exportedAt: new Date().toISOString(), data };
}

export class BackupError extends Error {}

export function validateBackup(raw: unknown): Backup {
  if (!raw || typeof raw !== 'object') throw new BackupError('El archivo no contiene un objeto JSON.');
  const b = raw as Partial<Backup>;
  if (b.app !== 'neurolab') throw new BackupError('El archivo no es una copia de seguridad de NeuroLab.');
  if (typeof b.schema !== 'number' || b.schema > BACKUP_SCHEMA) throw new BackupError('Versión de copia no compatible.');
  if (!b.data || typeof b.data !== 'object') throw new BackupError('Faltan los datos.');
  for (const s of STORES) {
    const arr = (b.data as Record<string, unknown>)[s];
    if (arr === undefined) continue;
    if (!Array.isArray(arr)) throw new BackupError(`La sección «${s}» no es una lista.`);
    for (const item of arr) {
      if (!item || typeof item !== 'object') throw new BackupError(`Elemento no válido en «${s}».`);
      const key = s === 'settings' ? (item as { key?: unknown }).key : (item as { id?: unknown }).id;
      if (typeof key !== 'string' || !key) throw new BackupError(`Elemento sin identificador en «${s}».`);
    }
  }
  return b as Backup;
}

export interface ImportSummary {
  counts: Record<StoreName, number>;
}

export async function importBackup(raw: unknown, mode: 'merge' | 'replace' = 'merge'): Promise<ImportSummary> {
  const b = validateBackup(raw);
  const counts = {} as Record<StoreName, number>;
  for (const s of STORES) {
    const arr = ((b.data as Record<string, unknown[]>)[s] ?? []) as never[];
    if (mode === 'replace') await clear(s);
    if (arr.length) await putMany(s, arr);
    counts[s] = arr.length;
  }
  return { counts };
}

export function downloadJson(obj: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
