import type { HistoricalPeriod } from '@/domain/model/types';
import { ad, bc } from '@/domain/time/dates';

/**
 * Periodizaciones. Las convenciones "Edad Antigua / Media / Moderna" nacieron en
 * la historiografía europea y no describen bien otras regiones; por eso se
 * incluyen periodizaciones regionales (p. ej. arqueología ecuatoriana).
 */
export const PERIODS: HistoricalPeriod[] = [
  { id: 'neolitico', title: 'Neolítico (Próximo Oriente)', scope: 'Próximo Oriente', range: { start: bc(10000, { approx: true }), end: bc(4500, { approx: true }) },
    description: 'Domesticación de plantas y animales y vida aldeana; los ritmos fueron distintos en cada continente.', sources: ['christian-2004'], certainty: 'aproximado' },
  { id: 'edad-bronce', title: 'Edad del Bronce (Eurasia occidental)', scope: 'Próximo Oriente y Mediterráneo', range: { start: bc(3300, { approx: true }), end: bc(1200, { approx: true }) },
    description: 'Primeras ciudades, escritura y Estados; termina con la crisis de finales del II milenio a. C.', sources: ['vandemieroop-2016', 'cline-2014'], certainty: 'aproximado' },
  { id: 'antiguedad-clasica', title: 'Antigüedad clásica', scope: 'Mediterráneo', range: { start: bc(800, { approx: true }), end: ad(476) },
    description: 'Mundo griego y romano; periodización centrada en el Mediterráneo.', sources: ['cartledge-2011', 'beard-2015'], certainty: 'aproximado' },
  { id: 'edad-media', title: 'Edad Media (convención europea)', scope: 'Europa', range: { start: ad(476), end: ad(1453) },
    description: 'Convención historiográfica europea; sus límites son discutidos y no se aplican directamente fuera de Europa.', sources: ['heather-2005'], certainty: 'debatido' },
  { id: 'edad-moderna', title: 'Edad Moderna', scope: 'Europa y mundo atlántico', range: { start: ad(1453), end: ad(1789) },
    description: 'Expansión oceánica europea, colonización de América e imprenta.', sources: ['fernandez-armesto-1991'], certainty: 'debatido' },
  { id: 'edad-contemporanea', title: 'Edad Contemporánea', scope: 'Global', range: { start: ad(1789), ongoing: true },
    description: 'Revoluciones políticas, industrialización, imperialismo, descolonización y globalización.', sources: ['hobsbawm-1994'], certainty: 'debatido' },
  { id: 'ec-formativo', title: 'Periodo Formativo (Ecuador)', scope: 'Arqueología del Ecuador', range: { start: bc(3500, { approx: true }), end: bc(500, { approx: true }) },
    description: 'Aldeas agrícolas y cerámica: Valdivia, Machalilla, Chorrera; en la Amazonía, Mayo-Chinchipe.', sources: ['ayala-mora-nhe', 'bruhns-1994'], certainty: 'aproximado' },
  { id: 'ec-desarrollo-regional', title: 'Periodo de Desarrollo Regional (Ecuador)', scope: 'Arqueología del Ecuador', range: { start: bc(500, { approx: true }), end: ad(500, { approx: true }) },
    description: 'Diversificación regional: La Tolita, Jama-Coaque, Bahía, Guangala y otras.', sources: ['ayala-mora-nhe', 'bruhns-1994'], certainty: 'aproximado' },
  { id: 'ec-integracion', title: 'Periodo de Integración (Ecuador)', scope: 'Arqueología del Ecuador', range: { start: ad(500, { approx: true }), end: ad(1500, { approx: true }) },
    description: 'Señoríos y confederaciones: manteños, caranquis, cañaris, puruhaes y otros, hasta la llegada incaica.', sources: ['ayala-mora-nhe', 'salomon-1986'], certainty: 'aproximado' },
];
