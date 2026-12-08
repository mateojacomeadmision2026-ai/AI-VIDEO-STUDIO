import { describe, expect, it } from 'vitest';
import { db, getCivilization, getEvent, getPerson, getPlace, getSource, personRange, search, eventsInWindow, civilizationsAt, neighborhood, discoveryOfDay } from './repository';
import { MAX_YEAR, MIN_YEAR, astroFromBC, rangeEnd } from '@/domain/time/dates';
import { correctOrder } from '@/domain/quiz/scoring';

const CERTAINTIES = ['confirmado', 'aproximado', 'debatido', 'desconocido'];
const records = () => [...db.events, ...db.civilizations, ...db.people, ...db.places, ...db.boundaries, ...db.routes];

describe('objetivos de contenido', () => {
  it('cumple los mínimos verificados', () => {
    expect(db.events.length).toBeGreaterThanOrEqual(40);
    expect(db.civilizations.length).toBeGreaterThanOrEqual(15);
    expect(db.people.length).toBeGreaterThanOrEqual(20);
    expect(db.places.length).toBeGreaterThanOrEqual(10);
    expect(db.quiz.length).toBeGreaterThanOrEqual(30);
  });

  it('distribuye contenido entre regiones', () => {
    const regions = new Set(db.events.flatMap((e) => e.regions));
    for (const r of ['africa', 'europa', 'oriente-medio', 'asia-sur', 'asia-este', 'oceania', 'mesoamerica', 'america-sur', 'caribe']) {
      expect(regions.has(r as never), r).toBe(true);
    }
  });
});

describe('integridad referencial', () => {
  it('identificadores únicos', () => {
    // Los identificadores son únicos dentro de cada colección (un lugar y una civilización pueden compartir nombre).
    for (const list of [db.events, db.civilizations, db.people, db.places, db.boundaries, db.routes, db.sources, db.quiz, db.periods]) {
      const ids = list.map((r) => r.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('todo registro tiene fuentes existentes, certeza y revisión', () => {
    for (const r of records()) {
      expect(r.sources.length, r.id).toBeGreaterThan(0);
      for (const s of r.sources) expect(getSource(s), `${r.id} → ${s}`).toBeDefined();
      expect(CERTAINTIES).toContain(r.certainty);
      expect(r.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    for (const p of db.periods) for (const s of p.sources) expect(getSource(s), p.id).toBeDefined();
    for (const q of db.quiz) for (const s of q.sources) expect(getSource(s), q.id).toBeDefined();
  });

  it('las referencias cruzadas existen', () => {
    for (const e of db.events) {
      e.civilizations.forEach((id) => expect(getCivilization(id), `${e.id} civ ${id}`).toBeDefined());
      e.people.forEach((id) => expect(getPerson(id), `${e.id} person ${id}`).toBeDefined());
      e.related.forEach((id) => expect(getEvent(id), `${e.id} related ${id}`).toBeDefined());
      if (e.placeId) expect(getPlace(e.placeId), `${e.id} place`).toBeDefined();
    }
    for (const c of db.civilizations) {
      c.places.forEach((id) => expect(getPlace(id), `${c.id} place ${id}`).toBeDefined());
      c.relations.forEach((r) => expect(getCivilization(r.civilizationId), `${c.id} rel ${r.civilizationId}`).toBeDefined());
    }
    for (const p of db.people) {
      p.civilizations.forEach((id) => expect(getCivilization(id), `${p.id} civ ${id}`).toBeDefined());
      p.places.forEach((id) => expect(getPlace(id), `${p.id} place ${id}`).toBeDefined());
    }
    for (const p of db.places) p.civilizations.forEach((id) => expect(getCivilization(id), `${p.id} civ ${id}`).toBeDefined());
    for (const b of db.boundaries) expect(getCivilization(b.civilizationId), b.id).toBeDefined();
    for (const r of db.routes) {
      r.events.forEach((id) => expect(getEvent(id), `${r.id} ev ${id}`).toBeDefined());
      r.civilizations.forEach((id) => expect(getCivilization(id), `${r.id} civ ${id}`).toBeDefined());
      expect(r.path.length).toBe(r.waypoints.length);
    }
  });

  it('las preguntas son coherentes con la base', () => {
    for (const q of db.quiz) {
      expect(q.explanation.length, q.id).toBeGreaterThan(10);
      if (q.type === 'multiple') expect(q.answer).toBeLessThan(q.options.length);
      if (q.type === 'order') {
        const sorted = correctOrder(q.eventIds, getEvent);
        expect(sorted.length).toBe(q.eventIds.length);
        // Sin empates: el orden correcto debe ser inequívoco.
        const years = sorted.map((id) => getEvent(id)!.date.start.y);
        expect(new Set(years).size, `${q.id}: fechas empatadas`).toBe(years.length);
      }
      if (q.type === 'locate') {
        expect(q.placeIds).toContain(q.answerPlaceId);
        q.placeIds.forEach((id) => expect(getPlace(id), `${q.id} ${id}`).toBeDefined());
      }
      if (q.type === 'match') {
        for (const p of q.pairs) {
          const person = getPerson(p.personId);
          expect(person, p.personId).toBeDefined();
          expect(person!.civilizations, `${q.id}: ${p.personId}`).toContain(p.civilizationId);
        }
      }
    }
  });
});

describe('coherencia temporal y geográfica', () => {
  it('fechas dentro del rango y rangos ordenados', () => {
    const ranges = [
      ...db.events.map((e) => [e.id, e.date] as const),
      ...db.civilizations.map((c) => [c.id, c.period] as const),
      ...db.people.map((p) => [p.id, personRange(p)] as const),
      ...db.boundaries.map((b) => [b.id, b.validity] as const),
      ...db.routes.map((r) => [r.id, r.validity] as const),
    ];
    for (const [id, r] of ranges) {
      expect(r.start.y, id).toBeGreaterThanOrEqual(MIN_YEAR);
      expect(rangeEnd(r), id).toBeLessThanOrEqual(MAX_YEAR);
      expect(rangeEnd(r), id).toBeGreaterThanOrEqual(r.start.y);
      expect(Number.isInteger(r.start.y), id).toBe(true);
    }
  });

  it('las fechas con día o mes son coherentes', () => {
    for (const e of db.events) {
      for (const d of [e.date.start, e.date.end].filter(Boolean)) {
        if (d!.m !== undefined) expect(d!.m).toBeGreaterThanOrEqual(1);
        if (d!.m !== undefined) expect(d!.m).toBeLessThanOrEqual(12);
        if (d!.d !== undefined) expect(d!.m, `${e.id}: día sin mes`).toBeDefined();
        if (d!.approx) expect(d!.precision, `${e.id}: aproximada con precisión de día`).not.toBe('day');
      }
    }
  });

  it('coordenadas válidas', () => {
    const pts = [...db.places.map((p) => p.location), ...db.civilizations.map((c) => c.center), ...db.people.map((p) => p.location), ...db.events.flatMap((e) => (e.location ? [e.location] : []))];
    for (const p of pts) {
      expect(Math.abs(p.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(p.lng)).toBeLessThanOrEqual(180);
    }
  });

  it('las personas viven en el periodo de sus acontecimientos', () => {
    for (const e of db.events) for (const pid of e.people) {
      const r = personRange(getPerson(pid)!);
      expect(rangeEnd(e.date), `${e.id} / ${pid}`).toBeGreaterThanOrEqual(r.start.y - 1);
      expect(e.date.start.y, `${e.id} / ${pid}`).toBeLessThanOrEqual(rangeEnd(r) + 1);
    }
  });

  it('las áreas aproximadas nunca se presentan como fronteras documentadas sin geometría poligonal', () => {
    for (const b of db.boundaries) {
      if (b.kind === 'area-aproximada') expect(b.geometry.type).toBe('circle');
      if (b.kind === 'poligono-documentado') {
        expect(b.geometry.type).toBe('Polygon');
        // Una geometría documentada debe citar el conjunto de datos del que procede.
        expect(b.sources.some((s) => getSource(s)?.kind === 'datos'), b.id).toBe(true);
      }
      expect(b.boundaryNotes.length).toBeGreaterThan(10);
    }
  });
});

describe('consultas', () => {
  it('117 d. C. muestra Roma y Han', () => {
    const ids = civilizationsAt(117).map((c) => c.id);
    expect(ids).toContain('roma');
    expect(ids).toContain('han');
    expect(ids).not.toContain('inca');
  });

  it('2500 a. C. muestra Egipto, Sumeria e Indo', () => {
    const ids = civilizationsAt(astroFromBC(2500)).map((c) => c.id);
    expect(ids).toEqual(expect.arrayContaining(['egipto', 'sumeria', 'indo', 'valdivia']));
  });

  it('1492 incluye la llegada de Colón y sociedades americanas', () => {
    expect(eventsInWindow(1492, 10).map((e) => e.id)).toContain('llegada-colon');
    expect(civilizationsAt(1492).map((c) => c.id)).toEqual(expect.arrayContaining(['inca', 'mexica', 'maya']));
  });

  it('búsqueda insensible a acentos', () => {
    expect(search('atahualpa')[0]?.id).toBe('atahualpa');
    expect(search('tawantinsuyu').some((r) => r.id === 'inca')).toBe(true);
    expect(search('bizancio').some((r) => r.type === 'civilization')).toBe(true);
    expect(search('a')).toEqual([]);
  });

  it('grafo de vecindario', () => {
    const g = neighborhood({ type: 'person', id: 'sucre' });
    expect(g.nodes.some((n) => n.id === 'batalla-pichincha')).toBe(true);
    expect(g.edges.length).toBeGreaterThan(0);
  });

  it('descubrimiento del día es determinista', () => {
    const d = new Date('2026-12-08T12:00:00Z');
    expect(discoveryOfDay(d).id).toBe(discoveryOfDay(d).id);
  });
});
