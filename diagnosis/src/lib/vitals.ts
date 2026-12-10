import type { VitalKey, Vitals } from '@/engine/types';

export const VITAL_LABEL: Record<VitalKey, { short: string; long: string; unit: string }> = {
  hr: { short: 'FC', long: 'Frecuencia cardíaca', unit: 'lpm' },
  rr: { short: 'FR', long: 'Frecuencia respiratoria', unit: 'rpm' },
  sbp: { short: 'PAS', long: 'Presión arterial sistólica', unit: 'mmHg' },
  dbp: { short: 'PAD', long: 'Presión arterial diastólica', unit: 'mmHg' },
  temp: { short: 'T', long: 'Temperatura', unit: '°C' },
  spo2: { short: 'SpO₂', long: 'Saturación de oxígeno', unit: '%' },
  gcs: { short: 'GCS', long: 'Escala de coma de Glasgow', unit: '/15' },
};

/**
 * Rangos orientativos por edad. Los valores pediátricos son aproximados y varían según la fuente:
 * se usan solo para colorear el monitor del simulador.
 */
export function vitalRange(key: VitalKey, ageYears: number): [number, number] {
  const infant = ageYears < 1;
  const child = ageYears >= 1 && ageYears < 12;
  switch (key) {
    case 'hr': return infant ? [100, 160] : child ? [70, 130] : [60, 100];
    case 'rr': return infant ? [30, 55] : child ? [18, 30] : [12, 20];
    case 'sbp': return infant ? [70, 100] : child ? [85, 115] : [90, 139];
    case 'dbp': return infant ? [35, 65] : [50, 89];
    case 'temp': return [36, 37.9];
    case 'spo2': return [94, 100];
    case 'gcs': return [15, 15];
  }
}

export type VitalStatus = 'normal' | 'alterado' | 'critico';

export function vitalStatus(key: VitalKey, v: number, ageYears: number): VitalStatus {
  const [lo, hi] = vitalRange(key, ageYears);
  if (v >= lo && v <= hi) return 'normal';
  const span = hi - lo || 1;
  const far = key === 'spo2' ? v < 90 : key === 'gcs' ? v <= 8 : key === 'temp' ? v < 35 || v > 39.5 : v < lo - span * 0.4 || v > hi + span * 0.5;
  return far ? 'critico' : 'alterado';
}

export function ageInYears(p: { age: number; ageUnit?: 'años' | 'meses' }): number {
  return p.ageUnit === 'meses' ? p.age / 12 : p.age;
}

export function formatVital(key: VitalKey, v: Vitals): string {
  if (key === 'sbp') return `${v.sbp}/${v.dbp}`;
  if (key === 'temp') return v.temp.toFixed(1).replace('.', ',');
  return String(v[key]);
}
