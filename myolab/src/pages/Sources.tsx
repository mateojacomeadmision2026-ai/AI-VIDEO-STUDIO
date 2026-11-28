import { sources } from '../data';
import { PageTitle, Notice } from '../components/ui';

export function Sources() {
  return (
    <>
      <PageTitle title="Fuentes y licencias" lead="Recursos de referencia, su licencia declarada y cómo se usan (o no) en MyoLab." />
      <Notice>Durante la construcción de esta versión <strong>no hubo acceso de red</strong> a las fuentes externas. Por eso: no se importó ningún texto, imagen ni malla de terceros; el contenido es redacción propia del equipo basada en conocimiento anatómico estándar, y el contraste con cada fuente figura como PENDIENTE. Las licencias indicadas deben confirmarse en el sitio de cada recurso antes de importar o redistribuir.</Notice>
      <div className="stack">
        {sources.map((s) => (
          <article key={s.id} className="card">
            <h3 style={{ marginTop: 0 }}>{s.title}</h3>
            <dl className="kv small">
              <dt>Organización</dt><dd>{s.org}</dd>
              <dt>Dirección</dt><dd className="mono">{s.url}</dd>
              <dt>Licencia</dt><dd>{s.license}</dd>
              {s.restrictions && <><dt>Restricciones</dt><dd>{s.restrictions}</dd></>}
              <dt>Uso en MyoLab</dt><dd>{s.usage}</dd>
              <dt>Estado</dt><dd><span className="badge warn">{s.status}</span></dd>
            </dl>
          </article>
        ))}
      </div>
      <h2>Software de terceros (incluido localmente)</h2>
      <ul className="small">
        <li>React y React DOM — MIT.</li>
        <li>three.js — MIT (incluye decodificadores DRACO y meshopt servidos localmente).</li>
        <li>@react-three/fiber y @react-three/drei — MIT.</li>
        <li>Tipografía: fuentes del sistema (San Francisco en Apple, Segoe UI en Windows). Iconos: SVG propios.</li>
      </ul>
      <p className="small muted">No hay CDN, API, cuentas, analítica ni IA externa en ejecución.</p>
    </>
  );
}
