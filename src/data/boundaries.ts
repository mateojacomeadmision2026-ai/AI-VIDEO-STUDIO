import type { HistoricalBoundary } from '@/domain/model/types';
import { ad, bc } from '@/domain/time/dates';

const R = '2026-12-08';

/**
 * Áreas territoriales. Política del proyecto:
 * - No se dibuja ninguna frontera sin un conjunto de datos verificable y citado.
 * - Todas las entradas actuales son ÁREAS APROXIMADAS (círculo indicativo
 *   alrededor de un núcleo documentado), explícitamente rotuladas como tales.
 * - El modelo admite polígonos documentados ('poligono-documentado') para
 *   cuando se integren datos con fuente y licencia (ver ROADMAP.md).
 */
export const BOUNDARIES: HistoricalBoundary[] = [
  { id: 'area-egipto-nilo', civilizationId: 'egipto', title: 'Núcleo del valle del Nilo', kind: 'area-aproximada',
    summary: 'Zona indicativa en torno al Bajo y Medio Egipto.', validity: { start: bc(3100, { approx: true }), end: bc(30) },
    geometry: { type: 'circle', center: [31.2, 28.0], radiusKm: 420 },
    boundaryNotes: 'El Estado egipcio se concentraba en la franja cultivable del Nilo; el círculo NO representa una frontera.',
    sources: ['shaw-2000'], certainty: 'aproximado', reviewedAt: R },
  { id: 'area-sumeria', civilizationId: 'sumeria', title: 'Ciudades de Sumer', kind: 'area-aproximada',
    summary: 'Zona de las ciudades del sur de Mesopotamia.', validity: { start: bc(3500, { approx: true }), end: bc(2004, { approx: true }) },
    geometry: { type: 'circle', center: [45.9, 31.3], radiusKm: 170 },
    boundaryNotes: 'Ciudades-Estado independientes; no existió una frontera común.',
    sources: ['vandemieroop-2016'], certainty: 'aproximado', reviewedAt: R },
  { id: 'area-indo', civilizationId: 'indo', title: 'Ámbito harappense', kind: 'area-aproximada',
    summary: 'Zona de dispersión de sitios de la fase madura.', validity: { start: bc(2600, { approx: true }), end: bc(1900, { approx: true }) },
    geometry: { type: 'circle', center: [70.5, 28.5], radiusKm: 620 },
    boundaryNotes: 'Indica la dispersión aproximada de yacimientos, no un territorio político.',
    sources: ['kenoyer-1998'], certainty: 'aproximado', reviewedAt: R },
  { id: 'area-maya', civilizationId: 'maya', title: 'Área cultural maya', kind: 'area-aproximada',
    summary: 'Zona de las ciudades mayas.', validity: { start: bc(2000, { approx: true }), end: ad(1697) },
    geometry: { type: 'circle', center: [-89.5, 18.0], radiusKm: 420 },
    boundaryNotes: 'Área cultural de reinos independientes, nunca un Estado único.',
    sources: ['martin-grube-2008'], certainty: 'aproximado', reviewedAt: R },
  { id: 'area-mexica', civilizationId: 'mexica', title: 'Cuenca de México', kind: 'area-aproximada',
    summary: 'Núcleo de la Triple Alianza.', validity: { start: ad(1325, { approx: true }), end: ad(1521) },
    geometry: { type: 'circle', center: [-99.1, 19.4], radiusKm: 120 },
    boundaryNotes: 'Solo el núcleo; la red tributaria era discontinua y no se representa como territorio.',
    sources: ['smith-2012'], certainty: 'aproximado', reviewedAt: R },
  { id: 'area-ecuador-andino-norte', civilizationId: 'caranqui', title: 'Señoríos del norte andino', kind: 'area-aproximada',
    summary: 'Hoyas de Ibarra, Otavalo y Cayambe.', validity: { start: ad(500, { approx: true }), end: ad(1534, { approx: true }) },
    geometry: { type: 'circle', center: [-78.2, 0.2], radiusKm: 55 },
    boundaryNotes: 'Indicación de la zona documentada por la etnohistoria; no implica límites políticos.',
    sources: ['salomon-1986', 'caillavet-2000'], certainty: 'aproximado', reviewedAt: R },
  { id: 'area-canari', civilizationId: 'canari', title: 'Territorio cañari', kind: 'area-aproximada',
    summary: 'Cañar y Azuay.', validity: { start: ad(500, { approx: true }), end: ad(1534, { approx: true }) },
    geometry: { type: 'circle', center: [-78.95, -2.75], radiusKm: 60 },
    boundaryNotes: 'Indicación de la zona asociada a los cañaris en las fuentes; no son límites.',
    sources: ['ayala-mora-nhe'], certainty: 'aproximado', reviewedAt: R },
];
