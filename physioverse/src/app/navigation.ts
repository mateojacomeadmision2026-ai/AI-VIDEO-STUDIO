/** Módulos principales: única fuente de verdad para la navegación y la pantalla de inicio. */
export interface ModuleDef {
  id: string;
  path: string;
  title: string;
  short: string;
  description: string;
  icon: string;
  color: string;
}

export const MODULES: ModuleDef[] = [
  { id: 'atlas', path: '/atlas', title: 'Atlas anatómico 3D', short: 'Atlas', description: 'Huesos, músculos, ligamentos, nervios y vasos por capas, con fichas de origen, inserción, inervación y función.', icon: 'atlas', color: '#4cc3ff' },
  { id: 'especialidades', path: '/especialidades', title: 'Especialidades de fisioterapia', short: 'Especialidades', description: '26 áreas clínicas con fundamentos, condiciones, evaluación, ejercicios, casos y bibliografía.', icon: 'specialties', color: '#8b6cff' },
  { id: 'rehab', path: '/rehab', title: 'Centro de rehabilitación', short: 'Rehab', description: 'Ocho salas: musculoesquelética, neurológica, deportiva, cardiorrespiratoria, vestibular, mano, acuática y ejercicio terapéutico.', icon: 'rehab', color: '#3ddc97' },
  { id: 'biomecanica', path: '/biomecanica', title: 'Laboratorio de biomecánica', short: 'Biomecánica', description: 'Simulador articular, función muscular, ciclo de marcha, fuerzas y momentos, centro de masa y comparador.', icon: 'biomech', color: '#ffc24b' },
  { id: 'lesiones', path: '/lesiones', title: 'Simulador de lesiones', short: 'Lesiones', description: 'Mecanismos, estructuras afectadas, reparación tisular, señales de alarma y principios de rehabilitación.', icon: 'injury', color: '#ff6b6b' },
  { id: 'evaluacion', path: '/evaluacion', title: 'Evaluación funcional', short: 'Evaluación', description: 'Goniómetro virtual, escalas de dolor y esfuerzo, Timed Up and Go, caminata de 6 minutos y valoración muscular.', icon: 'assessment', color: '#5ad1c8' },
  { id: 'ejercicios', path: '/ejercicios', title: 'Biblioteca de ejercicios', short: 'Ejercicios', description: 'Ejercicio terapéutico con visualizador 3D, técnica, progresiones y constructor de sesiones educativas.', icon: 'exercise', color: '#ff9f43' },
  { id: 'academia', path: '/academia', title: 'Academia', short: 'Academia', description: 'Materias, lecciones, cuestionarios, modo examen, identificación anatómica 3D y repaso de errores.', icon: 'academy', color: '#7aa7ff' },
  { id: 'casos', path: '/casos', title: 'Casos clínicos', short: 'Casos', description: 'Pacientes completamente ficticios con decisiones razonadas y retroalimentación basada en evidencia.', icon: 'cases', color: '#e77fd0' },
  { id: 'evidencia', path: '/evidencia', title: 'Biblioteca científica', short: 'Evidencia', description: 'Guías, revisiones y textos de referencia verificados, con nivel de certeza y enlaces DOI.', icon: 'evidence', color: '#a3e635' },
];

export const SECONDARY = [
  { path: '/tutor', title: 'Tutor local', icon: 'tutor' },
  { path: '/progreso', title: 'Mi progreso', icon: 'chart' },
  { path: '/ajustes', title: 'Ajustes', icon: 'settings' },
];

/** Accesos de la barra inferior en móvil. */
export const MOBILE_TABS = [
  { path: '/', title: 'Inicio', icon: 'home' },
  { path: '/atlas', title: 'Atlas', icon: 'atlas' },
  { path: '/rehab', title: 'Rehab', icon: 'rehab' },
  { path: '/academia', title: 'Academia', icon: 'academy' },
];
