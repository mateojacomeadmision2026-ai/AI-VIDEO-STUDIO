import { Icon } from '../components/Icon';

const ITEMS = [
  { href: '#/fichas', icon: 'cards', t: 'Fichas', d: 'Todas las estructuras con filtros' },
  { href: '#/buscar', icon: 'search', t: 'Buscar', d: 'Búsqueda global sin conexión' },
  { href: '#/progreso', icon: 'chart', t: 'Mi progreso', d: 'Favoritos, notas, copia de seguridad, impresión' },
  { href: '#/ajustes', icon: 'settings', t: 'Ajustes', d: 'Tema, modo 2D/3D, nivel de detalle, texto' },
  { href: '#/acerca', icon: 'info', t: 'Fuentes y validación', d: 'Licencias, cobertura, validación, instalación y limitaciones' },
];

export function MorePage() {
  return (
    <div className="card" style={{ padding: '4px 14px' }}>
      <ul className="list">
        {ITEMS.map((i) => (
          <li key={i.href}><a className="list-link" href={i.href}><span className="tile" style={{ minHeight: 0 }}><span className="icon"><Icon name={i.icon} /></span></span><div><div className="t">{i.t}</div><div className="s">{i.d}</div></div><span className="chev"><Icon name="chevron" /></span></a></li>
        ))}
      </ul>
    </div>
  );
}
