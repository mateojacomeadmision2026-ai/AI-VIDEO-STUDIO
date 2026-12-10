import type { Clue, ClueKind, EditorialReview } from '@/engine/types';

export const REVIEW_PENDING: EditorialReview = {
  status: 'revision-pendiente',
  note: 'Caso ficticio redactado con fines educativos a partir de las referencias citadas. Pendiente de revisión por un comité médico independiente. No contiene datos de pacientes reales.',
  lastUpdated: '2026-12-10',
};

/** Atajo para declarar pistas: [id, etiqueta, tipo]. */
export function clues(list: [string, string, ClueKind][]): Clue[] {
  return list.map(([id, label, kind]) => ({ id, label, kind }));
}
