import { describe, expect, it } from 'vitest';
import { allFlashcards, cases, cranialNerves, fichaById, fichas, glossary, lessons, plexuses, quiz, sources, sourceById, spinalNerves, tracts, tutorEntries } from '../../src/lib/content';
import { VIEWS, NERVES } from '../../src/diagrams/views';
import { LABS } from '../../src/lib/labs';

describe('12 pares craneales', () => {
  it('hay exactamente 12, numerados 1..12 con romanos correctos', () => {
    expect(cranialNerves).toHaveLength(12);
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    cranialNerves.forEach((n, i) => {
      expect(n.number).toBe(i + 1);
      expect(n.roman).toBe(romans[i]);
      expect(n.id).toBe(`nc.${romans[i]}`);
    });
  });
  it('cada par tiene origen real y aparente, salida, componentes, exploración y lesión', () => {
    for (const n of cranialNerves) {
      for (const k of ['realOrigin', 'apparentOrigin', 'exit', 'exam', 'lesion', 'nameLa'] as const) expect(n[k], `${n.id}.${k}`).toBeTruthy();
      expect(n.components.length).toBeGreaterThan(0);
    }
  });
  it('el IV es el único que emerge por la cara dorsal', () => {
    expect(cranialNerves.filter((n) => n.emergenceSurface === 'dorsal').map((n) => n.roman)).toEqual(['IV']);
  });
  it('orificios de salida clásicos', () => {
    const exit = (r: string) => cranialNerves.find((n) => n.roman === r)!.exit.toLowerCase();
    expect(exit('I')).toContain('cribosa');
    expect(exit('II')).toContain('canal óptico');
    for (const r of ['III', 'IV', 'VI']) expect(exit(r)).toContain('fisura orbitaria superior');
    expect(exit('V')).toMatch(/redondo/);
    expect(exit('V')).toMatch(/oval/);
    expect(exit('VII')).toContain('estilomastoideo');
    for (const r of ['IX', 'X', 'XI']) expect(exit(r)).toContain('yugular');
    expect(exit('XII')).toContain('hipogloso');
  });
  it('pares sensitivos especiales y parasimpáticos', () => {
    const comp = (r: string) => cranialNerves.find((n) => n.roman === r)!.components;
    expect(comp('II')).toEqual(['ASE']);
    expect(comp('VIII')).toEqual(['ASE']);
    const withEVG = cranialNerves.filter((n) => n.components.includes('EVG')).map((n) => n.roman);
    expect(withEVG).toEqual(['III', 'VII', 'IX', 'X']);
  });
  it('el esquema del tronco dibuja los 12 pares', () => {
    expect(NERVES.map((n) => n.roman)).toEqual(cranialNerves.map((n) => n.roman));
    expect(NERVES.filter((n) => n.dorsal).map((n) => n.roman)).toEqual(['IV']);
  });
});

describe('31 pares espinales', () => {
  it('8 C + 12 T + 5 L + 5 S + 1 Co = 31, índices consecutivos', () => {
    expect(spinalNerves).toHaveLength(31);
    const count = (r: string) => spinalNerves.filter((s) => s.region === r).length;
    expect([count('cervical'), count('toracica'), count('lumbar'), count('sacra'), count('coccigea')]).toEqual([8, 12, 5, 5, 1]);
    spinalNerves.forEach((s, i) => expect(s.index).toBe(i + 1));
    expect(new Set(spinalNerves.map((s) => s.segment)).size).toBe(31);
  });
  it('salida: C1–C7 por encima, C8 entre C7 y T1, T1–L5 por debajo de su vértebra', () => {
    for (const s of spinalNerves) {
      if (s.segment === 'C1') expect(s.exit).toMatch(/occipital/);
      else if (s.region === 'cervical' && s.segment !== 'C8') expect(s.exit).toMatch(/^Por encima de la vértebra/);
      else if (s.segment === 'C8') expect(s.exit).toMatch(/C7 y T1/);
      else if (s.region === 'toracica' || s.region === 'lumbar') expect(s.exit).toMatch(/^Por debajo de la vértebra/);
    }
  });
  it('distingue segmento medular de nivel vertebral (segmentos lumbosacros por encima de L2)', () => {
    for (const s of spinalNerves.filter((x) => ['lumbar', 'sacra', 'coccigea'].includes(x.region))) {
      expect(s.segmentVertebralLevel).toMatch(/^(T1[0-2]|L1)/);
    }
    expect(spinalNerves.find((s) => s.segment === 'L1')!.segmentVertebralLevel).toBe('T10');
  });
  it('dermatomas clave', () => {
    const d = (seg: string) => spinalNerves.find((s) => s.segment === seg)!.dermatome.toLowerCase();
    expect(d('C6')).toContain('pulgar');
    expect(d('C7')).toContain('medio');
    expect(d('C8')).toContain('meñique');
    expect(d('T4')).toContain('pezón');
    expect(d('T10')).toContain('ombligo');
    expect(d('L4')).toContain('maléolo medial');
    expect(d('S1')).toContain('lateral');
  });
  it('raíces de los plexos coinciden con la asignación de los nervios', () => {
    const roots = (id: string) => plexuses.find((p) => p.id === id)!.roots;
    expect(roots('pl.cervical')).toEqual(['C1', 'C2', 'C3', 'C4']);
    expect(roots('pl.braquial')).toEqual(['C5', 'C6', 'C7', 'C8', 'T1']);
    expect(roots('pl.lumbar')).toContain('L4');
    expect(roots('pl.sacro')).toEqual(['L4', 'L5', 'S1', 'S2', 'S3', 'S4']);
    for (const s of spinalNerves.filter((x) => x.plexus === 'braquial')) expect(roots('pl.braquial')).toContain(s.segment);
    // Excepción anatómica real: el nervio frénico recibe C5, que pertenece a las raíces del plexo braquial.
    const exceptions = new Set(['pl.cervical/Nervio frénico/C5']);
    for (const p of plexuses) for (const b of p.branches) for (const r of b.roots) if (!exceptions.has(`${p.id}/${b.name}/${r}`)) expect(p.roots, `${p.id}/${b.name}`).toContain(r);
  });
});

describe('vías y decusaciones', () => {
  const t = (id: string) => tracts.find((x) => x.id === id)!;
  it('niveles de decusación de las vías principales', () => {
    expect(t('via.columna-dorsal-lemnisco-medial').decussation.level).toBe('bulbo');
    expect(t('via.espinotalamica').decussation.level).toBe('medula-segmentaria');
    expect(t('via.corticoespinal-lateral').decussation.level).toBe('bulbo-caudal');
    expect(t('via.espinocerebelosa-posterior').decussation.level).toBe('ninguna');
    expect(t('via.corticobulbar').decussation.level).toBe('bilateral');
  });
  it('las ascendentes tienen 1.ª neurona en ganglio sensitivo y las descendentes nacen en el encéfalo', () => {
    for (const x of tracts.filter((y) => y.direction === 'ascendente')) expect(x.neurons[0].soma).toMatch(/[Gg]anglio/);
    for (const x of tracts.filter((y) => y.direction === 'descendente')) expect(x.neurons[0].soma).not.toMatch(/[Gg]anglio/);
  });
});

describe('integridad del contenido', () => {
  it('IDs de fichas únicos y campos mínimos', () => {
    expect(new Set(fichas.map((f) => f.id)).size).toBe(fichas.length);
    for (const f of fichas) {
      expect(f.nameEs, f.id).toBeTruthy();
      expect(f.description, f.id).toBeTruthy();
      expect(f.sources.length, f.id).toBeGreaterThan(0);
    }
  });
  it('ninguna ficha declara revisión experta (no se ha realizado)', () => {
    expect(fichas.filter((f) => f.review === 'revisado-experto')).toHaveLength(0);
    expect(lessons.filter((f) => f.review === 'revisado-experto')).toHaveLength(0);
  });
  it('todas las referencias cruzadas resuelven', () => {
    for (const f of fichas) {
      for (const s of f.sources) expect(sourceById.has(s), `${f.id} → fuente ${s}`).toBe(true);
      for (const r of f.related ?? []) expect(fichaById.has(r), `${f.id} → ${r}`).toBe(true);
    }
    for (const l of lessons) {
      for (const s of l.sections) for (const id of s.fichas ?? []) expect(fichaById.has(id), `${l.id} → ${id}`).toBe(true);
      for (const lab of l.labs ?? []) expect(LABS.some((x) => x.id === lab), `${l.id} → lab ${lab}`).toBe(true);
    }
    for (const q of quiz) if (q.ficha) expect(fichaById.has(q.ficha), q.id).toBe(true);
    for (const c of allFlashcards) if (c.ficha) expect(fichaById.has(c.ficha), c.id).toBe(true);
    for (const c of cases) for (const id of c.fichas) expect(fichaById.has(id), c.id).toBe(true);
    for (const g of glossary) if (g.ficha) expect(fichaById.has(g.ficha), g.term).toBe(true);
    for (const v of VIEWS) for (const s of v.shapes) if (s.ficha) expect(fichaById.has(s.ficha), `${v.id}/${s.id}`).toBe(true);
  });
  it('preguntas: respuesta válida y explicación por opción', () => {
    expect(new Set(quiz.map((q) => q.id)).size).toBe(quiz.length);
    for (const q of quiz) {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(q.why).toHaveLength(q.options.length);
      q.why.forEach((w, i) => (i === q.answer ? null : expect(w, `${q.id} opción ${i}`).toBeTruthy()));
    }
  });
  it('flashcards con IDs únicos y casos con respuestas válidas', () => {
    expect(new Set(allFlashcards.map((c) => c.id)).size).toBe(allFlashcards.length);
    for (const c of cases) for (const s of c.steps) expect(s.answer).toBeLessThan(s.options.length);
  });
  it('los enlaces del tutor apuntan a rutas existentes', () => {
    const valid = /^#\/(lab\/[a-z]+|ficha\/[\w.-]+|leccion\/[\w.-]+|espinales|plexos|flashcards|lecciones|glosario|ajustes|fuentes|casos)$/;
    for (const e of tutorEntries) for (const l of e.links ?? []) {
      expect(l.to, e.id).toMatch(valid);
      const [, kind, id] = l.to.match(/^#\/(\w+)\/?(.*)$/)!;
      if (kind === 'ficha') expect(fichaById.has(id)).toBe(true);
      if (kind === 'lab') expect(LABS.some((x) => x.id === id)).toBe(true);
    }
  });
  it('fuentes: estado de licencia honesto y nada importado de terceros', () => {
    for (const s of sources) expect(s.imported).toBe(false);
    expect(sources.find((s) => s.id === 'z-anatomy')!.licenseStatus).toBe('verificada');
    expect(sources.find((s) => s.id === 'bluelink')!.licenseStatus).toBe('restringida');
  });
});

describe('esquemas: lateralidad (convención radiológica)', () => {
  it('en vistas axial/coronal/médula la izquierda del observador es el lado derecho del paciente', () => {
    for (const v of VIEWS.filter((x) => ['axial', 'coronal', 'transversal'].includes(x.plane))) {
      expect(v.orientation.left).toMatch(/[Dd]erech/);
      for (const s of v.shapes.filter((x) => x.side)) {
        const x = s.ellipse ? s.ellipse[0] : s.lx;
        if (s.side === 'der') expect(x, `${v.id}/${s.id}`).toBeLessThanOrEqual(200);
        else expect(x, `${v.id}/${s.id}`).toBeGreaterThanOrEqual(200);
      }
    }
  });
  it('cada estructura simétrica aparece en ambos lados', () => {
    for (const v of VIEWS) {
      const der = v.shapes.filter((s) => s.side === 'der').map((s) => s.id.replace(/-der$/, ''));
      const izq = v.shapes.filter((s) => s.side === 'izq').map((s) => s.id.replace(/-izq$/, ''));
      expect(der.sort()).toEqual(izq.sort());
    }
  });
});
