import type { Civilization } from '@/domain/model/types';

export const REVIEWED = '2026-12-08';
export const civ = (c: Omit<Civilization, 'reviewedAt'>): Civilization => ({ reviewedAt: REVIEWED, ...c });
