import { describe, expect, it } from 'vitest';
import { classifyAnemia, interpretAbg } from './acidBase';

describe('interpretación de gasometría', () => {
  it('cetoacidosis compensada con AG elevado', () => {
    const r = interpretAbg({ ph: 7.15, paco2: 22, hco3: 8, na: 134, cl: 98 });
    expect(r.primary).toBe('acidosis-metabolica');
    expect(r.anionGap).toBe(28);
    expect(r.label).toMatch(/anión gap elevado/);
    expect(r.label).not.toMatch(/respiratoria/);
  });
  it('detecta acidosis respiratoria asociada cuando la PaCO₂ no compensa', () => {
    const r = interpretAbg({ ph: 7.0, paco2: 40, hco3: 10 });
    expect(r.label).toMatch(/acidosis respiratoria/);
  });
  it('alcalosis respiratoria aguda', () => {
    expect(interpretAbg({ ph: 7.52, paco2: 28, hco3: 23 }).primary).toBe('alcalosis-respiratoria');
  });
  it('avisa si los valores son incoherentes', () => {
    expect(interpretAbg({ ph: 7.4, paco2: 80, hco3: 10 }).warnings.length).toBe(1);
  });
});

describe('clasificación de anemia', () => {
  it('microcítica', () => expect(classifyAnemia(8.9, 66, 'F').type).toBe('microcitica'));
  it('sin anemia', () => expect(classifyAnemia(14, 90, 'M').anemia).toBe(false));
  it('macrocítica', () => expect(classifyAnemia(9, 112, 'M').type).toBe('macrocitica'));
});
