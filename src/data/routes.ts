import type { HistoricalRoute } from '@/domain/model/types';
import { ad, bc } from '@/domain/time/dates';

const R = '2026-12-08';

/**
 * Rutas. Todas son RECONSTRUCCIONES APROXIMADAS: unen con segmentos rectos
 * puntos documentados (escalas o centros) y no reproducen el trazado real.
 */
export const ROUTES: HistoricalRoute[] = [
  { id: 'ruta-zhang-qian', title: 'Misión de Zhang Qian (escalas)', kind: 'reconstruccion-aproximada', color: '#62b85c',
    summary: 'Escalas principales del enviado Han hacia Asia central.',
    validity: { start: bc(138, { approx: true }), end: bc(126, { approx: true }) },
    path: [[108.94, 34.34], [94.66, 40.14], [75.99, 39.47], [71.8, 40.4], [66.9, 36.76]],
    waypoints: ["Chang'an", 'Dunhuang', 'Kashgar', 'Ferganá', 'Bactria (Balj)'],
    civilizations: ['han'], events: ['zhang-qian'], sources: ['sima-qian', 'ebrey-1996'], certainty: 'aproximado', reviewedAt: R,
    uncertaintyNotes: 'El itinerario exacto (incluido su cautiverio entre los xiongnu) no se conoce con detalle.' },
  { id: 'ruta-zheng-he', title: 'Expediciones de Zheng He (escalas principales)', kind: 'reconstruccion-aproximada', color: '#f2c14e',
    summary: 'Escalas documentadas de las flotas Ming en el océano Índico.',
    validity: { start: ad(1405), end: ad(1433) },
    path: [[118.79, 32.06], [109.23, 13.77], [102.25, 2.19], [79.86, 6.93], [75.78, 11.25], [56.45, 27.10], [40.12, -3.22]],
    waypoints: ['Nankín', 'Champa (Qui Nhon)', 'Malaca', 'Ceilán', 'Calicut', 'Ormuz', 'Malindi'],
    civilizations: ['ming'], events: ['viajes-zheng-he'], sources: ['dreyer-2007'], certainty: 'aproximado', reviewedAt: R,
    uncertaintyNotes: 'Combina escalas de varias expediciones; los segmentos son líneas directas, no derrotas reales.' },
  { id: 'ruta-colon-1492', title: 'Primer viaje de Colón (escalas)', kind: 'reconstruccion-aproximada', color: '#2fb0e0',
    summary: 'De Palos a las Canarias y al Caribe.',
    validity: { start: ad(1492, { m: 8 }), end: ad(1493, { m: 3 }) },
    path: [[-6.89, 37.23], [-17.11, 28.09], [-74.5, 24.05], [-76.0, 21.1], [-72.2, 19.8]],
    waypoints: ['Palos de la Frontera', 'La Gomera', 'Guanahani (identificación debatida)', 'Costa norte de Cuba', 'La Española'],
    civilizations: [], events: ['llegada-colon'], sources: ['fernandez-armesto-1991', 'colon-diario'], certainty: 'aproximado', reviewedAt: R },
  { id: 'ruta-qhapaq-nan', title: 'Qhapaq Ñan: eje andino (centros conectados)', kind: 'reconstruccion-aproximada', color: '#f4a261',
    summary: 'Secuencia de centros incaicos unidos por el camino principal de la sierra.',
    validity: { start: ad(1438, { approx: true }), end: ad(1533) },
    path: [[-78.51, -0.22], [-78.876, -2.546], [-79.0, -2.9], [-78.51, -7.16], [-76.72, -9.87], [-75.5, -11.78], [-73.95, -13.65], [-71.967, -13.532]],
    waypoints: ['Quito', 'Ingapirca', 'Tomebamba', 'Cajamarca', 'Huánuco Pampa', 'Jauja', 'Vilcashuamán', 'Cusco'],
    civilizations: ['inca'], events: ['expansion-inca', 'conquista-norte-andino'], sources: ['daltroy-2014', 'unesco-whc'], certainty: 'aproximado', reviewedAt: R,
    uncertaintyNotes: 'El camino real sigue el relieve; aquí solo se unen los centros con líneas rectas.' },
];
