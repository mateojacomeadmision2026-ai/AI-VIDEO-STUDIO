import type { InstrumentModelKind } from '@/educational-content/instruments';

/** Longitud aproximada (cm) para encuadrar cada modelo. */
export const MODEL_LENGTH: Record<InstrumentModelKind, number> = {
  scalpel: 13.7, needleHolder: 15, forcepsSmooth: 15, forcepsToothed: 12.5, kelly: 14, mosquito: 12.5,
  mayoScissors: 15, metzenbaum: 18, farabeuf: 12, needle: 7,
};
