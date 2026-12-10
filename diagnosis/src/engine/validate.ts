import { hasTest } from '@/data/testCatalog';
import { getReference } from '@/data/references';
import type { ClinicalCase } from './types';

/**
 * Validación de integridad de un caso. Comprueba que todas las referencias cruzadas existen y
 * que el caso es completable. Se ejecuta en las pruebas automáticas para todo el catálogo.
 */
export function validateCase(c: ClinicalCase, opts: { lessonIds?: Set<string>; organIds?: Set<string> } = {}): string[] {
  const errors: string[] = [];
  const e = (m: string) => errors.push(`[${c.id}] ${m}`);
  const clueIds = new Set(c.clues.map((x) => x.id));
  if (clueIds.size !== c.clues.length) e('pistas con id duplicado');
  const checkClues = (list: string[] | undefined, where: string) => {
    for (const id of list ?? []) if (!clueIds.has(id)) e(`pista inexistente «${id}» en ${where}`);
  };
  checkClues(c.initialClues, 'initialClues');
  const unique = (arr: { id: string }[], where: string) => {
    const s = new Set(arr.map((x) => x.id));
    if (s.size !== arr.length) e(`ids duplicados en ${where}`);
  };
  unique(c.history, 'history');
  unique(c.exam, 'exam');
  unique(c.diagnoses, 'diagnoses');
  unique(c.actions, 'actions');
  for (const h of c.history) checkClues(h.clues, `history.${h.id}`);
  for (const x of c.exam) checkClues(x.clues, `exam.${x.id}`);
  const testIds = new Set<string>();
  for (const t of c.tests) {
    if (!hasTest(t.test)) e(`prueba inexistente «${t.test}»`);
    if (testIds.has(t.test)) e(`prueba duplicada «${t.test}»`);
    testIds.add(t.test);
    checkClues(t.clues, `tests.${t.test}`);
  }
  const dxIds = new Set(c.diagnoses.map((d) => d.id));
  for (const d of c.diagnoses) {
    checkClues(d.supports, `diagnoses.${d.id}.supports`);
    checkClues(d.against, `diagnoses.${d.id}.against`);
  }
  if (!dxIds.has(c.correctDiagnosis)) e('el diagnóstico correcto no está en la lista');
  for (const d of c.acceptableDiagnoses ?? []) if (!dxIds.has(d)) e(`diagnóstico aceptable inexistente «${d}»`);
  for (const d of c.keyDifferentials) {
    if (!dxIds.has(d)) e(`diferencial clave inexistente «${d}»`);
    if (d === c.correctDiagnosis) e('el diagnóstico correcto no puede ser diferencial clave');
  }
  if (c.diagnoses.length < 3) e('se necesitan al menos 3 opciones diagnósticas');
  const correct = c.diagnoses.find((d) => d.id === c.correctDiagnosis);
  if (correct && correct.supports.length < 3) e('el diagnóstico correcto debe apoyarse en ≥3 pistas (no una sola pista decisiva)');
  // Cada pista que apoya el diagnóstico correcto debe poder descubrirse.
  const discoverable = new Set<string>([...c.initialClues]);
  for (const h of c.history) h.clues?.forEach((x) => discoverable.add(x));
  for (const x of c.exam) x.clues?.forEach((y) => discoverable.add(y));
  for (const t of c.tests) t.clues?.forEach((y) => discoverable.add(y));
  for (const a of c.actions) {
    checkClues(a.clues, `actions.${a.id}`);
    a.clues?.forEach((y) => discoverable.add(y));
  }
  for (const id of clueIds) if (!discoverable.has(id)) e(`la pista «${id}» no puede descubrirse`);
  const actionIds = new Set(c.actions.map((a) => a.id));
  if (!c.actions.some((a) => a.rating === 'esencial')) e('debe existir al menos una acción esencial');
  for (const a of c.actions) for (const r of a.resolves ?? []) if (!c.emergency?.deterioration.some((d) => d.id === r)) e(`resolves «${r}» no existe`);
  if (c.emergency) {
    const em = c.emergency;
    for (const id of em.criticalActions) if (!actionIds.has(id) && !hasTest(id)) e(`medida crítica inexistente «${id}»`);
    for (const r of em.deterioration) for (const id of r.unlessActions) if (!actionIds.has(id) && !hasTest(id)) e(`unlessActions «${id}» inexistente`);
    if (em.timeLimit <= em.criticalWindow) e('timeLimit debe superar criticalWindow');
  }
  for (const r of c.references) if (!getReference(r)) e(`referencia inexistente «${r}»`);
  if (c.references.length === 0) e('sin referencias');
  if (opts.lessonIds) for (const l of c.relatedLessons) if (!opts.lessonIds.has(l)) e(`lección inexistente «${l}»`);
  if (opts.organIds) for (const o of c.relatedOrgans) if (!opts.organIds.has(o)) e(`órgano inexistente «${o}»`);
  return errors;
}
