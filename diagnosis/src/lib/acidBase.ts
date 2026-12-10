/**
 * Interpretación paso a paso de una gasometría con las reglas clásicas de los libros de texto
 * (fórmula de Winter, compensaciones esperadas, anión gap corregido por albúmina, delta/delta).
 * Herramienta didáctica: no valida muestras reales ni sustituye la interpretación clínica.
 */
export interface AbgInput {
  ph: number;
  paco2: number;
  hco3: number;
  na?: number;
  cl?: number;
  albumin?: number;
}

export interface AbgStep {
  title: string;
  detail: string;
}

export interface AbgResult {
  primary: 'normal' | 'acidosis-metabolica' | 'acidosis-respiratoria' | 'alcalosis-metabolica' | 'alcalosis-respiratoria' | 'mixto';
  label: string;
  steps: AbgStep[];
  anionGap?: number;
  correctedAnionGap?: number;
  warnings: string[];
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function interpretAbg(i: AbgInput): AbgResult {
  const steps: AbgStep[] = [];
  const warnings: string[] = [];
  // Coherencia interna (ecuación de Henderson-Hasselbalch).
  const expectedPh = 6.1 + Math.log10(i.hco3 / (0.03 * i.paco2));
  if (Math.abs(expectedPh - i.ph) > 0.05) warnings.push(`Los valores no son internamente coherentes (pH calculado ${expectedPh.toFixed(2)}). Revisa la transcripción.`);

  const acidemia = i.ph < 7.35;
  const alkalemia = i.ph > 7.45;
  steps.push({ title: '1. pH', detail: acidemia ? `pH ${i.ph}: acidemia.` : alkalemia ? `pH ${i.ph}: alcalemia.` : `pH ${i.ph}: dentro de 7,35–7,45 (puede haber un trastorno mixto compensado).` });

  let primary: AbgResult['primary'] = 'normal';
  if (acidemia) primary = i.hco3 < 22 ? 'acidosis-metabolica' : i.paco2 > 45 ? 'acidosis-respiratoria' : 'mixto';
  else if (alkalemia) primary = i.hco3 > 26 ? 'alcalosis-metabolica' : i.paco2 < 35 ? 'alcalosis-respiratoria' : 'mixto';
  else if (i.hco3 < 22 && i.paco2 < 35) primary = 'mixto';
  else if (i.hco3 > 26 && i.paco2 > 45) primary = 'mixto';

  const labels: Record<AbgResult['primary'], string> = {
    normal: 'Sin trastorno ácido-base evidente',
    'acidosis-metabolica': 'Acidosis metabólica',
    'acidosis-respiratoria': 'Acidosis respiratoria',
    'alcalosis-metabolica': 'Alcalosis metabólica',
    'alcalosis-respiratoria': 'Alcalosis respiratoria',
    mixto: 'Trastorno mixto o compensado: interpreta con la clínica',
  };
  steps.push({ title: '2. Trastorno primario', detail: `${labels[primary]} (PaCO₂ ${i.paco2} mmHg, HCO₃⁻ ${i.hco3} mEq/L).` });

  let label = labels[primary];
  switch (primary) {
    case 'acidosis-metabolica': {
      const exp = 1.5 * i.hco3 + 8;
      const lo = r1(exp - 2);
      const hi = r1(exp + 2);
      const extra = i.paco2 > hi ? ' La PaCO₂ es más alta de lo esperado: acidosis respiratoria asociada.' : i.paco2 < lo ? ' La PaCO₂ es más baja de lo esperado: alcalosis respiratoria asociada.' : ' Compensación respiratoria adecuada.';
      steps.push({ title: '3. Compensación (fórmula de Winter)', detail: `PaCO₂ esperada = 1,5 × HCO₃⁻ + 8 ± 2 = ${lo}–${hi} mmHg.${extra}` });
      if (i.paco2 > hi) label += ' + acidosis respiratoria';
      if (i.paco2 < lo) label += ' + alcalosis respiratoria';
      break;
    }
    case 'alcalosis-metabolica': {
      const exp = 0.7 * (i.hco3 - 24) + 40;
      steps.push({ title: '3. Compensación', detail: `PaCO₂ esperada ≈ 40 + 0,7 × (HCO₃⁻ − 24) = ${r1(exp)} ± 5 mmHg.${Math.abs(i.paco2 - exp) > 5 ? ' Fuera del rango esperado: considera un trastorno respiratorio asociado.' : ' Compensación adecuada.'}` });
      break;
    }
    case 'acidosis-respiratoria': {
      const d = (i.paco2 - 40) / 10;
      steps.push({ title: '3. Compensación renal', detail: `HCO₃⁻ esperado: aguda ≈ ${r1(24 + d)}; crónica ≈ ${r1(24 + 3.5 * d)} mEq/L. Compáralo con el medido (${i.hco3}).` });
      break;
    }
    case 'alcalosis-respiratoria': {
      const d = (40 - i.paco2) / 10;
      steps.push({ title: '3. Compensación renal', detail: `HCO₃⁻ esperado: aguda ≈ ${r1(24 - 2 * d)}; crónica ≈ ${r1(24 - 4 * d)} mEq/L. Compáralo con el medido (${i.hco3}).` });
      break;
    }
    default:
      break;
  }

  let anionGap: number | undefined;
  let correctedAnionGap: number | undefined;
  if (i.na !== undefined && i.cl !== undefined) {
    anionGap = r1(i.na - (i.cl + i.hco3));
    correctedAnionGap = i.albumin !== undefined ? r1(anionGap + 2.5 * (4 - i.albumin)) : undefined;
    const ag = correctedAnionGap ?? anionGap;
    steps.push({
      title: '4. Anión gap',
      detail: `AG = Na⁺ − (Cl⁻ + HCO₃⁻) = ${anionGap} mEq/L${correctedAnionGap !== undefined ? `; corregido por albúmina = ${correctedAnionGap}` : ''}. Valor habitual ≈ 8–12 (depende del laboratorio). ${ag > 12 ? 'Elevado: piensa en cetoacidosis, acidosis láctica, insuficiencia renal o tóxicos.' : 'No elevado.'}`,
    });
    if (primary === 'acidosis-metabolica' && ag > 12) {
      const ratio = (ag - 12) / Math.max(1, 24 - i.hco3);
      steps.push({ title: '5. Delta/delta', detail: `Δ AG / Δ HCO₃⁻ = ${ratio.toFixed(1)}. ${ratio < 1 ? '<1: coexiste una acidosis metabólica con AG normal.' : ratio > 2 ? '>2: coexiste una alcalosis metabólica.' : 'Entre 1 y 2: acidosis con AG elevado «pura».'}` });
      label += ' con anión gap elevado';
    }
  }
  return { primary, label, steps, anionGap, correctedAnionGap, warnings };
}

export interface AnemiaResult {
  anemia: boolean;
  type?: 'microcitica' | 'normocitica' | 'macrocitica';
  detail: string;
  next: string[];
}

/** Clasificación morfológica orientativa de una anemia en adultos. */
export function classifyAnemia(hb: number, mcv: number, sex: 'F' | 'M'): AnemiaResult {
  const limit = sex === 'F' ? 12 : 13;
  if (hb >= limit) return { anemia: false, detail: `Hb ${hb} g/dL: sin anemia según el umbral orientativo de ${limit} g/dL.`, next: [] };
  if (mcv < 80)
    return { anemia: true, type: 'microcitica', detail: `Anemia microcítica (VCM ${mcv} fL).`, next: ['Ferritina e índice de saturación de transferrina (ferropenia)', 'Si el hierro es normal: talasemia (electroforesis de hemoglobinas)', 'Buscar la causa de una ferropenia: pérdidas digestivas o ginecológicas'] };
  if (mcv > 100)
    return { anemia: true, type: 'macrocitica', detail: `Anemia macrocítica (VCM ${mcv} fL).`, next: ['Vitamina B12 y folato', 'Alcohol, hepatopatía, hipotiroidismo, fármacos', 'Frotis: buscar neutrófilos hipersegmentados'] };
  return { anemia: true, type: 'normocitica', detail: `Anemia normocítica (VCM ${mcv} fL).`, next: ['Reticulocitos: ¿regenerativa (hemorragia, hemólisis) o arregenerativa?', 'Función renal, inflamación crónica', 'Si hay otras citopenias o células anómalas: estudio hematológico'] };
}
