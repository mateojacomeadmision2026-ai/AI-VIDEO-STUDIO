/**
 * Monitor fisiológico EDUCATIVO. Las curvas son funciones matemáticas que imitan la forma
 * general de un ECG (derivación tipo II), una pletismografía y una curva respiratoria.
 * No derivan de un modelo fisiológico ni deben usarse para interpretar casos reales.
 * Todos los escenarios son ficticios.
 */
export interface VitalTargets {
  heartRate: number; // lpm
  respRate: number; // rpm
  spo2: number; // %
  systolic: number; // mmHg
  diastolic: number; // mmHg
}

export interface VitalScenario {
  id: string;
  name: string;
  description: string;
  targets: VitalTargets;
}

export const VITAL_SCENARIOS: VitalScenario[] = [
  {
    id: 'basal',
    name: 'Adulto ficticio en reposo',
    description: 'Valores dentro de los rangos que suelen citarse para un adulto sano en reposo. Sirve como referencia para leer el monitor.',
    targets: { heartRate: 72, respRate: 14, spo2: 98, systolic: 118, diastolic: 76 },
  },
  {
    id: 'ansiedad',
    name: 'Paciente ficticio con ansiedad preoperatoria',
    description: 'Frecuencia cardíaca y respiratoria algo elevadas. Ilustra cómo un monitor refleja cambios; la valoración real corresponde al equipo clínico.',
    targets: { heartRate: 104, respRate: 20, spo2: 98, systolic: 136, diastolic: 84 },
  },
  {
    id: 'desaturacion',
    name: 'Descenso ficticio de la saturación',
    description: 'La SpO₂ simulada desciende. En un entorno real esto exige avisar de inmediato al profesional responsable; aquí solo se muestra cómo cambia la lectura.',
    targets: { heartRate: 96, respRate: 22, spo2: 89, systolic: 128, diastolic: 80 },
  },
  {
    id: 'bradicardia',
    name: 'Frecuencia cardíaca baja ficticia',
    description: 'Ejemplo de frecuencia cardíaca por debajo del rango de reposo habitual. Puede ser normal en algunas personas entrenadas; el contexto clínico lo determina el equipo responsable.',
    targets: { heartRate: 48, respRate: 12, spo2: 97, systolic: 108, diastolic: 68 },
  },
];

export const VITAL_EXPLANATIONS: Record<keyof VitalTargets | 'map', { label: string; unit: string; text: string }> = {
  heartRate: { label: 'Frecuencia cardíaca', unit: 'lpm', text: 'Número de latidos por minuto. En el monitor suele derivarse del intervalo entre complejos QRS del ECG o de la onda de pulso.' },
  respRate: { label: 'Frecuencia respiratoria', unit: 'rpm', text: 'Ciclos respiratorios por minuto. Puede medirse por impedancia torácica o capnografía.' },
  spo2: { label: 'Saturación de oxígeno (SpO₂)', unit: '%', text: 'Estimación no invasiva del porcentaje de hemoglobina saturada con oxígeno, obtenida por pulsioximetría a partir de la absorción de luz roja e infrarroja.' },
  systolic: { label: 'Presión sistólica', unit: 'mmHg', text: 'Presión arterial máxima durante la contracción ventricular.' },
  diastolic: { label: 'Presión diastólica', unit: 'mmHg', text: 'Presión arterial mínima durante la relajación ventricular.' },
  map: { label: 'Presión arterial media (PAM)', unit: 'mmHg', text: 'Aproximación habitual: PAM ≈ PAD + (PAS − PAD)/3. Es una estimación, no una medida directa.' },
};

export const meanArterialPressure = (sys: number, dia: number): number => dia + (sys - dia) / 3;

const gauss = (x: number, mu: number, sigma: number, amp: number): number => amp * Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma));

/** Forma de onda tipo ECG para una fase 0..1 del ciclo cardíaco (suma de gaussianas P-QRS-T). */
export function ecgShape(phase: number): number {
  const p = ((phase % 1) + 1) % 1;
  return (
    gauss(p, 0.16, 0.025, 0.12) + // P
    gauss(p, 0.285, 0.008, -0.12) + // Q
    gauss(p, 0.3, 0.01, 1.0) + // R
    gauss(p, 0.315, 0.009, -0.22) + // S
    gauss(p, 0.55, 0.05, 0.28) // T
  );
}

/** Onda pletismográfica: subida rápida, descenso con muesca dícrota. */
export function plethShape(phase: number): number {
  const p = ((phase % 1) + 1) % 1;
  return gauss(p, 0.38, 0.07, 1) + gauss(p, 0.6, 0.06, 0.32);
}

/** Curva respiratoria sinusoidal suavizada (inspiración ~40 % del ciclo). */
export function respShape(phase: number): number {
  const p = ((phase % 1) + 1) % 1;
  return p < 0.4 ? Math.sin((p / 0.4) * (Math.PI / 2)) : Math.cos(((p - 0.4) / 0.6) * (Math.PI / 2));
}

export interface VitalSimulator {
  current: VitalTargets;
  cardiacPhase: number;
  respPhase: number;
}

export function createSimulator(t: VitalTargets): VitalSimulator {
  return { current: { ...t }, cardiacPhase: 0, respPhase: 0 };
}

/** Avanza la simulación dt segundos, acercando suavemente los valores a los objetivos. */
export function stepSimulator(sim: VitalSimulator, targets: VitalTargets, dt: number): VitalSimulator {
  const k = 1 - Math.exp(-dt / 3); // constante de tiempo ~3 s
  const cur = sim.current;
  const next: VitalTargets = {
    heartRate: cur.heartRate + (targets.heartRate - cur.heartRate) * k,
    respRate: cur.respRate + (targets.respRate - cur.respRate) * k,
    spo2: cur.spo2 + (targets.spo2 - cur.spo2) * k,
    systolic: cur.systolic + (targets.systolic - cur.systolic) * k,
    diastolic: cur.diastolic + (targets.diastolic - cur.diastolic) * k,
  };
  return {
    current: next,
    cardiacPhase: (sim.cardiacPhase + (dt * next.heartRate) / 60) % 1,
    respPhase: (sim.respPhase + (dt * next.respRate) / 60) % 1,
  };
}
