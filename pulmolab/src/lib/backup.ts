import { entries, replaceAll, STORES, type StoreName } from './db';

export const BACKUP_FORMAT = 'pulmolab-backup';
export const BACKUP_VERSION = 1;

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: number;
  appVersion: string;
  exportedAt: string;
  data: Record<StoreName, [string, unknown][]>;
}

export async function createBackup(appVersion: string): Promise<Backup> {
  const data = {} as Record<StoreName, [string, unknown][]>;
  for (const s of STORES) data[s] = await entries(s);
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, appVersion, exportedAt: new Date().toISOString(), data };
}

export class BackupError extends Error {}

/** Valida estructura sin confiar en el contenido del archivo. */
export function validateBackup(raw: unknown): Backup {
  if (!raw || typeof raw !== 'object') throw new BackupError('El archivo no contiene un objeto JSON.');
  const b = raw as Partial<Backup>;
  if (b.format !== BACKUP_FORMAT) throw new BackupError('No es una copia de seguridad de PulmoLab.');
  if (typeof b.version !== 'number' || b.version > BACKUP_VERSION) throw new BackupError('Versión de copia no compatible.');
  if (!b.data || typeof b.data !== 'object') throw new BackupError('Falta la sección de datos.');
  const data = {} as Record<StoreName, [string, unknown][]>;
  for (const s of STORES) {
    const rows = (b.data as Record<string, unknown>)[s] ?? [];
    if (!Array.isArray(rows)) throw new BackupError(`Sección «${s}» inválida.`);
    data[s] = rows.map((r, i) => {
      if (!Array.isArray(r) || r.length !== 2 || typeof r[0] !== 'string') throw new BackupError(`Entrada ${i} de «${s}» inválida.`);
      if (s === 'notes' && typeof r[1] !== 'string') throw new BackupError(`La nota «${r[0]}» no es texto.`);
      if (typeof r[0] === 'string' && r[0].length > 200) throw new BackupError('Clave demasiado larga.');
      return [r[0], r[1]] as [string, unknown];
    });
  }
  return { format: BACKUP_FORMAT, version: b.version, appVersion: String(b.appVersion ?? '?'), exportedAt: String(b.exportedAt ?? ''), data };
}

export async function restoreBackup(raw: unknown): Promise<{ counts: Record<StoreName, number> }> {
  const b = validateBackup(raw);
  await replaceAll(b.data);
  const counts = {} as Record<StoreName, number>;
  for (const s of STORES) counts[s] = b.data[s].length;
  return { counts };
}

export function downloadJSON(obj: unknown, filename: string): void {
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
