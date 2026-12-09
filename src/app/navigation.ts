import type { IconName } from '@/components/ui/Icon';

export interface NavItem {
  to: string;
  label: string;
  short: string;
  icon: IconName;
  primary: boolean;
}

export const NAV: NavItem[] = [
  { to: '/', label: 'Inicio', short: 'Inicio', icon: 'home', primary: true },
  { to: '/atlas', label: 'Atlas anatómico', short: 'Atlas', icon: 'atlas', primary: true },
  { to: '/quirofano', label: 'Quirófano virtual', short: 'Quirófano', icon: 'or', primary: false },
  { to: '/suturas', label: 'Laboratorio de suturas', short: 'Suturas', icon: 'suture', primary: true },
  { to: '/instrumental', label: 'Instrumental quirúrgico', short: 'Instrumental', icon: 'instruments', primary: true },
  { to: '/desafios', label: 'Desafíos clínicos', short: 'Desafíos', icon: 'challenge', primary: false },
  { to: '/biblioteca', label: 'Biblioteca', short: 'Biblioteca', icon: 'library', primary: false },
  { to: '/progreso', label: 'Mi progreso', short: 'Progreso', icon: 'progress', primary: false },
  { to: '/configuracion', label: 'Configuración', short: 'Ajustes', icon: 'settings', primary: false },
];
