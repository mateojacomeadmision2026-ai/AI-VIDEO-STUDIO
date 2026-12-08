import { describe, expect, it } from 'vitest';
import {
  ad, astroFromBC, bc, centuryOf, durationYears, formatDate, formatRange, formatYear,
  fromHistorical, parseYearInput, rangeContains, rangesOverlap, toHistorical, toRoman,
} from './dates';

describe('conversión a. C. / d. C.', () => {
  it('no existe año cero histórico', () => {
    expect(toHistorical(0)).toEqual({ year: 1, era: 'a. C.' });
    expect(toHistorical(1)).toEqual({ year: 1, era: 'd. C.' });
    expect(toHistorical(-1)).toEqual({ year: 2, era: 'a. C.' });
    expect(formatYear(0)).toBe('1 a. C.');
  });

  it('es reversible', () => {
    for (let astro = -10000; astro <= 2026; astro += 37) {
      const { year, era } = toHistorical(astro);
      expect(fromHistorical(year, era)).toBe(astro);
    }
  });

  it('rechaza años históricos no válidos', () => {
    expect(() => astroFromBC(0)).toThrow();
    expect(() => toHistorical(1.5)).toThrow();
  });

  it('calcula duraciones sin salto en el año cero', () => {
    // De 1 a. C. a 1 d. C. transcurre 1 año.
    expect(durationYears({ start: bc(1), end: ad(1) })).toBe(1);
    // Augusto: 27 a. C. – 14 d. C. = 40 años.
    expect(durationYears({ start: bc(27), end: ad(14) })).toBe(40);
  });
});

describe('formato', () => {
  it('formatea años y precisión', () => {
    expect(formatYear(astroFromBC(2560))).toBe('2560 a. C.');
    expect(formatYear(117)).toBe('117 d. C.');
    expect(formatYear(1914)).toBe('1914');
    expect(formatDate(bc(2560, { approx: true }))).toBe('c. 2560 a. C.');
    expect(formatDate(ad(1822, { m: 5, d: 24 }))).toBe('24 de mayo de 1822');
    expect(formatDate(ad(1492, { m: 10 }))).toBe('octubre de 1492');
  });

  it('formatea siglos sin inventar precisión', () => {
    expect(formatDate(ad(1450, { precision: 'century' }))).toBe('siglo XV d. C.');
    expect(formatDate(bc(250, { precision: 'century', approx: true }))).toBe('c. siglo III a. C.');
    expect(centuryOf(100)).toEqual({ century: 1, era: 'd. C.' });
    expect(centuryOf(101)).toEqual({ century: 2, era: 'd. C.' });
    expect(toRoman(1999)).toBe('MCMXCIX');
  });

  it('formatea rangos', () => {
    expect(formatRange({ start: bc(550), end: bc(330) })).toBe('550 – 330 a. C.');
    expect(formatRange({ start: bc(27), end: ad(14) })).toBe('27 a. C. – 14 d. C.');
    expect(formatRange({ start: ad(1830), ongoing: true })).toBe('1830 – actualidad');
  });
});

describe('rangos', () => {
  it('contiene y solapa', () => {
    const rome = { start: bc(753), end: ad(476) };
    expect(rangeContains(rome, 117)).toBe(true);
    expect(rangeContains(rome, astroFromBC(800))).toBe(false);
    expect(rangesOverlap(rome, { start: ad(400), end: ad(600) })).toBe(true);
    expect(rangesOverlap(rome, { start: ad(500), end: ad(600) })).toBe(false);
  });
});

describe('entrada de usuario', () => {
  it('interpreta textos de año', () => {
    expect(parseYearInput('117 d. C.')).toBe(117);
    expect(parseYearInput('2500 a. C.')).toBe(astroFromBC(2500));
    expect(parseYearInput('2500 a.C.')).toBe(astroFromBC(2500));
    expect(parseYearInput('-500')).toBe(astroFromBC(500));
    expect(parseYearInput('1492')).toBe(1492);
    expect(parseYearInput('0')).toBeNull();
    expect(parseYearInput('hola')).toBeNull();
    expect(parseYearInput('99999 a. C.')).toBe(astroFromBC(10000));
  });
});
