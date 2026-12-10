/**
 * Validaciones automáticas de coherencia anatómica, de unidades y de contenido.
 * Se ejecutan en Vitest y se muestran en la app (Acerca de → Validación).
 * Comprueban coherencia interna con las reglas anatómicas estándar codificadas aquí;
 * NO equivalen a una revisión experta.
 */
import {
  CASOS, FICHAS, FICHA_BY_ID, FUENTES, GLOSARIO, LECCIONES, MODEL_SPEC, PREGUNTAS, TUTOR,
} from '../content';
import type { Ficha } from '../content/types';
import modelManifest from '../../public/models/model-manifest.json';
import {
  REFERENCE_VOLUMES, capacities, SPIROMETRY_MEASURABLE, saturation, P50_STD, adjustedP50, STD_SHIFT,
  forcedSpirometry, solveVQUnit, inspiredPO2, henderson, po2FromSat, o2Content, CO2_TRANSPORT,
} from '../lib/physiology';

export interface CheckResult { id: string; grupo: string; descripcion: string; ok: boolean; detalle?: string }

const results: CheckResult[] = [];
function check(grupo: string, id: string, descripcion: string, fn: () => true | string): void {
  let r: true | string;
  try { r = fn(); } catch (e) { r = `Excepción: ${(e as Error).message}`; }
  results.push({ id, grupo, descripcion, ok: r === true, detalle: r === true ? undefined : r });
}

const f = (id: string): Ficha => {
  const x = FICHA_BY_ID.get(id);
  if (!x) throw new Error(`Falta la ficha ${id}`);
  return x;
};
const eqSet = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

export function runChecks(): CheckResult[] {
  results.length = 0;

  // ----- Lóbulos y cisuras -------------------------------------------------
  check('Lóbulos y cisuras', 'lobulos-derecho', 'El pulmón derecho tiene 3 lóbulos: superior, medio e inferior', () =>
    eqSet(f('pulmon-derecho').lobulos ?? [], ['lobulo-superior-derecho', 'lobulo-medio', 'lobulo-inferior-derecho']) || 'Lista de lóbulos incorrecta');
  check('Lóbulos y cisuras', 'lobulos-izquierdo', 'El pulmón izquierdo tiene 2 lóbulos: superior e inferior', () =>
    eqSet(f('pulmon-izquierdo').lobulos ?? [], ['lobulo-superior-izquierdo', 'lobulo-inferior-izquierdo']) || 'Lista de lóbulos incorrecta');
  check('Lóbulos y cisuras', 'cisuras-derecho', 'Pulmón derecho: cisuras oblicua y horizontal', () =>
    eqSet(f('pulmon-derecho').cisuras ?? [], ['cisura-oblicua-d', 'cisura-horizontal']) || 'Cisuras derechas incorrectas');
  check('Lóbulos y cisuras', 'cisuras-izquierdo', 'Pulmón izquierdo: solo cisura oblicua (sin horizontal)', () =>
    eqSet(f('pulmon-izquierdo').cisuras ?? [], ['cisura-oblicua-i']) || 'Cisuras izquierdas incorrectas');
  check('Lóbulos y cisuras', 'horizontal-separa', 'La cisura horizontal separa lóbulo superior derecho y lóbulo medio', () =>
    eqSet(f('cisura-horizontal').separa ?? [], ['lobulo-superior-derecho', 'lobulo-medio']) || 'Relación incorrecta');
  check('Lóbulos y cisuras', 'oblicua-i-separa', 'La cisura oblicua izquierda separa lóbulos superior e inferior izquierdos', () =>
    eqSet(f('cisura-oblicua-i').separa ?? [], ['lobulo-superior-izquierdo', 'lobulo-inferior-izquierdo']) || 'Relación incorrecta');
  check('Lóbulos y cisuras', 'lobulo-pulmon', 'Cada lóbulo pertenece al pulmón que lo lista y comparte lateralidad', () => {
    for (const lung of ['pulmon-derecho', 'pulmon-izquierdo']) {
      for (const l of f(lung).lobulos ?? []) {
        const lobe = f(l);
        if (lobe.pulmon !== lung) return `${l} indica pulmón ${lobe.pulmon}`;
        if (lobe.lado !== f(lung).lado) return `${l} con lateralidad ${lobe.lado}`;
      }
    }
    return true;
  });
  check('Lóbulos y cisuras', 'lingula', 'La língula pertenece al lóbulo superior izquierdo (S4–S5)', () =>
    (f('lingula').lobulo === 'lobulo-superior-izquierdo' && eqSet(f('lingula').segmentos ?? [], ['seg-i-4', 'seg-i-5'])) || 'Relación incorrecta');

  // ----- Segmentos ---------------------------------------------------------
  const segs = FICHAS.filter((x) => x.categoria === 'segmento');
  check('Segmentos', 'seg-derecho-10', 'Pulmón derecho: 10 segmentos S1–S10', () => {
    const codes = segs.filter((s) => s.lado === 'derecho').map((s) => s.codigo).sort();
    const exp = Array.from({ length: 10 }, (_, i) => `S${i + 1}`).sort();
    return eqSet(codes as string[], exp) || `Códigos: ${codes.join(', ')}`;
  });
  check('Segmentos', 'seg-izquierdo', 'Pulmón izquierdo: S1+2, S3, S4, S5, S6, S7+8, S9, S10 (8 segmentos con fusiones habituales)', () => {
    const codes = segs.filter((s) => s.lado === 'izquierdo').map((s) => s.codigo as string);
    return eqSet(codes, ['S1+2', 'S3', 'S4', 'S5', 'S6', 'S7+8', 'S9', 'S10']) || `Códigos: ${codes.join(', ')}`;
  });
  check('Segmentos', 'seg-lobulo-bidir', 'Cada segmento figura en la lista de su lóbulo y viceversa', () => {
    for (const s of segs) if (!(f(s.lobulo!).segmentos ?? []).includes(s.id)) return `${s.id} no aparece en ${s.lobulo}`;
    for (const lobe of FICHAS.filter((x) => x.categoria === 'lobulo')) {
      for (const sid of lobe.segmentos ?? []) if (f(sid).lobulo !== lobe.id) return `${sid} listado en ${lobe.id} pero indica ${f(sid).lobulo}`;
    }
    return true;
  });
  check('Segmentos', 'seg-lateralidad', 'Lateralidad del segmento coherente con su lóbulo y su ID', () => {
    for (const s of segs) {
      const lobe = f(s.lobulo!);
      if (lobe.lado !== s.lado) return `${s.id}: ${s.lado} vs lóbulo ${lobe.lado}`;
      if ((s.id.startsWith('seg-d') ? 'derecho' : 'izquierdo') !== s.lado) return `${s.id}: ID y lado no coinciden`;
    }
    return true;
  });
  check('Segmentos', 'seg-medio-lingula', 'S4–S5 son lóbulo medio a la derecha y língula (lóbulo superior) a la izquierda', () =>
    (f('seg-d-4').lobulo === 'lobulo-medio' && f('seg-d-5').lobulo === 'lobulo-medio' && f('seg-i-4').lobulo === 'lobulo-superior-izquierdo' && f('seg-i-5').lobulo === 'lobulo-superior-izquierdo') || 'Asignación incorrecta');

  // ----- Modelo 3D esquemático --------------------------------------------
  const spec = MODEL_SPEC;
  const obl = spec.fissures.oblicua;
  const hor = spec.fissures.horizontal.h;
  const classify = (lung: 'derecho' | 'izquierdo', c: number[]) => {
    const above = c[1] > obl.a + obl.b * c[2];
    if (lung === 'derecho') return !above ? 'lobulo-inferior-derecho' : c[1] > hor ? 'lobulo-superior-derecho' : 'lobulo-medio';
    return above ? 'lobulo-superior-izquierdo' : 'lobulo-inferior-izquierdo';
  };
  check('Modelo 3D', 'modelo-seg-lobulo', 'En el modelo, el centroide de cada segmento cae en el lóbulo correcto según los planos de las cisuras', () => {
    for (const [id, s] of Object.entries(spec.segments)) {
      const lung = id.startsWith('seg-d') ? 'derecho' : 'izquierdo';
      const got = classify(lung, s.c);
      if (got !== s.lobe) return `${id}: cae en ${got}, especificado ${s.lobe}`;
      if (f(id).lobulo !== s.lobe) return `${id}: modelo ${s.lobe} vs ficha ${f(id).lobulo}`;
    }
    return true;
  });
  check('Modelo 3D', 'modelo-ids', 'Todas las mallas del GLB tienen ficha', () => {
    const missing = modelManifest.ids.filter((id) => !FICHA_BY_ID.has(id));
    return missing.length === 0 || `Sin ficha: ${missing.join(', ')}`;
  });
  check('Modelo 3D', 'fichas-modelo', 'Toda ficha marcada con modelo 3D tiene malla en el GLB', () => {
    const missing = FICHAS.filter((x) => x.modelo3d && !modelManifest.ids.includes(x.id)).map((x) => x.id);
    return missing.length === 0 || `Sin malla: ${missing.join(', ')}`;
  });
  check('Modelo 3D', 'modelo-lado', 'Posición lateral del modelo coherente: pulmón derecho en x < 0 y bronquios derechos en x ≤ 0', () => {
    if (spec.lungs.derecho.center[0] >= 0 || spec.lungs.izquierdo.center[0] <= 0) return 'Centros pulmonares invertidos';
    for (const a of spec.airway) {
      const fi = FICHA_BY_ID.get(a.id);
      if (!fi) continue;
      if (fi.lado === 'derecho' && a.to[0] > 0) return `${a.id} termina en x > 0`;
      if (fi.lado === 'izquierdo' && a.to[0] < 0) return `${a.id} termina en x < 0`;
    }
    return true;
  });
  check('Modelo 3D', 'modelo-diafragma', 'Cúpula diafragmática derecha más alta que la izquierda', () =>
    spec.diaphragm.rightApexY > spec.diaphragm.leftApexY || 'Cúpulas invertidas');

  // ----- Árbol bronquial ---------------------------------------------------
  const bronchi = FICHAS.filter((x) => x.categoria === 'bronquio' && x.id !== 'traquea');
  check('Árbol bronquial', 'arbol-padres', 'Todos los bronquios tienen un padre existente', () => {
    for (const b of bronchi) if (!b.padre || !FICHA_BY_ID.has(b.padre)) return `${b.id}: padre ${b.padre}`;
    return true;
  });
  check('Árbol bronquial', 'arbol-raiz', 'Todo bronquio desciende de la tráquea sin ciclos', () => {
    for (const b of bronchi) {
      const seen = new Set<string>();
      let cur: Ficha | undefined = b;
      while (cur && cur.id !== 'traquea') {
        if (seen.has(cur.id)) return `Ciclo en ${b.id}`;
        seen.add(cur.id);
        cur = cur.padre ? FICHA_BY_ID.get(cur.padre) : undefined;
      }
      if (!cur) return `${b.id} no alcanza la tráquea`;
    }
    return true;
  });
  check('Árbol bronquial', 'arbol-lateralidad', 'Un bronquio lateralizado nunca cuelga de un bronquio del lado opuesto', () => {
    for (const b of bronchi) {
      const p = f(b.padre!);
      if (p.lado !== 'impar' && p.lado !== b.lado) return `${b.id} (${b.lado}) cuelga de ${p.id} (${p.lado})`;
    }
    return true;
  });
  check('Árbol bronquial', 'arbol-generacion', 'La generación aumenta en 1 respecto al padre', () => {
    for (const b of bronchi) {
      const p = f(b.padre!);
      if (b.generacion !== undefined && p.generacion !== undefined && b.generacion !== p.generacion + 1) return `${b.id}: ${b.generacion} vs padre ${p.generacion}`;
    }
    return true;
  });
  check('Árbol bronquial', 'arbol-segmentario-lobulo', 'Cada bronquio segmentario nace de un bronquio de su mismo lóbulo y ventila su segmento', () => {
    for (const b of bronchi.filter((x) => x.id.startsWith('bronq-seg-'))) {
      const seg = f(b.id.replace('bronq-', ''));
      const p = f(b.padre!);
      if (p.lobulo !== seg.lobulo) return `${b.id}: padre en ${p.lobulo}, segmento en ${seg.lobulo}`;
      if (b.lobulo !== seg.lobulo) return `${b.id}: lóbulo ${b.lobulo} ≠ ${seg.lobulo}`;
      if ((spec.segmentalParents as Record<string, string>)[seg.id] !== b.padre) return `${b.id}: el modelo usa otro padre`;
    }
    return true;
  });
  check('Árbol bronquial', 'arbol-lobares', 'Bronquios lobares: 3 a la derecha y 2 a la izquierda', () => {
    const lob = FICHAS.filter((x) => x.id.startsWith('bronq-lobar-'));
    const d = lob.filter((x) => x.lado === 'derecho').length;
    const i = lob.filter((x) => x.lado === 'izquierdo').length;
    return (d === 3 && i === 2) || `${d} derechos, ${i} izquierdos`;
  });
  check('Árbol bronquial', 'arbol-principal-derecho', 'El bronquio principal derecho es más corto, ancho y vertical que el izquierdo (modelo)', () => {
    const d = spec.airway.find((a) => a.id === 'bronq-principal-d')!;
    const i = spec.airway.find((a) => a.id === 'bronq-principal-i')!;
    const len = (a: typeof d) => Math.hypot(a.to[0] - a.from[0], a.to[1] - a.from[1], a.to[2] - a.from[2]);
    const angle = (a: typeof d) => Math.atan2(Math.abs(a.to[0] - a.from[0]), Math.abs(a.to[1] - a.from[1]));
    if (!(len(d) < len(i))) return 'No es más corto';
    if (!(d.r > i.r)) return 'No es más ancho';
    if (!(angle(d) < angle(i))) return 'No es más vertical';
    return true;
  });

  // ----- Relaciones hiliares (modelo) -------------------------------------
  const vessel = (id: string) => spec.vessels.filter((v) => v.id === id).flatMap((v) => v.points);
  check('Hilio', 'hilio-derecho', 'Hilio derecho: bronquio lobar superior por encima de la arteria pulmonar; arteria anterior al bronquio', () => {
    const rul = spec.airway.find((a) => a.id === 'bronq-lobar-sup-d')!;
    const rpa = vessel('arteria-pulmonar-d');
    const rpaHilum = rpa[rpa.length - 1];
    const bronchusAtHilum = spec.airway.find((a) => a.id === 'bronquio-intermedio')!.from;
    if (!(Math.min(rul.from[1], rul.to[1]) > rpaHilum[1])) return 'El bronquio lobar superior no queda por encima';
    if (!(rpaHilum[2] > bronchusAtHilum[2])) return 'La arteria no es anterior al bronquio';
    return true;
  });
  check('Hilio', 'hilio-izquierdo', 'Hilio izquierdo: la arteria pulmonar es superior al bronquio principal', () => {
    const lpa = vessel('arteria-pulmonar-i');
    const lmb = spec.airway.find((a) => a.id === 'bronq-principal-i')!;
    const maxY = Math.max(...lpa.slice(1).map((p) => p[1]));
    return maxY > lmb.to[1] || 'La arteria no es superior';
  });
  check('Hilio', 'hilio-venas', 'Venas pulmonares inferiores a las arterias en ambos hilios', () => {
    for (const [v, a] of [['venas-pulmonares-d', 'arteria-pulmonar-d'], ['venas-pulmonares-i', 'arteria-pulmonar-i']]) {
      const vy = Math.max(...vessel(v).map((p) => p[1]));
      const ay = Math.min(...vessel(a).slice(-2).map((p) => p[1]));
      if (!(vy < ay)) return `${v} no es inferior a ${a}`;
    }
    return true;
  });
  check('Hilio', 'circulaciones', 'Circulación pulmonar y bronquial distinguidas en las fichas de vasos', () => {
    const vasos = FICHAS.filter((x) => x.categoria === 'vaso');
    const sin = vasos.filter((x) => !x.circulacion).map((x) => x.id);
    if (sin.length) return `Sin circulación: ${sin.join(', ')}`;
    if (f('arterias-bronquiales').circulacion !== 'bronquial') return 'Arterias bronquiales mal clasificadas';
    if (f('tronco-pulmonar').circulacion !== 'pulmonar') return 'Tronco pulmonar mal clasificado';
    return true;
  });

  // ----- Volúmenes, unidades y curvas -------------------------------------
  const v = REFERENCE_VOLUMES;
  const c = capacities(v);
  check('Volúmenes y curvas', 'vol-sumas', 'Capacidades = suma de volúmenes (CI, CRF, CV, CPT) en mL', () =>
    (c.CI === 3500 && c.CRF === 2300 && c.CV === 4600 && c.CPT === 5800) || JSON.stringify(c));
  check('Volúmenes y curvas', 'vol-cpt', 'CPT = CV + VR', () => c.CPT === c.CV + v.VR || 'No cuadra');
  check('Volúmenes y curvas', 'cv-vs-vr', 'Capacidad vital y volumen residual son magnitudes distintas; solo la CV es medible por espirometría', () =>
    (c.CV !== v.VR && SPIROMETRY_MEASURABLE.CV && !SPIROMETRY_MEASURABLE.VR && !SPIROMETRY_MEASURABLE.CRF && !SPIROMETRY_MEASURABLE.CPT) || 'Clasificación de medibilidad incorrecta');
  check('Volúmenes y curvas', 'vol-rango', 'Volúmenes en mL dentro de rangos fisiológicos plausibles (300–4000)', () =>
    Object.values(v).every((x) => x >= 300 && x <= 4000) || 'Fuera de rango (¿litros en lugar de mL?)');
  check('Volúmenes y curvas', 'hb-p50', 'Curva de la Hb: S(P50) = 0,5; S(40) ≈ 0,75; S(100) ≈ 0,97', () => {
    const s50 = saturation(P50_STD), s40 = saturation(40), s100 = saturation(100);
    if (Math.abs(s50 - 0.5) > 1e-9) return `S(P50)=${s50}`;
    if (s40 < 0.7 || s40 > 0.8) return `S(40)=${s40.toFixed(3)}`;
    if (s100 < 0.95 || s100 > 0.99) return `S(100)=${s100.toFixed(3)}`;
    return true;
  });
  check('Volúmenes y curvas', 'hb-monotona', 'Curva de la Hb monótona creciente y acotada en [0, 1]', () => {
    let prev = -1;
    for (let p = 0; p <= 600; p += 2) {
      const s = saturation(p);
      if (s < prev || s < 0 || s > 1) return `Falla en PO2=${p}`;
      prev = s;
    }
    return true;
  });
  check('Volúmenes y curvas', 'hb-inversa', 'Inversa de Hill coherente (PO2→S→PO2)', () => {
    for (const p of [20, 40, 60, 100]) if (Math.abs(po2FromSat(saturation(p)) - p) > 0.01) return `PO2 ${p}`;
    return true;
  });
  check('Volúmenes y curvas', 'hb-desplazamiento', 'Acidosis, hipertermia, hipercapnia y 2,3-BPG elevan la P50 (desplazamiento a la derecha)', () => {
    const base = adjustedP50(STD_SHIFT);
    if (Math.abs(base - P50_STD) > 1e-9) return 'P50 estándar alterada';
    if (!(adjustedP50({ ...STD_SHIFT, pH: 7.2 }) > base)) return 'pH';
    if (!(adjustedP50({ ...STD_SHIFT, temp: 40 }) > base)) return 'Temperatura';
    if (!(adjustedP50({ ...STD_SHIFT, pco2: 60 }) > base)) return 'PCO2';
    if (!(adjustedP50({ ...STD_SHIFT, dpg: 7 }) > base)) return '2,3-BPG';
    return true;
  });
  check('Volúmenes y curvas', 'cao2', 'CaO2 de referencia ≈ 19–21 mL/dL (Hb 15, PaO2 100)', () => {
    const x = o2Content(15, 100);
    return (x > 19 && x < 21) || `CaO2=${x.toFixed(2)}`;
  });
  check('Volúmenes y curvas', 'co2-fracciones', 'Fracciones de transporte de CO2 suman 1', () =>
    Math.abs(CO2_TRANSPORT.reduce((s, x) => s + x.fraccion, 0) - 1) < 1e-9 || 'No suman 1');
  check('Volúmenes y curvas', 'espiro-coherencia', 'Espirometría simulada: FEV1 ≤ FVC; obstructivo con FEV1/FVC < 0,7; restrictivo con FVC menor', () => {
    const n = forcedSpirometry('normal'), o = forcedSpirometry('obstructivo'), r = forcedSpirometry('restrictivo');
    for (const s of [n, o, r]) if (s.FEV1 > s.FVC) return `${s.pattern}: FEV1 > FVC`;
    if (!(o.ratio < 0.7)) return `Obstructivo ratio ${o.ratio}`;
    if (!(n.ratio >= 0.7)) return `Normal ratio ${n.ratio}`;
    if (!(r.FVC < n.FVC && r.ratio >= 0.7)) return 'Restrictivo incoherente';
    return true;
  });
  check('Volúmenes y curvas', 'vq-normal', 'Unidad V/Q ≈ 0,8: PAO2 ≈ 95–110 mmHg y PACO2 ≈ 38–42 mmHg', () => {
    const u = solveVQUnit(4, 5);
    return (u.PAO2 > 95 && u.PAO2 < 110 && u.PACO2 > 38 && u.PACO2 < 42) || `PAO2 ${u.PAO2.toFixed(1)}, PACO2 ${u.PACO2.toFixed(1)}`;
  });
  check('Volúmenes y curvas', 'vq-extremos', 'Shunt → gas venoso mixto; espacio muerto → gas inspirado', () => {
    const s = solveVQUnit(0, 1), d = solveVQUnit(1, 0);
    if (Math.abs(s.PAO2 - 40) > 1e-6) return 'Shunt';
    if (Math.abs(d.PAO2 - inspiredPO2(0.21)) > 1e-6) return 'Espacio muerto';
    return true;
  });
  check('Volúmenes y curvas', 'hh', 'Henderson–Hasselbalch: HCO3− 24 y PaCO2 40 → pH 7,40', () =>
    Math.abs(henderson(24, 40) - 7.401) < 0.005 || `pH ${henderson(24, 40)}`);

  // ----- Integridad del contenido ------------------------------------------
  const sourceIds = new Set(FUENTES.map((s) => s.id));
  check('Contenido', 'fichas-ids-unicos', 'IDs de ficha únicos', () => FICHA_BY_ID.size === FICHAS.length || 'Hay IDs duplicados');
  check('Contenido', 'fichas-fuentes', 'Cada ficha cita al menos una fuente registrada', () => {
    for (const x of FICHAS) {
      if (!x.fuentes.length) return `${x.id} sin fuentes`;
      for (const s of x.fuentes) if (!sourceIds.has(s)) return `${x.id}: fuente desconocida ${s}`;
    }
    return true;
  });
  check('Contenido', 'fichas-estado', 'Todas las fichas están marcadas como borrador pendiente de revisión experta', () =>
    FICHAS.every((x) => x.estado === 'borrador-pendiente-revision') || 'Estado incorrecto');
  check('Contenido', 'lecciones-refs', 'Lecciones: fichas y preguntas referenciadas existen', () => {
    const q = new Set(PREGUNTAS.map((x) => x.id));
    for (const l of LECCIONES) {
      for (const id of l.fichas) if (!FICHA_BY_ID.has(id)) return `${l.id}: ficha ${id}`;
      for (const id of l.preguntas) if (!q.has(id)) return `${l.id}: pregunta ${id}`;
    }
    return true;
  });
  check('Contenido', 'preguntas-validas', 'Preguntas con 3–5 opciones, índice correcto válido y explicación para cada opción', () => {
    const ids = new Set<string>();
    for (const p of PREGUNTAS) {
      if (ids.has(p.id)) return `Duplicada ${p.id}`;
      ids.add(p.id);
      if (p.opciones.length < 3 || p.opciones.length > 5) return `${p.id}: nº de opciones`;
      if (p.correcta < 0 || p.correcta >= p.opciones.length) return `${p.id}: índice`;
      if (p.opciones.some((o) => !o.explicacion)) return `${p.id}: falta explicación`;
    }
    return true;
  });
  check('Contenido', 'glosario-refs', 'Glosario: fichas enlazadas existen', () => {
    for (const g of GLOSARIO) if (g.ficha && !FICHA_BY_ID.has(g.ficha)) return `${g.id} → ${g.ficha}`;
    return true;
  });
  check('Contenido', 'casos-validos', 'Casos: pasos con respuesta válida, feedback por opción y fichas existentes', () => {
    for (const c2 of CASOS) {
      for (const id of c2.fichas) if (!FICHA_BY_ID.has(id)) return `${c2.id}: ficha ${id}`;
      for (const p of c2.pasos) {
        if (p.correcta < 0 || p.correcta >= p.opciones.length) return `${c2.id}: índice`;
        if (p.feedback.length !== p.opciones.length) return `${c2.id}: feedback incompleto`;
      }
    }
    return true;
  });
  check('Contenido', 'tutor-enlaces', 'Tutor: enlaces internos resolubles', () => {
    const labs = ['ventilacion', 'espirometria', 'difusion', 'transporte', 'vq', 'acidobase'];
    const atlas = ['atlas-anterior', 'vias-superiores', 'laringe', 'segmentos', 'hilio', 'acino', 'barrera', 'arbol-bronquial', 'pleura', 'circulaciones', 'mecanica', 'control'];
    for (const t of TUTOR) {
      for (const e of t.enlaces) {
        const [k, id] = e.split(':');
        const ok = k === 'ficha' ? FICHA_BY_ID.has(id) : k === 'leccion' ? LECCIONES.some((l) => l.id === id)
          : k === 'lab' ? labs.includes(id) : k === 'caso' ? CASOS.some((x) => x.id === id)
            : k === 'atlas' ? atlas.includes(id) : k === 'pagina' ? ['acerca', 'progreso', 'aprender'].includes(id) : false;
        if (!ok) return `${t.id}: ${e}`;
      }
    }
    return true;
  });

  return [...results];
}
