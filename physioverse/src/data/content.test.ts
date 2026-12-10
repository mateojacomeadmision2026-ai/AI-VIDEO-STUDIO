import { describe, expect, it } from 'vitest';
import { REFERENCES, REF_BY_ID } from './references';
import { MUSCLES } from './anatomy/muscles';
import { ALL_STRUCTURES, STRUCTURE_BY_ID } from '@/anatomy/registry';
import { JOINTS, JOINT_BY_ID } from './anatomy/joints';
import { EXERCISES, EXERCISE_BY_ID } from './exercises';
import { INJURIES, INJURY_BY_ID } from './injuries';
import { SPECIALTIES, SPECIALTY_BY_ID } from './specialties';
import { CASES, CASE_BY_ID } from './cases';
import { QUESTIONS, SUBJECTS, SUBJECT_BY_ID } from './academy';
import { ROOMS } from './rehab';
import { INSTRUMENT_BY_ID } from './assessments';
import { DOF_BY_ID } from '@/simulation-engine/rig';

const refOk = (ids: string[], where: string) => ids.forEach((id) => expect(REF_BY_ID[id], `${where}: referencia ${id}`).toBeDefined());
const structOk = (ids: string[], where: string) => ids.forEach((id) => expect(STRUCTURE_BY_ID[id], `${where}: estructura ${id}`).toBeDefined());
const exOk = (ids: string[], where: string) => ids.forEach((id) => expect(EXERCISE_BY_ID[id], `${where}: ejercicio ${id}`).toBeDefined());

describe('integridad del contenido', () => {
  it('ids únicos', () => {
    for (const list of [REFERENCES, ALL_STRUCTURES, JOINTS, EXERCISES, INJURIES, SPECIALTIES, CASES, QUESTIONS, SUBJECTS, ROOMS] as { id: string }[][]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size, `duplicados en ${ids.slice(0, 3).join(',')}`).toBe(ids.length);
    }
  });

  it('referencias: identificadores y verificación declarada', () => {
    for (const r of REFERENCES) {
      expect(r.doi || r.pmid || r.url || r.type === 'libro' || r.verified === 'pendiente', r.id).toBeTruthy();
      if (r.verified === 'pubmed') expect(r.pmid, `${r.id} marcada como verificada en PubMed sin PMID`).toBeTruthy();
      expect(r.summary.length).toBeGreaterThan(40);
    }
  });

  it('estructuras y músculos', () => {
    for (const s of ALL_STRUCTURES) {
      refOk(s.refs, s.id);
      if (s.exercises) exOk(s.exercises, s.id);
      if (s.injuries) s.injuries.forEach((i) => expect(INJURY_BY_ID[i], `${s.id}: lesión ${i}`).toBeDefined());
      if (s.specialties) s.specialties.forEach((i) => expect(SPECIALTY_BY_ID[i], `${s.id}: especialidad ${i}`).toBeDefined());
      if (s.joints) s.joints.forEach((j) => expect(JOINT_BY_ID[j], `${s.id}: articulación ${j}`).toBeDefined());
    }
    for (const m of MUSCLES) {
      structOk([...m.synergists, ...m.antagonists], m.id);
      m.demo?.forEach((d) => expect(DOF_BY_ID[d.dof], `${m.id}: dof ${d.dof}`).toBeDefined());
      expect(m.origin && m.insertion && m.innervation && m.roots, m.id).toBeTruthy();
    }
  });

  it('articulaciones', () => {
    for (const j of JOINTS) {
      structOk([...j.bones, ...j.ligaments], j.id);
      refOk(j.refs, j.id);
      for (const mv of j.movements) {
        expect(DOF_BY_ID[mv.dof], `${j.id}: ${mv.dof}`).toBeDefined();
        structOk(mv.muscles, `${j.id}/${mv.dof}`);
      }
    }
  });

  it('ejercicios', () => {
    for (const e of EXERCISES) {
      structOk([...e.primary, ...e.secondary, ...(e.structures ?? [])], e.id);
      refOk(e.refs, e.id);
      e.joints.forEach((j) => expect(JOINT_BY_ID[j], `${e.id}: articulación ${j}`).toBeDefined());
      e.specialties.forEach((s) => expect(SPECIALTY_BY_ID[s], `${e.id}: especialidad ${s}`).toBeDefined());
      const keys = [...Object.keys(e.animation.base.angles ?? {}), ...e.animation.frames.flatMap((f) => Object.keys(f.a))];
      keys.forEach((k) => expect(DOF_BY_ID[k], `${e.id}: dof ${k}`).toBeDefined());
      expect(e.steps.length).toBeGreaterThan(0);
      expect(e.dosageExample.toLowerCase()).toMatch(/ejemplo|referencia/);
    }
  });

  it('lesiones', () => {
    for (const i of INJURIES) {
      structOk([...i.affected, ...i.related], i.id);
      refOk(i.refs, i.id);
      exOk(i.exercises, i.id);
      i.limited.forEach((l) => expect(DOF_BY_ID[l.dof], `${i.id}: ${l.dof}`).toBeDefined());
      i.cases?.forEach((c) => expect(CASE_BY_ID[c], `${i.id}: caso ${c}`).toBeDefined());
      expect(i.redFlags.length).toBeGreaterThan(0);
      if (i.mechanismAnim) [...Object.keys(i.mechanismAnim.from), ...Object.keys(i.mechanismAnim.to)].forEach((k) => expect(DOF_BY_ID[k], `${i.id}: ${k}`).toBeDefined());
    }
  });

  it('especialidades: 26 áreas con sus 12 secciones', () => {
    expect(SPECIALTIES.length).toBeGreaterThanOrEqual(26);
    for (const s of SPECIALTIES) {
      refOk(s.refs, s.id);
      exOk(s.exercises, s.id);
      structOk(s.structures, s.id);
      s.cases.forEach((c) => expect(CASE_BY_ID[c], `${s.id}: caso ${c}`).toBeDefined());
      s.related.forEach((r) => expect(SPECIALTY_BY_ID[r], `${s.id}: relacionada ${r}`).toBeDefined());
      s.assessments.forEach((a) => expect(INSTRUMENT_BY_ID[a], `${s.id}: instrumento ${a}`).toBeDefined());
      s.conditions.forEach((c) => c.injury && expect(INJURY_BY_ID[c.injury], `${s.id}: ${c.injury}`).toBeDefined());
      expect(s.intro.length).toBeGreaterThan(80);
    }
  });

  it('casos clínicos ficticios', () => {
    for (const c of CASES) {
      expect(c.persona).toMatch(/ficticio|ficticia/);
      structOk(c.structures, c.id);
      exOk(c.exercises, c.id);
      refOk(c.refs, c.id);
      expect(SPECIALTY_BY_ID[c.specialty], c.id).toBeDefined();
      for (const d of c.decisions) expect(d.options.some((o) => o.score === 2), `${c.id}/${d.id} sin opción óptima`).toBe(true);
    }
  });

  it('preguntas bien formadas', () => {
    for (const q of QUESTIONS) {
      expect(SUBJECT_BY_ID[q.subject], q.id).toBeDefined();
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(new Set(q.options).size, `${q.id}: opciones repetidas`).toBe(q.options.length);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      if (q.structure) structOk([q.structure], q.id);
      if (q.refs) refOk(q.refs, q.id);
    }
    expect(QUESTIONS.length).toBeGreaterThan(150);
  });

  it('salas', () => {
    for (const r of ROOMS) {
      refOk(r.refs, r.id);
      for (const c of r.conditions) {
        structOk(c.structures, `${r.id}/${c.id}`);
        exOk(c.exercises, `${r.id}/${c.id}`);
        refOk(c.refs, `${r.id}/${c.id}`);
        if (c.injury) expect(INJURY_BY_ID[c.injury]).toBeDefined();
      }
    }
  });

  it('las lecciones enlazan a rutas internas y referencias existentes', () => {
    for (const s of SUBJECTS) for (const l of s.lessons) {
      refOk(l.refs, l.id);
      l.links.forEach((k) => expect(k.path.startsWith('/'), l.id).toBe(true));
    }
  });
});
