import { useSettings, type Locale } from '@/stores/settingsStore';

/**
 * Arquitectura de internacionalización. La interfaz y el contenido están en español
 * latinoamericano; el diccionario inglés se completa añadiendo claves aquí y, para el
 * contenido, módulos paralelos en src/data/<locale>/. Las claves ausentes recurren al español.
 */
const es = {
  'nav.home': 'Inicio', 'nav.search': 'Buscar', 'common.close': 'Cerrar', 'common.back': 'Volver',
  'disclaimer.short': 'Uso educativo. No sustituye la valoración profesional.',
} as const;
type Key = keyof typeof es;
const en: Partial<Record<Key, string>> = {
  'nav.home': 'Home', 'nav.search': 'Search', 'common.close': 'Close', 'common.back': 'Back',
  'disclaimer.short': 'Educational use. Not a substitute for professional assessment.',
};
const DICT: Record<Locale, Partial<Record<Key, string>>> = { es, en };

export function translate(locale: Locale, key: Key): string {
  return DICT[locale][key] ?? es[key];
}

export function useT() {
  const locale = useSettings((s) => s.settings.locale);
  return (key: Key) => translate(locale, key);
}
