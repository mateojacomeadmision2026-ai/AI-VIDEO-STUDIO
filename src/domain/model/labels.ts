import type { Certainty, Difficulty, EntityType, EventCategory, RegionId } from './types';

export const REGION_LABELS: Record<RegionId, string> = {
  africa: 'África',
  europa: 'Europa',
  'oriente-medio': 'Oriente Medio',
  'asia-central': 'Asia central',
  'asia-sur': 'Asia del Sur',
  'asia-este': 'Asia oriental',
  'sudeste-asiatico': 'Sudeste asiático',
  oceania: 'Oceanía',
  'america-norte': 'América del Norte',
  mesoamerica: 'Mesoamérica',
  caribe: 'Caribe',
  'america-sur': 'América del Sur',
};

/** Agrupación por grandes áreas para el modo comparación. */
export const MACRO_REGIONS: { id: string; label: string; regions: RegionId[] }[] = [
  { id: 'americas', label: 'América', regions: ['america-norte', 'mesoamerica', 'caribe', 'america-sur'] },
  { id: 'europa', label: 'Europa', regions: ['europa'] },
  { id: 'africa', label: 'África', regions: ['africa'] },
  { id: 'oriente-medio', label: 'Oriente Medio', regions: ['oriente-medio'] },
  { id: 'asia', label: 'Asia', regions: ['asia-central', 'asia-sur', 'asia-este', 'sudeste-asiatico'] },
  { id: 'oceania', label: 'Oceanía', regions: ['oceania'] },
];

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  politica: 'Política',
  sociedad: 'Sociedad',
  ciencia: 'Ciencia',
  cultura: 'Cultura',
  religion: 'Religión',
  economia: 'Economía',
  exploracion: 'Exploración',
  guerra: 'Guerras y conflictos',
  tecnologia: 'Tecnología',
  ambiente: 'Transformaciones ambientales',
};

/** Colores accesibles por categoría (contraste suficiente en ambos modos sobre el mapa). */
export const CATEGORY_COLORS: Record<EventCategory, string> = {
  politica: '#5b8def',
  sociedad: '#36b3a8',
  ciencia: '#8e7cf0',
  cultura: '#e08bd0',
  religion: '#d9a441',
  economia: '#62b85c',
  exploracion: '#2fb0e0',
  guerra: '#e2574c',
  tecnologia: '#a0a7b8',
  ambiente: '#7fbf3f',
};

export const CERTAINTY_LABELS: Record<Certainty, string> = {
  confirmado: 'Confirmado',
  aproximado: 'Aproximado',
  debatido: 'Debatido',
  desconocido: 'Desconocido',
};

export const CERTAINTY_DESCRIPTIONS: Record<Certainty, string> = {
  confirmado: 'Respaldado por fuentes fiables y concordantes.',
  aproximado: 'Reconstrucción basada en evidencia incompleta; fechas o lugares aproximados.',
  debatido: 'Existen interpretaciones historiográficas distintas.',
  desconocido: 'No hay datos suficientes para afirmarlo.',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facil: 'Inicial',
  medio: 'Intermedio',
  dificil: 'Avanzado',
};

export const ENTITY_LABELS: Record<EntityType, string> = {
  event: 'Acontecimiento',
  civilization: 'Civilización',
  person: 'Personaje',
  place: 'Lugar',
  route: 'Ruta',
  source: 'Fuente',
  period: 'Periodo',
};

export const ENTITY_PATHS: Record<EntityType, string> = {
  event: '/acontecimientos',
  civilization: '/civilizaciones',
  person: '/personajes',
  place: '/lugares',
  route: '/atlas',
  source: '/fuentes',
  period: '/cronologia',
};

export function entityPath(type: EntityType, id: string): string {
  if (type === 'route') return `/atlas?ruta=${encodeURIComponent(id)}`;
  if (type === 'source') return `/fuentes#${encodeURIComponent(id)}`;
  if (type === 'period') return `/cronologia`;
  return `${ENTITY_PATHS[type]}/${encodeURIComponent(id)}`;
}
