import type { ProgressData } from '@/types/progress';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  test: (p: ProgressData) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-organ', title: 'Primer hallazgo', description: 'Abriste la ficha de una estructura anatómica.', test: (p) => p.exploredOrgans.length >= 1 },
  { id: 'atlas-complete', title: 'Atlas abdominal recorrido', description: 'Consultaste todas las estructuras del atlas.', test: (p) => p.exploredOrgans.length >= 11 },
  { id: 'first-suture', title: 'Primera práctica de sutura', description: 'Completaste una práctica virtual de aproximación de bordes.', test: (p) => p.practiceSessions.some((s) => s.kind === 'suture' && s.metrics.stepsCompleted === s.metrics.stepsTotal) },
  { id: 'steady-hand', title: 'Trazo estable', description: 'Precisión ≥ 85 en seguimiento de trayectoria.', test: (p) => p.practiceSessions.some((s) => s.kind === 'trajectory' && s.metrics.precision >= 85) },
  { id: 'sharp-eye', title: 'Ojo de precisión', description: 'Precisión ≥ 80 en el ejercicio de objetivos.', test: (p) => p.practiceSessions.some((s) => s.kind === 'precision' && s.metrics.precision >= 80) },
  { id: 'instrument-scholar', title: 'Conoce tu mesa', description: 'Inspeccionaste 8 instrumentos distintos.', test: (p) => p.exploredInstruments.length >= 8 },
  { id: 'quiz-perfect', title: 'Sin errores', description: 'Obtuviste 100 % en un cuestionario de al menos 5 preguntas.', test: (p) => p.quizResults.some((q) => q.total >= 5 && q.correct === q.total) },
  { id: 'safety-first', title: 'Seguridad primero', description: 'Completaste un desafío con ≥ 80 % de la puntuación.', test: (p) => p.challengeResults.some((c) => c.maxScore > 0 && c.score / c.maxScore >= 0.8) },
  { id: 'reader', title: 'Lector constante', description: 'Completaste 5 lecciones de la biblioteca.', test: (p) => p.lessonsCompleted.length >= 5 },
];

export function computeAchievements(p: ProgressData): string[] {
  return ACHIEVEMENTS.filter((a) => a.test(p)).map((a) => a.id);
}
