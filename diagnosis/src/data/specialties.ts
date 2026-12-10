import type { SpecialtyId } from '@/engine/types';

export interface Specialty {
  id: SpecialtyId;
  name: string;
  short: string;
  /** Matiz de color (HSL hue) para la identidad visual. */
  hue: number;
  icon: string;
  description: string;
  focus: string[];
}

export const SPECIALTIES: Specialty[] = [
  { id: 'cardiologia', name: 'Cardiología', short: 'Cardio', hue: 352, icon: 'HeartPulse', description: 'Estudia el corazón y la circulación: dolor torácico, insuficiencia cardíaca, arritmias y enfermedad pericárdica.', focus: ['Dolor torácico', 'ECG', 'Biomarcadores cardíacos', 'Disnea de origen cardíaco'] },
  { id: 'neurologia', name: 'Neurología', short: 'Neuro', hue: 268, icon: 'Brain', description: 'Sistema nervioso central y periférico: déficits focales, cefalea, alteración del nivel de conciencia e infecciones del SNC.', focus: ['Exploración neurológica', 'Ventana terapéutica', 'Neuroimagen'] },
  { id: 'neumologia', name: 'Neumología', short: 'Neumo', hue: 196, icon: 'Wind', description: 'Vías respiratorias, parénquima pulmonar y circulación pulmonar.', focus: ['Auscultación', 'Gasometría', 'Radiografía de tórax'] },
  { id: 'gastroenterologia', name: 'Gastroenterología', short: 'Gastro', hue: 32, icon: 'Soup', description: 'Tubo digestivo, hígado y páncreas: dolor abdominal y hemorragia digestiva.', focus: ['Exploración abdominal', 'Hemorragia digestiva', 'Escalas de riesgo'] },
  { id: 'endocrinologia', name: 'Endocrinología', short: 'Endo', hue: 48, icon: 'FlaskConical', description: 'Glándulas y metabolismo: diabetes y sus crisis, tiroides.', focus: ['Glucemia', 'Equilibrio ácido-base', 'Función tiroidea'] },
  { id: 'nefrologia', name: 'Nefrología', short: 'Nefro', hue: 210, icon: 'Droplets', description: 'Riñón, líquidos y electrolitos.', focus: ['Creatinina y urea', 'Electrolitos', 'Lesión renal aguda'] },
  { id: 'hematologia', name: 'Hematología', short: 'Hemato', hue: 0, icon: 'Droplet', description: 'Sangre y órganos hematopoyéticos: anemias, citopenias, hemostasia.', focus: ['Hemograma', 'Frotis', 'Estudio del hierro'] },
  { id: 'oncologia', name: 'Oncología', short: 'Onco', hue: 300, icon: 'Microscope', description: 'Neoplasias: sospecha diagnóstica, derivación y urgencias oncológicas.', focus: ['Signos de alarma', 'Confirmación histológica'] },
  { id: 'infectologia', name: 'Infectología', short: 'Infecto', hue: 140, icon: 'Bug', description: 'Enfermedades infecciosas: sepsis, arbovirosis, infecciones del SNC y urinarias.', focus: ['Foco infeccioso', 'Cultivos', 'Antibioterapia empírica'] },
  { id: 'dermatologia', name: 'Dermatología', short: 'Dermato', hue: 20, icon: 'ScanFace', description: 'Piel y anejos: lesiones elementales y su distribución.', focus: ['Morfología', 'Distribución', 'Síntomas acompañantes'] },
  { id: 'traumatologia', name: 'Traumatología', short: 'Trauma', hue: 220, icon: 'Bone', description: 'Lesiones del aparato locomotor: fracturas, luxaciones y su manejo inicial.', focus: ['Mecanismo lesional', 'Exploración musculoesquelética', 'Radiología simple'] },
  { id: 'pediatria', name: 'Pediatría', short: 'Pedia', hue: 170, icon: 'Baby', description: 'Salud de lactantes, niños y adolescentes. Los valores normales dependen de la edad.', focus: ['Constantes por edad', 'Signos de dificultad respiratoria', 'Hidratación'] },
  { id: 'ginecologia', name: 'Ginecología y obstetricia', short: 'Gineco', hue: 330, icon: 'Flower2', description: 'Aparato reproductor femenino, embarazo y sus complicaciones.', focus: ['β-hCG', 'Ecografía transvaginal', 'Dolor pélvico'] },
  { id: 'psiquiatria', name: 'Psiquiatría', short: 'Psiq', hue: 250, icon: 'MessageCircleHeart', description: 'Salud mental: ansiedad, trastornos del ánimo y exclusión de causas orgánicas.', focus: ['Entrevista', 'Diagnóstico de exclusión razonado', 'Evitar sobreestudio'] },
  { id: 'emergencias', name: 'Medicina de emergencias', short: 'Urgencias', hue: 8, icon: 'Siren', description: 'Atención inicial del paciente crítico: ABCDE, priorización y reevaluación.', focus: ['ABCDE', 'Tiempo crítico', 'Reevaluación'] },
  { id: 'medicina-interna', name: 'Medicina interna', short: 'Interna', hue: 182, icon: 'Stethoscope', description: 'Visión integral del adulto con enfermedad compleja o multisistémica.', focus: ['Razonamiento diferencial', 'Comorbilidad', 'Uso juicioso de pruebas'] },
];

const byId = new Map(SPECIALTIES.map((s) => [s.id, s]));
export function getSpecialty(id: SpecialtyId): Specialty {
  return byId.get(id)!;
}
