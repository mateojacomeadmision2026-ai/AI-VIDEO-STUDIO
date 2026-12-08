import type { IconName } from '../ui/Icon';

export interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

export const NAV_PRIMARY: NavItem[] = [
  { to: '/', label: 'Inicio', icon: 'home' },
  { to: '/atlas', label: 'Atlas', icon: 'map' },
  { to: '/globo', label: 'Globo 3D', icon: 'globe' },
  { to: '/cronologia', label: 'Cronología', icon: 'clock' },
  { to: '/comparar', label: 'Comparar', icon: 'columns' },
];

export const NAV_LIBRARY: NavItem[] = [
  { to: '/civilizaciones', label: 'Civilizaciones', icon: 'landmark' },
  { to: '/personajes', label: 'Personajes', icon: 'users' },
  { to: '/acontecimientos', label: 'Acontecimientos', icon: 'bolt' },
  { to: '/lugares', label: 'Lugares', icon: 'pin' },
  { to: '/america-latina', label: 'Ecuador y América Latina', icon: 'compass' },
];

export const NAV_ME: NavItem[] = [
  { to: '/aprender', label: 'Aprender', icon: 'cap' },
  { to: '/biblioteca', label: 'Mi biblioteca', icon: 'star' },
  { to: '/fuentes', label: 'Fuentes y método', icon: 'book' },
  { to: '/ajustes', label: 'Ajustes', icon: 'settings' },
];

export const NAV_MOBILE: NavItem[] = [
  { to: '/', label: 'Inicio', icon: 'home' },
  { to: '/atlas', label: 'Atlas', icon: 'map' },
  { to: '/cronologia', label: 'Tiempo', icon: 'clock' },
  { to: '/aprender', label: 'Aprender', icon: 'cap' },
];
