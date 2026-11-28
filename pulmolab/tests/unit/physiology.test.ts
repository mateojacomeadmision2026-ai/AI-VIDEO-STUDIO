import { describe, it, expect } from 'vitest';
import {
  capacities, REFERENCE_VOLUMES, forcedSpirometry, simulateVentilation, DEFAULT_VENT, saturation, adjustedP50, STD_SHIFT,
  solveVQUnit, mixUnits, alveolarPO2, interpretAcidBase, henderson, capillaryEquilibration, fickRelative, spirogram,
} from '../../src/lib/physiology';

describe('Volúmenes y espirometría', () => {
  it('las capacidades son sumas de volúmenes en mL', () => {
    expect(capacities(REFERENCE_VOLUMES)).toEqual({ CI: 3500, CRF: 2300, CV: 4600, CPT: 5800 });
  });
  it('el espirograma nunca baja del VR ni supera la CPT', () => {
    const pts = spirogram(REFERENCE_VOLUMES);
    const vols = pts.map((p) => p.vol);
    expect(Math.min(...vols)).toBeGreaterThanOrEqual(REFERENCE_VOLUMES.VR - 1);
    expect(Math.max(...vols)).toBeLessThanOrEqual(5800 + 1);
  });
  it('FEV1 coincide con el volumen de la curva a 1 s y el cociente del patrón', () => {
    for (const p of ['normal', 'obstructivo', 'restrictivo'] as const) {
      const s = forcedSpirometry(p);
      expect(s.vt.find((x) => x.t === 1)!.v).toBe(s.FEV1);
      expect(s.FEV1).toBeLessThanOrEqual(s.FVC);
    }
    expect(forcedSpirometry('obstructivo').ratio).toBeCloseTo(0.55, 1);
    expect(forcedSpirometry('normal').ratio).toBeCloseTo(0.8, 1);
  });
});

describe('Mecánica ventilatoria', () => {
  const sim = simulateVentilation(DEFAULT_VENT, 2);
  const period = 60 / DEFAULT_VENT.rate;
  it('volumen corriente ≈ 500 mL con parámetros por defecto', () => {
    const vt = Math.max(...sim.map((s) => s.vol));
    expect(vt).toBeGreaterThan(400);
    expect(vt).toBeLessThan(650);
  });
  it('presión pleural ≈ −5 cmH2O al final de la espiración y ≈ −7,5 al final de la inspiración', () => {
    const endExp = sim.find((s) => Math.abs(s.t - (period - 0.01)) < 0.006)!;
    expect(endExp.ppl).toBeCloseTo(-5, 0);
    const endInsp = sim.reduce((a, b) => (b.vol > a.vol ? b : a));
    expect(endInsp.ppl).toBeLessThan(-6.5);
    expect(endInsp.ppl).toBeGreaterThan(-9);
  });
  it('presión alveolar negativa durante la inspiración y positiva durante la espiración', () => {
    for (const s of sim) {
      if (s.flow > 0.05) expect(s.palv).toBeLessThan(0);
      if (s.flow < -0.05) expect(s.palv).toBeGreaterThan(0);
    }
  });
  it('el volumen máximo se alcanza cerca del final de la inspiración', () => {
    const peak = sim.filter((s) => s.t < period).reduce((a, b) => (b.vol > a.vol ? b : a));
    expect(peak.t).toBeGreaterThan(period * DEFAULT_VENT.ieRatio * 0.85);
    expect(peak.t).toBeLessThan(period * DEFAULT_VENT.ieRatio + 0.4);
  });
  it('menor distensibilidad reduce el volumen corriente', () => {
    const low = simulateVentilation({ ...DEFAULT_VENT, compliance: 0.04 }, 1);
    expect(Math.max(...low.map((s) => s.vol))).toBeLessThan(Math.max(...sim.map((s) => s.vol)));
  });
});

describe('Difusión', () => {
  it('Fick: duplicar el espesor reduce a la mitad el flujo', () => {
    expect(fickRelative(70, 1, 60, 1)).toBeCloseTo(fickRelative(70, 0.5, 60, 1) / 2);
  });
  it('equilibrio en el primer tercio del tránsito en reposo y retraso con barrera engrosada', () => {
    const n = capillaryEquilibration(100, 40, 1, 1);
    const at025 = n.find((p) => p.t >= 0.25)!;
    expect((at025.p - 40) / 60).toBeGreaterThan(0.95);
    const thick = capillaryEquilibration(100, 40, 5, 1);
    expect((thick.find((p) => p.t >= 0.25)!.p - 40) / 60).toBeLessThan(0.95);
  });
});

describe('Hemoglobina', () => {
  it('saturación arterial y venosa típicas', () => {
    expect(saturation(100)).toBeGreaterThan(0.96);
    expect(saturation(40)).toBeGreaterThan(0.72);
    expect(saturation(40)).toBeLessThan(0.78);
  });
  it('alcalosis e hipotermia desplazan a la izquierda', () => {
    expect(adjustedP50({ ...STD_SHIFT, pH: 7.6 })).toBeLessThan(adjustedP50(STD_SHIFT));
    expect(adjustedP50({ ...STD_SHIFT, temp: 34 })).toBeLessThan(adjustedP50(STD_SHIFT));
  });
});

describe('V/Q', () => {
  it('más V/Q → más PAO2 y menos PACO2', () => {
    const lo = solveVQUnit(0.5, 1), mid = solveVQUnit(0.8, 1), hi = solveVQUnit(3, 1);
    expect(lo.PAO2).toBeLessThan(mid.PAO2);
    expect(mid.PAO2).toBeLessThan(hi.PAO2);
    expect(lo.PACO2).toBeGreaterThan(hi.PACO2);
  });
  it('el shunt reduce la PaO2 y el O2 al 100 % corrige poco el shunt verdadero', () => {
    const base = mixUnits([{ va: 4, q: 5 }]);
    const shunt = mixUnits([{ va: 4, q: 3.5 }, { va: 0, q: 1.5 }]);
    expect(shunt.PaO2).toBeLessThan(base.PaO2);
    const shuntO2 = mixUnits([{ va: 4, q: 3.5 }, { va: 0, q: 1.5 }], { fio2: 1, patm: 760, hb: 15, pvo2: 40, pvco2: 46 });
    expect(shuntO2.PaO2).toBeLessThan(250); // lejos de los ~600 mmHg esperables sin shunt
    const vqLow = mixUnits([{ va: 3.5, q: 2.5 }, { va: 0.5, q: 2.5 }], { fio2: 1, patm: 760, hb: 15, pvo2: 40, pvco2: 46 });
    expect(vqLow.PaO2).toBeGreaterThan(400); // V/Q baja sí corrige con O2
  });
  it('ecuación del gas alveolar', () => {
    expect(alveolarPO2(0.21, 40)).toBeCloseTo(99.7, 0);
  });
});

describe('Ácido–base', () => {
  it('Henderson–Hasselbalch y patrones', () => {
    expect(henderson(24, 40)).toBeCloseTo(7.4, 2);
    expect(interpretAcidBase(26, 60).primario).toBe('Acidosis respiratoria');
    expect(interpretAcidBase(12, 26).primario).toBe('Acidosis metabólica');
    expect(interpretAcidBase(22, 28).primario).toBe('Alcalosis respiratoria');
    expect(interpretAcidBase(34, 47).primario).toBe('Alcalosis metabólica');
    expect(interpretAcidBase(24, 40).estado).toBe('normal');
  });
  it('detecta trastorno mixto respecto a Winter', () => {
    const r = interpretAcidBase(12, 40);
    expect(r.notas.join(' ')).toMatch(/acidosis respiratoria asociada/);
  });
});
