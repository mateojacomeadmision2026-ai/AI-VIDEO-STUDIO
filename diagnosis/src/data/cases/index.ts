import type { ClinicalCase, SpecialtyId } from '@/engine/types';
import { casoNeumonia, casoAsma, casoTep, casoBronquiolitis } from './respiratorio';
import { casoIam, casoIcc, casoPericarditis } from './cardiologia';
import { casoIctus, casoMeningitis, casoApendicitis, casoHda } from './neuro-digestivo';
import { casoCad, casoHipoglucemia, casoHipotiroidismo, casoLra, casoAnemia, casoLma } from './endocrino-renal-hemato';
import { casoSepsis, casoDengue, casoZoster, casoCadera } from './infecto-otros';
import { casoEctopico, casoPanico, casoAnafilaxia } from './gine-psiq-urgencias';

/** Catálogo completo de casos jugables. El número real se muestra en la interfaz a partir de esta lista. */
export const CASES: ClinicalCase[] = [
  casoNeumonia,
  casoAnemia,
  casoZoster,
  casoHipotiroidismo,
  casoApendicitis,
  casoBronquiolitis,
  casoCadera,
  casoIcc,
  casoAsma,
  casoHipoglucemia,
  casoAnafilaxia,
  casoPanico,
  casoIam,
  casoTep,
  casoPericarditis,
  casoIctus,
  casoMeningitis,
  casoHda,
  casoCad,
  casoLra,
  casoSepsis,
  casoDengue,
  casoEctopico,
  casoLma,
];

/**
 * Modo historia: secuencia de dificultad progresiva. Cada capítulo se desbloquea al completar el anterior.
 */
export const STORY: { chapter: string; description: string; cases: string[] }[] = [
  { chapter: 'Primera guardia', description: 'Aprende la interfaz y el método: historia, exploración, pruebas justificadas.', cases: ['tutorial-neumonia', 'anemia-ferropenica', 'herpes-zoster'] },
  { chapter: 'Consulta y urgencias', description: 'Diagnósticos frecuentes en los que la clínica pesa más que la tecnología.', cases: ['hipotiroidismo', 'apendicitis', 'bronquiolitis', 'fractura-cadera'] },
  { chapter: 'El tiempo cuenta', description: 'Primeras emergencias: estabilizar antes de investigar.', cases: ['crisis-asmatica', 'hipoglucemia-grave', 'anafilaxia', 'insuficiencia-cardiaca'] },
  { chapter: 'Diagnóstico diferencial', description: 'Casos con pistas que apuntan en varias direcciones.', cases: ['trastorno-panico', 'pericarditis', 'tromboembolismo-pulmonar', 'lesion-renal-aguda'] },
  { chapter: 'Código rojo', description: 'Emergencias tiempo-dependientes de alta complejidad.', cases: ['iam-inferior', 'ictus-isquemico', 'meningitis-bacteriana', 'sepsis-urinaria', 'hemorragia-digestiva-alta'] },
  { chapter: 'Maestría', description: 'Integración de laboratorio, imagen y razonamiento bajo incertidumbre.', cases: ['cetoacidosis-diabetica', 'dengue-alarma', 'embarazo-ectopico', 'leucemia-mieloide-aguda'] },
];

const byId = new Map(CASES.map((c) => [c.id, c]));

export function getCase(id: string): ClinicalCase | undefined {
  return byId.get(id);
}

export function casesBySpecialty(id: SpecialtyId): ClinicalCase[] {
  return CASES.filter((c) => c.specialty === id || c.secondarySpecialties?.includes(id));
}

export const EMERGENCY_CASES = CASES.filter((c) => c.emergency);
export const TUTORIAL_CASE_ID = 'tutorial-neumonia';
