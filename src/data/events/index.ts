import type { HistoricalEvent } from '@/domain/model/types';
import { ANCIENT_EVENTS } from './ancient';
import { MEDIEVAL_EVENTS } from './medieval';
import { MODERN_EVENTS } from './modern';

export const EVENTS: HistoricalEvent[] = [...ANCIENT_EVENTS, ...MEDIEVAL_EVENTS, ...MODERN_EVENTS];
