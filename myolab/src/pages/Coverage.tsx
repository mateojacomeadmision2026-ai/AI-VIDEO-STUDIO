import { useMemo } from 'react';
import { muscles, regions, joints, nerves, sources, opposites, lessons, glossary, cases } from '../data';
import expected from '../data/expected.json';
import { validateAll } from '../lib/validate';
import { PageTitle, Notice } from '../components/ui';

type St = 'verificado' | 'implementado' | 'parcial' | 'pendiente';
export const FEATURES: { area: string; item: string; status: St; note: string }[] = [
  { area: 'Temario', item: 'Atlas regional (cabeza a miembros, compartimentos y planos)', status: 'parcial', note: '130 fichas en 10 regiones; ver músculos pendientes abajo.' },
  { area: 'Temario', item: 'Anatomía funcional (O/I, acciones, inervación, irrigación, sinergistas/antagonistas, estabilizadores)', status: 'verificado', note: 'Coherencia interna validada automáticamente (Vitest). Sin revisión experta.' },
  { area: 'Temario', item: 'Microanatomía y fisiología (tipos de músculo, sarcómero, UNM, acoplamiento E-C, ATP, fatiga)', status: 'implementado', note: 'Lecciones + simulador de sarcómero.' },
  { area: 'Temario', item: 'Desarrollo y clínica (miogénesis, hipertrofia/atrofia, contracciones, lesiones, distrofias)', status: 'implementado', note: 'Lecciones, casos y correlaciones por ficha.' },
  { area: 'Fichas', item: 'Ficha por músculo y porción con ID, latín, sinónimos, estado de revisión y faltantes', status: 'verificado', note: 'Pruebas E2E de navegación a fichas.' },
  { area: 'Laboratorios', item: 'Movimientos animados por articulación con músculos activos', status: 'verificado', note: 'Ángulos limitados por articulación (pruebas unitarias).' },
  { area: 'Laboratorios', item: 'Disección por planos', status: 'implementado', note: 'Esquema por capas (no imagen real).' },
  { area: 'Laboratorios', item: 'Simulador de sarcómero (2D y 3D esquemático)', status: 'verificado', note: 'Modelo longitud–tensión con pruebas unitarias.' },
  { area: 'Laboratorios', item: 'Mapa de inervación y simulación de lesión', status: 'verificado', note: 'Pruebas unitarias y E2E.' },
  { area: 'Laboratorios', item: 'Comparación de contracciones y fibras; modelo de palanca', status: 'verificado', note: 'Supuestos explícitos; pruebas unitarias.' },
  { area: '3D', item: 'Visor GLB/glTF (rotar, zoom, selección, aislamiento, transparencia, capas, etiquetas, cortes)', status: 'verificado', note: 'Probado con un GLB sintético de prueba (cajas), no con anatomía.' },
  { area: '3D', item: 'Mallas anatómicas incluidas (BodyParts3D / Z-Anatomy)', status: 'pendiente', note: 'Fuentes inaccesibles durante la construcción; no se inventan mallas.' },
  { area: '3D', item: 'Preparación de mallas con Blender', status: 'pendiente', note: 'Script documentado en docs/, no ejecutado (Blender no disponible).' },
  { area: 'Aprendizaje', item: 'Flashcards con repetición espaciada', status: 'verificado', note: 'SM-2 probado; persistencia en IndexedDB.' },
  { area: 'Aprendizaje', item: 'Opción múltiple con explicación de errores, identificación visual, casos', status: 'verificado', note: 'Generador determinista probado.' },
  { area: 'Aprendizaje', item: 'Tutor offline basado en reglas', status: 'verificado', note: 'Intenciones probadas en Vitest.' },
  { area: 'Datos', item: 'Notas, favoritos, progreso; exportación/importación JSON; impresión', status: 'verificado', note: 'E2E de exportación e importación.' },
  { area: 'PWA', item: 'Manifest, iconos, Service Worker propio con caché versionada, recarga sin red', status: 'verificado', note: 'E2E en Chromium (escritorio) en modo sin conexión.' },
  { area: 'Dispositivos', item: 'iPhone, iPad y Windows reales', status: 'pendiente', note: 'Solo emulación de viewport en Chromium; Safari/WebKit y Windows no probados.' },
];

export function Coverage() {
  const issues = useMemo(() => validateAll({ muscles, joints, nerves, regions, sources, opposites }), []);
  const errorsBy = new Set(issues.filter((i) => i.severity === 'error').map((i) => i.target));
  const pending = expected.pending as Record<string, string[]>;
  const rows = regions.map((r) => {
    const impl = muscles.filter((m) => m.region === r.id);
    return { r, impl: impl.length, valid: impl.filter((m) => !errorsBy.has(m.id)).length, expert: impl.filter((m) => m.review === 'revisado-experto').length, pend: pending[r.id]?.length ?? 0 };
  });
  const tot = rows.reduce((a, x) => ({ impl: a.impl + x.impl, valid: a.valid + x.valid, expert: a.expert + x.expert, pend: a.pend + x.pend }), { impl: 0, valid: 0, expert: 0, pend: 0 });
  const warnings = issues.filter((i) => i.severity === 'warning');
  return (
    <>
      <PageTitle title="Cobertura y validación" lead="Inventario honesto: esperado, implementado, verificado y pendiente." />
      <Notice><strong>Verificado</strong> aquí significa «supera la validación automática de coherencia interna» (origen ≠ inserción, nervio existente, acciones válidas por articulación, antagonistas con movimiento opuesto, sinergistas con movimiento compartido, lado definido). <strong>Ninguna ficha ha sido revisada por un experto</strong>: no se afirma validación clínica.</Notice>
      <h2>Fichas musculares por región</h2>
      <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabla (desplazable horizontalmente)"><table className="t" data-testid="coverage-table">
        <thead><tr><th>Región</th><th>Esperado</th><th>Implementado</th><th>Validación automática OK</th><th>Revisión experta</th><th>Pendiente</th></tr></thead>
        <tbody>{rows.map((x) => <tr key={x.r.id}><td>{x.r.es}</td><td>{x.impl + x.pend}</td><td>{x.impl}</td><td>{x.valid}</td><td>{x.expert}</td><td>{x.pend}</td></tr>)}
          <tr><th>Total</th><th>{tot.impl + tot.pend}</th><th>{tot.impl}</th><th>{tot.valid}</th><th>{tot.expert}</th><th>{tot.pend}</th></tr></tbody>
      </table></div>
      <p className="small muted">«Esperado» = fichas implementadas + lista curada de pendientes; no pretende ser exhaustivo (TA2 enumera muchos más músculos).</p>
      <details><summary>Músculos pendientes ({tot.pend})</summary>{regions.map((r) => pending[r.id]?.length ? <p key={r.id} className="small"><strong>{r.es}:</strong> {pending[r.id].join(', ')}</p> : null)}</details>
      <h2>Contenido</h2>
      <p>{lessons.length} lecciones · {glossary.length} términos de glosario · {cases.length} casos educativos · {nerves.length} nervios · {joints.length} articulaciones/funciones con {joints.reduce((a, j) => a + j.movements.length, 0)} movimientos.</p>
      <h2>Funcionalidades</h2>
      <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabla (desplazable horizontalmente)"><table className="t"><thead><tr><th>Área</th><th>Elemento</th><th>Estado</th><th>Nota</th></tr></thead>
        <tbody>{FEATURES.map((f) => <tr key={f.item}><td>{f.area}</td><td>{f.item}</td><td><span className={`badge ${f.status === 'verificado' ? 'ok' : f.status === 'pendiente' ? 'warn' : 'info'}`}>{f.status}</span></td><td className="small">{f.note}</td></tr>)}</tbody></table></div>
      <h2>Avisos de validación ({warnings.length})</h2>
      <details><summary className="small">Ver avisos (relaciones no articulares no verificables y movimientos sin agonista principal)</summary>
        <ul className="small">{warnings.map((w, i) => <li key={i}><span className="mono">{w.target}</span> — {w.message}</li>)}</ul></details>
      <p className="small">Errores de validación: <strong data-testid="validation-errors">{issues.filter((i) => i.severity === 'error').length}</strong></p>
    </>
  );
}
