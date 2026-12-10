import { useEffect, useMemo, useState } from 'react';
import { FUENTES, FICHAS, LECCIONES, PREGUNTAS, CASOS, GLOSARIO, TUTOR } from '../content';
import { COVERAGE, refExists } from '../content/coverage';
import { runChecks } from '../validation/checks';
import { navigate } from '../router';
import { swInfo, offlineReadiness, checkForUpdate, swSupported } from '../sw/register';
import modelManifest from '../../public/models/model-manifest.json';

const TABS = [
  { id: 'fuentes', label: 'Fuentes y licencias' },
  { id: 'cobertura', label: 'Cobertura' },
  { id: 'validacion', label: 'Validación' },
  { id: 'instalacion', label: 'Instalación y offline' },
  { id: 'limitaciones', label: 'Limitaciones' },
];

export function AboutPage({ query }: { query: URLSearchParams }) {
  const tab = query.get('tab') ?? 'fuentes';
  return (
    <div className="stack">
      <div className="seg-control" role="tablist" aria-label="Secciones">
        {TABS.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => navigate(`#/acerca?tab=${t.id}`)}>{t.label}</button>)}
      </div>
      <div role="tabpanel">
        {tab === 'fuentes' && <Sources />}
        {tab === 'cobertura' && <Coverage />}
        {tab === 'validacion' && <Validation />}
        {tab === 'instalacion' && <Install />}
        {tab === 'limitaciones' && <Limits />}
      </div>
    </div>
  );
}

function Sources() {
  return (
    <div className="stack">
      <div className="notice info"><strong>Política de recursos. </strong>PulmoLab no descarga nada de Internet en ejecución. Solo se distribuyen recursos de elaboración propia. Los recursos externos se evaluaron, pero no se importaron mientras no se verifiquen la licencia, la atribución y las obligaciones de cada uno.</div>
      {FUENTES.map((s) => (
        <div key={s.id} className="card">
          <div className="row"><h3 style={{ margin: 0 }}>{s.titulo}</h3><span className="spacer" />{s.importado ? <span className="badge ok">Incluido</span> : <span className="badge">No importado</span>}</div>
          <dl className="kv small">
            {s.url && <><dt>Dirección</dt><dd><a href={s.url} target="_blank" rel="noopener noreferrer">{s.url}</a> <span className="muted">(requiere conexión)</span></dd></>}
            <dt>Licencia</dt><dd>{s.licencia}</dd>
            <dt>Uso en PulmoLab</dt><dd>{s.uso}</dd>
            <dt>Estado</dt><dd>{s.estado}</dd>
          </dl>
        </div>
      ))}
      <div className="card small">
        <h3>Software de terceros incluido en el paquete</h3>
        <ul>
          <li>React y React DOM — licencia MIT.</li>
          <li>three.js — licencia MIT (incluye GLTFLoader y OrbitControls de sus ejemplos).</li>
          <li>@react-three/fiber — licencia MIT.</li>
        </ul>
        <p className="muted">Tipografía: fuentes del sistema operativo (no se descargan fuentes). Iconos: SVG propios.</p>
      </div>
    </div>
  );
}

function Coverage() {
  const checks = useMemo(() => runChecks(), []);
  const passed = (pattern?: string) => {
    if (!pattern) return null;
    const pats = pattern.split(',').map((p) => p.trim());
    const rel = checks.filter((c) => pats.some((p) => (p.endsWith('*') ? c.id.startsWith(p.slice(0, -1)) : c.id === p)));
    return rel.length ? rel.every((c) => c.ok) : null;
  };
  return (
    <div className="stack">
      <div className="grid">
        <div className="card"><div className="kpi">{FICHAS.length}</div><div className="small muted">Fichas ({FICHAS.filter((f) => f.categoria === 'segmento').length} segmentos, {FICHAS.filter((f) => f.categoria === 'bronquio').length} vías bronquiales)</div></div>
        <div className="card"><div className="kpi">{LECCIONES.length}</div><div className="small muted">Lecciones</div></div>
        <div className="card"><div className="kpi">{PREGUNTAS.length}</div><div className="small muted">Preguntas · {CASOS.length} casos</div></div>
        <div className="card"><div className="kpi">{GLOSARIO.length}</div><div className="small muted">Términos · {TUTOR.length} respuestas del tutor</div></div>
        <div className="card"><div className="kpi">{modelManifest.ids.length}</div><div className="small muted">IDs en el modelo 3D esquemático</div></div>
      </div>
      <div className="card table-wrap" tabIndex={0} role="region" aria-label="Tabla desplazable">
        <table className="data">
          <thead><tr><th>Área</th><th>Tema esperado</th><th>Implementado</th><th>Verificado (automático)</th><th>Pendiente</th></tr></thead>
          <tbody>
            {COVERAGE.map((c) => {
              const impl = c.refs.length > 0 && c.refs.every(refExists);
              const ver = passed(c.verificacion);
              return (
                <tr key={c.area + c.tema}>
                  <td className="small">{c.area}</td>
                  <td>{c.tema}</td>
                  <td>{c.refs.length === 0 ? <span className="badge warn">Parcial</span> : impl ? <span className="badge ok">Sí</span> : <span className="badge warn">Incompleto</span>}</td>
                  <td>{ver === null ? <span className="small muted">Comprobación de referencias</span> : ver ? <span className="badge ok">Superado</span> : <span className="badge warn">Fallos</span>}</td>
                  <td className="small">{c.pendiente ?? 'Revisión experta'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small muted">"Verificado" indica coherencia interna comprobada por reglas automáticas (y pruebas), no validación clínica ni revisión experta.</p>
    </div>
  );
}

function Validation() {
  const res = useMemo(() => runChecks(), []);
  const ok = res.filter((r) => r.ok).length;
  const groups = [...new Set(res.map((r) => r.grupo))];
  return (
    <div className="stack">
      <div className={`notice ${ok === res.length ? 'info' : ''}`} role="status"><strong>{ok} de {res.length} comprobaciones superadas.</strong> Se ejecutan en este dispositivo sobre los datos incluidos en la app y también en las pruebas automáticas (Vitest).</div>
      {groups.map((g) => (
        <div key={g} className="card">
          <h3>{g}</h3>
          <ul className="list">
            {res.filter((r) => r.grupo === g).map((r) => (
              <li key={r.id} style={{ padding: '8px 0' }}>
                <span className={`badge ${r.ok ? 'ok' : 'warn'}`}>{r.ok ? 'OK' : 'FALLO'}</span> {r.descripcion}
                {r.detalle && <div className="small" style={{ color: 'var(--bad)' }}>{r.detalle}</div>}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="small muted">Estas reglas codifican la anatomía estándar (p. ej., 3 lóbulos derechos, cisura horizontal solo derecha, CPT = CV + VR). No sustituyen la revisión por anatomistas o clínicos.</p>
    </div>
  );
}

function Install() {
  const [info, setInfo] = useState<{ version: string; cache: string; files: number } | null>(null);
  const [ready, setReady] = useState<{ cached: number; expected: number } | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { void swInfo().then(setInfo); void offlineReadiness().then(setReady); }, []);
  const standalone = typeof matchMedia !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone);
  return (
    <div className="stack">
      <div className="card">
        <h3>Estado sin conexión</h3>
        <dl className="kv small">
          <dt>Service Worker</dt><dd>{!swSupported() ? 'No compatible con este navegador' : info ? `Activo · caché ${info.cache}` : 'Aún no controla esta página (recarga tras la primera visita) o modo desarrollo'}</dd>
          <dt>Recursos en caché</dt><dd data-testid="offline-ready">{ready ? `${ready.cached} de ${ready.expected}${ready.cached >= ready.expected ? ' — listo para usar sin conexión' : ''}` : '—'}</dd>
          <dt>Instalada</dt><dd>{standalone ? 'Sí (modo aplicación)' : 'No (abierta en el navegador)'}</dd>
          <dt>Versión</dt><dd>{__APP_VERSION__}</dd>
        </dl>
        <button className="btn secondary small" onClick={async () => { const u = await checkForUpdate(); setMsg(u ? 'Se está descargando una actualización; aparecerá un aviso para aplicarla.' : 'No hay actualizaciones (o no hay conexión).'); }}>Buscar actualizaciones</button>
        {msg && <p className="small" role="status">{msg}</p>}
      </div>
      <div className="card">
        <h3>iPhone y iPad (Safari)</h3>
        <ol>
          <li>Abre PulmoLab en Safari con conexión y espera a que cargue por completo.</li>
          <li>Pulsa <strong>Compartir</strong> → <strong>Añadir a pantalla de inicio</strong>.</li>
          <li>Abre PulmoLab desde el icono una vez con conexión. Comprueba en esta página que los recursos están en caché.</li>
          <li>A partir de ahí funciona en modo avión. Los datos de la app instalada son independientes de los de Safari.</li>
        </ol>
      </div>
      <div className="card">
        <h3>Windows (Edge o Chrome)</h3>
        <ol>
          <li>Abre PulmoLab con conexión.</li>
          <li>Pulsa el icono <strong>Instalar</strong> de la barra de direcciones (o menú → Aplicaciones → Instalar esta aplicación).</li>
          <li>Se abrirá en su propia ventana y aparecerá en el menú Inicio.</li>
        </ol>
      </div>
      <div className="card small">
        <h3>Actualizaciones y respaldo</h3>
        <p>Cada versión usa una caché con nombre propio; al aceptar una actualización se borra la anterior. Tus notas y progreso (IndexedDB) no se ven afectados.</p>
        <p>El navegador puede liberar el almacenamiento: exporta una copia desde <a href="#/progreso">Mi progreso</a>.</p>
      </div>
    </div>
  );
}

function Limits() {
  return (
    <div className="card prose">
      <h3>Limitaciones conocidas</h3>
      <ul>
        <li><strong>Contenido sin revisión experta.</strong> Todas las fichas, lecciones y preguntas son borradores redactados para este proyecto y contrastados de forma general con obras de referencia. No se afirma validación clínica ni anatómica por expertos.</li>
        <li><strong>Modelo 3D esquemático.</strong> Generado por código: respeta la organización (lóbulos, cisuras, segmentos, relaciones hiliares básicas), pero no la forma real. No se importaron mallas de BodyParts3D o Z-Anatomy (preparación en Blender y licencias share-alike pendientes).</li>
        <li><strong>Segmentos en 3D.</strong> Los límites entre segmentos son aproximaciones geométricas (división por proximidad a puntos de referencia), no límites intersegmentarios reales.</li>
        <li><strong>Histología.</strong> Solo esquemas propios; no hay microfotografías.</li>
        <li><strong>Modelos fisiológicos.</strong> Simplificados, con supuestos listados en cada laboratorio. La espirometría simulada no usa ecuaciones de referencia ni sirve para diagnóstico.</li>
        <li><strong>Terminología.</strong> Términos latinos según TA2/FIPAT en la medida de lo conocido; la verificación término a término está pendiente.</li>
        <li><strong>Almacenamiento.</strong> Los datos viven en el navegador; pueden perderse si el sistema libera espacio. Exporta copias.</li>
        <li><strong>Dispositivos.</strong> Probado de forma automatizada en Chromium con emulación de pantallas de móvil, tableta y escritorio. No se ha probado en Safari real de iPhone/iPad ni en Windows físico.</li>
      </ul>
    </div>
  );
}
