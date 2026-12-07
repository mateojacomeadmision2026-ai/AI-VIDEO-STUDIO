/** Parámetros con los que otras páginas abren Evaluaciones o Modo estudio. */
import type { QuizConfig } from "@/quiz/engine";

export const quizLaunch: { cfg?: Partial<QuizConfig>; reviewIds?: string[] } = {};
export const studyLaunch: { tab?: "tutor" | "tours" | "faq"; tourId?: string } = {};
