import type { HistoricalEvent } from '@/domain/model/types';

export const ev = (e: Omit<HistoricalEvent, 'reviewedAt' | 'related'> & { related?: string[] }): HistoricalEvent => ({
  reviewedAt: '2026-12-08',
  related: [],
  ...e,
});
