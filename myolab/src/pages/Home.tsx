import { useMemo } from 'react';
import { muscles, lessons, cases } from '../data';
import { useUser } from '../lib/store';
import { allCards } from '../lib/cards';
import { isDue } from '../lib/srs';
import { Icon } from '../components/Icon';
import { Notice, PageTitle } from '../components/ui';

const TILES = [
  { href: '/atlas', icon: 'atlas', t: 'Atlas regional', s: 'Mapa corporal, regiones, planos y fichas de 130 músculos' },
  { href: '/atlas3d', icon: 'cube', t: 'Atlas 3D', s: 'Visor de modelos GLB locales y esquema 3D del sarcómero' },
  { href: '/labs/movimientos', icon: 'lab', t: 'Movimientos', s: 'Animaciones por articulación con músculos activos' },
  { href: '/labs/sarcomero', icon: 'flask', t: 'Simulador de sarcómero', s: 'Longitud–tensión, Ca²⁺ y ATP' },
  { href: '/labs/inervacion', icon: 'nerve', t: 'Mapa de inervación', s: 'Nervios, raíces y simulación de lesiones' },
  { href: '/lecciones', icon: 'book', t: 'Lecciones', s: 'De nivel básico a universitario' },
  { href: '/repaso', icon: 'cards', t: 'Repaso', s: 'Flashcards, test, identificación visual y casos' },
  { href: '/tutor', icon: 'chat', t: 'Tutor offline', s: 'Respuestas preescritas a partir de los datos' },
];

export function Home() {
  const { srs, lessons: ls, favorites, notes, settings } = useUser();
  const cards = useMemo(() => allCards(), []);
  const due = cards.filter((c) => srs[c.id] && isDue(srs[c.id])).length;
  const started = Object.keys(srs).length;
  const done = Object.values(ls).filter((l) => l.done).length;
  const backupOld = !settings.lastBackup || Date.now() - Date.parse(settings.lastBackup) > 14 * 86400000;
  const hasData = started + done + Object.keys(notes).length + Object.keys(favorites).length > 0;
  return (
    <>
      <PageTitle title="MyoLab" lead="Sistema muscular: miología y movimiento. Funciona sin conexión una vez instalado." />
      <div className="grid" style={{ marginBottom: 16 }}>
        <div className="card"><div className="muted small">Tarjetas pendientes hoy</div><div style={{ fontSize: 28, fontWeight: 700 }}>{due}</div><div className="small muted">{started} tarjetas iniciadas de {cards.length}</div></div>
        <div className="card"><div className="muted small">Lecciones completadas</div><div style={{ fontSize: 28, fontWeight: 700 }}>{done} / {lessons.length}</div><div className="progress" aria-hidden><span style={{ width: `${(done / lessons.length) * 100}%` }} /></div></div>
        <div className="card"><div className="muted small">Favoritos · notas</div><div style={{ fontSize: 28, fontWeight: 700 }}>{Object.keys(favorites).length} · {Object.keys(notes).length}</div><div className="small muted">{muscles.length} fichas · {cases.length} casos</div></div>
      </div>
      {hasData && backupOld && <Notice>El navegador puede borrar los datos locales si falta espacio. <a href="#/estudio">Exporta un respaldo</a> de tu progreso y notas.</Notice>}
      <div className="grid">
        {TILES.map((t) => (
          <a key={t.href} className="tile" href={`#${t.href}`}>
            <span style={{ color: 'var(--accent)' }}><Icon name={t.icon} size={26} /></span>
            <span className="t">{t.t}</span><span className="s">{t.s}</span>
          </a>
        ))}
      </div>
      <Notice kind="info">Contenido educativo en estado <strong>borrador</strong>: no ha sido revisado por expertos y no sustituye a la formación clínica. Las animaciones y modelos son esquemas, no mediciones. Consulta <a href="#/cobertura">cobertura y validación</a> y <a href="#/fuentes">fuentes</a>.</Notice>
    </>
  );
}
