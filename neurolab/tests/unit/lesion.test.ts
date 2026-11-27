import { describe, expect, it } from 'vitest';
import { deficitSide, keysOf, localize, predict, regionsFrom, segIndex, type Finding } from '../../src/lib/lesion';

const has = (f: Finding[], domain: string, side: string, region?: string) =>
  f.some((x) => x.domain === domain && x.side === side && (!region || x.regions.includes(region as never)));

describe('regla general de lateralidad', () => {
  it('ipsilateral por debajo (lado periférico) de la decusación, contralateral por encima', () => {
    expect(deficitSide('izq', 20, 4.6)).toBe('izq');
    expect(deficitSide('izq', 1, 4.6)).toBe('der');
    expect(deficitSide('der', 3, 4.4)).toBe('izq');
    expect(deficitSide('der', 15, -Infinity)).toBe('der'); // vía que no decusa
  });
});

describe('predicciones del motor educativo', () => {
  it('cápsula interna izquierda → hemiparesia derecha con paresia facial inferior derecha', () => {
    const f = predict({ site: 'capsula-posterior', side: 'izq' });
    expect(has(f, 'motor-mns', 'der', 'ms')).toBe(true);
    expect(has(f, 'motor-mns', 'der', 'mi')).toBe(true);
    expect(has(f, 'facial-central', 'der')).toBe(true);
    expect(has(f, 'motor-mns', 'izq')).toBe(false);
  });
  it('corteza ACM izquierda → afasia; derecha → heminegligencia izquierda', () => {
    expect(predict({ site: 'corteza-acm', side: 'izq' }).some((x) => x.domain === 'afasia')).toBe(true);
    expect(has(predict({ site: 'corteza-acm', side: 'der' }), 'negligencia', 'izq')).toBe(true);
  });
  it('Brown-Séquard izquierdo en T10', () => {
    const f = predict({ site: 'medula-hemiseccion', side: 'izq', segment: 'T10' });
    expect(has(f, 'motor-mns', 'izq', 'mi')).toBe(true);
    expect(has(f, 'epicritica', 'izq', 'mi')).toBe(true);
    expect(has(f, 'termoalgesica', 'der', 'mi')).toBe(true);
    expect(has(f, 'termoalgesica', 'izq')).toBe(false);
    expect(has(f, 'motor-mns', 'izq', 'ms')).toBe(false); // el miembro superior está por encima
    expect(f.some((x) => x.domain === 'horner')).toBe(false); // por debajo de T1
    expect(f.find((x) => x.domain === 'termoalgesica')!.text).toMatch(/T12/);
  });
  it('hemisección cervical C4 derecha → afecta MS y MI derechos, termoalgesia izquierda, Horner derecho', () => {
    const f = predict({ site: 'medula-hemiseccion', side: 'der', segment: 'C4' });
    expect(has(f, 'motor-mns', 'der', 'ms')).toBe(true);
    expect(has(f, 'termoalgesica', 'izq', 'ms')).toBe(true);
    expect(has(f, 'horner', 'der')).toBe(true);
  });
  it('síndrome bulbar lateral izquierdo (Wallenberg): patrón cruzado', () => {
    const f = predict({ site: 'bulbo-lateral', side: 'izq' });
    expect(has(f, 'cara-termoalgesica', 'izq')).toBe(true);
    expect(has(f, 'termoalgesica', 'der', 'ms')).toBe(true);
    expect(has(f, 'horner', 'izq')).toBe(true);
    expect(has(f, 'ataxia', 'izq')).toBe(true);
    expect(f.some((x) => x.domain === 'motor-mns')).toBe(false);
  });
  it('síndrome bulbar medial derecho: XII derecho, hemiparesia y pérdida epicrítica izquierdas, cara respetada', () => {
    const f = predict({ site: 'bulbo-medial', side: 'der' });
    expect(has(f, 'par-XII', 'der')).toBe(true);
    expect(has(f, 'motor-mns', 'izq', 'ms')).toBe(true);
    expect(has(f, 'epicritica', 'izq', 'mi')).toBe(true);
    expect(f.some((x) => x.domain === 'facial-central')).toBe(false);
  });
  it('Weber izquierdo y Millard-Gubler derecho', () => {
    const w = predict({ site: 'mesencefalo-ventral', side: 'izq' });
    expect(has(w, 'par-III', 'izq')).toBe(true);
    expect(has(w, 'motor-mns', 'der', 'mi')).toBe(true);
    const m = predict({ site: 'protuberancia-ventral', side: 'der' });
    expect(has(m, 'par-VI', 'der')).toBe(true);
    expect(has(m, 'facial-periferica', 'der')).toBe(true);
    expect(has(m, 'motor-mns', 'izq', 'ms')).toBe(true);
  });
  it('cerebelo y tálamo', () => {
    expect(has(predict({ site: 'cerebelo', side: 'der' }), 'ataxia', 'der')).toBe(true);
    const t = predict({ site: 'talamo', side: 'izq' });
    expect(has(t, 'epicritica', 'der', 'mi')).toBe(true);
    expect(has(t, 'cara-epicritica', 'der')).toBe(true);
  });
  it('siringomielia C4–C8: termoalgesia bilateral suspendida en MS sin afectar MI', () => {
    const f = predict({ site: 'siringomielia', side: 'izq', segment: 'C4', segmentTo: 'C8' });
    expect(has(f, 'termoalgesica', 'bil', 'ms')).toBe(true);
    expect(has(f, 'termoalgesica', 'bil', 'mi')).toBe(false);
  });
  it('raíz C6 → dermatoma del pulgar ipsilateral', () => {
    const f = predict({ site: 'raiz', side: 'der', segment: 'C6' });
    expect(f[0].side).toBe('der');
    expect(f[0].text).toMatch(/[Pp]ulgar/);
  });
  it('regiones por debajo de un segmento', () => {
    expect(regionsFrom(segIndex('T11'))).toEqual(['tronco', 'mi', 'perine']);
    expect(regionsFrom(segIndex('C5'))).toContain('ms');
  });
});

describe('modo inverso (hallazgos → localización)', () => {
  it('recupera el síndrome bulbar lateral izquierdo como primera opción', () => {
    const obs = keysOf(predict({ site: 'bulbo-lateral', side: 'izq' }));
    const c = localize(obs);
    expect(c[0].lesion).toMatchObject({ site: 'bulbo-lateral', side: 'izq' });
    expect(c[0].score).toBe(1);
  });
  it('recupera Brown-Séquard derecho a partir de sus hallazgos', () => {
    const obs = new Set(['motor-mns|der|mi', 'epicritica|der|mi', 'termoalgesica|izq|mi']);
    const top = localize(obs)[0];
    expect(top.lesion.site).toBe('medula-hemiseccion');
    expect(top.lesion.side).toBe('der');
  });
  it('III izquierdo + hemiparesia derecha → mesencéfalo ventral izquierdo', () => {
    const obs = new Set(['par-III|izq|cara', 'motor-mns|der|ms', 'motor-mns|der|mi']);
    expect(localize(obs)[0].lesion).toMatchObject({ site: 'mesencefalo-ventral', side: 'izq' });
  });
});
