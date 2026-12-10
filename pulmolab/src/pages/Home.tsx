import { useUser } from '../store';
import { recommendations } from '../lib/tutor';
import { FICHAS, LECCIONES, PREGUNTAS, CASOS, GLOSARIO } from '../content';
import { Icon } from '../components/Icon';
import { Disclaimer, Progress } from '../components/Common';
import { DiagramView } from '../components/DiagramView';
import { DIAGRAM_BY_ID } from '../atlas/diagrams';

export function HomePage() {
  const user = useUser();
  const recs = recommendations(user);
  const done = LECCIONES.filter((l) => user.progress[l.id]?.done).length;
  const tiles = [
    { href: '#/atlas', icon: 'atlas', t: 'Atlas 2D y 3D', d: 'Lóbulos, cisuras, segmentos, hilio, vías y microanatomía.' },
    { href: '#/lecciones', icon: 'book', t: 'Lecciones', d: `${LECCIONES.length} lecciones de nivel básico a universitario.` },
    { href: '#/labs', icon: 'flask', t: 'Laboratorios', d: 'Ventilación, espirometría, difusión, Hb, V/Q y ácido–base.' },
    { href: '#/aprender', icon: 'quiz', t: 'Practicar', d: `${PREGUNTAS.length} preguntas, flashcards, identificación y ${CASOS.length} casos.` },
    { href: '#/fichas', icon: 'cards', t: 'Fichas', d: `${FICHAS.length} fichas con relaciones, irrigación, inervación y clínica.` },
    { href: '#/glosario', icon: 'glossary', t: 'Glosario', d: `${GLOSARIO.length} términos.` },
  ];
  return (
    <div className="stack">
      <section className="card">
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.7rem' }}>Anatomía pulmonar y ventilación, sin conexión.</h2>
            <p className="muted">Explora el aparato respiratorio desde las vías superiores hasta la barrera alveolocapilar, experimenta con modelos fisiológicos con supuestos visibles y estudia con repetición espaciada. Todo funciona en este dispositivo, sin cuentas ni servidores.</p>
            <div className="row">
              <a className="btn" href="#/atlas">Abrir el atlas</a>
              <a className="btn secondary" href="#/lecciones">Empezar a estudiar</a>
            </div>
          </div>
          <a href="#/atlas?vista=2d&d=atlas-anterior" aria-label="Abrir la vista anterior de los pulmones en el atlas">
            <DiagramView def={DIAGRAM_BY_ID.get('atlas-anterior')!} showLabels={false} interactive={false} ariaLabel="Esquema anterior de los pulmones" />
          </a>
        </div>
      </section>
      {recs.length > 0 && (
        <section className="card" aria-labelledby="next-step">
          <h2 id="next-step">Tu siguiente paso</h2>
          <ul className="list">{recs.slice(0, 3).map((r) => <li key={r.href + r.title}><a className="list-link" href={r.href}><div><div className="t">{r.title}</div><div className="s">{r.reason}</div></div><span className="chev"><Icon name="chevron" /></span></a></li>)}</ul>
          <div style={{ marginTop: 10 }}><Progress value={done / LECCIONES.length} label="Lecciones completadas" /></div>
        </section>
      )}
      <div className="grid">
        {tiles.map((t) => (
          <a key={t.href} className="card tile" href={t.href}><span className="icon"><Icon name={t.icon} /></span><strong>{t.t}</strong><p>{t.d}</p></a>
        ))}
      </div>
      <Disclaimer>Aplicación educativa. Todo el contenido es un borrador pendiente de revisión experta; los modelos son esquemas didácticos y las simulaciones no sirven para diagnóstico.</Disclaimer>
    </div>
  );
}
