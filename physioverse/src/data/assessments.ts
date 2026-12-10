/**
 * Instrumentos de evaluación. Se indica el estado de licencia: solo se reproduce el contenido
 * de instrumentos de dominio público o cuyo procedimiento está publicado abiertamente; de los
 * instrumentos con derechos de autor se ofrece una descripción, no su texto.
 */
export interface Instrument {
  id: string;
  name: string;
  purpose: string;
  license: string;
  interactive: boolean;
  refs: string[];
}

export const INSTRUMENTS: Instrument[] = [
  { id: 'goniometria', name: 'Goniometría', purpose: 'Medición del rango de movimiento articular.', license: 'Procedimiento de uso libre descrito en textos de referencia.', interactive: true, refs: ['norkin-goniometry'] },
  { id: 'escala-numerica', name: 'Escala numérica del dolor (0–10)', purpose: 'Intensidad del dolor autoinformada.', license: 'De uso libre.', interactive: true, refs: ['hawker-pain'] },
  { id: 'borg', name: 'Escalas de esfuerzo percibido de Borg (RPE 6–20 y CR10)', purpose: 'Intensidad del esfuerzo percibido.', license: 'Con derechos de autor (Gunnar Borg). La app describe su uso y rango numérico sin reproducir los descriptores verbales oficiales; para el uso clínico debe obtenerse la escala original.', interactive: true, refs: ['borg-1982'] },
  { id: 'tug', name: 'Timed Up and Go (TUG)', purpose: 'Movilidad funcional básica.', license: 'Procedimiento publicado (Podsiadlo y Richardson, 1991).', interactive: true, refs: ['podsiadlo-tug'] },
  { id: '6mwt', name: 'Prueba de caminata de 6 minutos', purpose: 'Capacidad funcional de ejercicio submáximo.', license: 'Procedimiento estandarizado y publicado por la ATS (2002).', interactive: true, refs: ['ats-6mwt', 'holland-field-tests', 'enright-6mwt'] },
  { id: 'mmt', name: 'Valoración muscular manual (0–5)', purpose: 'Graduación clínica de la fuerza.', license: 'Escala de uso generalizado; criterios descritos en textos de referencia.', interactive: true, refs: ['hislop-mmt'] },
  { id: 'equilibrio', name: 'Pruebas de equilibrio', purpose: 'Control postural estático y dinámico.', license: 'La Escala de Berg se describe sin reproducir sus ítems; se ofrece un cronómetro de apoyo monopodal.', interactive: true, refs: ['berg-balance', 'sherrington-falls-2019'] },
  { id: 'postura', name: 'Observación postural con fotografía', purpose: 'Registro visual con cuadrícula y línea de plomada (procesado solo en el dispositivo).', license: 'Herramienta propia de la app.', interactive: true, refs: ['neumann-kinesiology'] },
  { id: 'funcion-mmss', name: 'Instrumentos de función de miembros superiores e inferiores', purpose: 'Cuestionarios de función (p. ej., DASH, LEFS).', license: 'La mayoría tienen derechos de autor o condiciones de uso propias; la app no reproduce sus preguntas.', interactive: false, refs: ['who-icf'] },
];

export const INSTRUMENT_BY_ID: Record<string, Instrument> = Object.fromEntries(INSTRUMENTS.map((i) => [i.id, i]));
