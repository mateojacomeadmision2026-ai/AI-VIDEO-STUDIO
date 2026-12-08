import type { Civilization } from '@/domain/model/types';
import { ANCIENT_CIVILIZATIONS } from './ancient';
import { WORLD_CIVILIZATIONS } from './worlds';
import { AMERICAS_CIVILIZATIONS } from './americas';

export const CIVILIZATIONS: Civilization[] = [
  ...ANCIENT_CIVILIZATIONS,
  ...WORLD_CIVILIZATIONS,
  ...AMERICAS_CIVILIZATIONS,
];
