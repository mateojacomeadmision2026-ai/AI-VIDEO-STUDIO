import { Icon } from '../components/Icon';
import { PageTitle } from '../components/ui';

const ITEMS = [
  ['/atlas3d', 'cube', 'Atlas 3D'], ['/lecciones', 'book', 'Lecciones'], ['/glosario', 'glossary', 'Glosario'], ['/tutor', 'chat', 'Tutor offline'],
  ['/estudio', 'note', 'Mi estudio y respaldo'], ['/buscar', 'search', 'Buscar'], ['/ajustes', 'settings', 'Ajustes y datos'], ['/fuentes', 'shield', 'Fuentes y licencias'], ['/cobertura', 'chart', 'Cobertura y validación'],
];
export function More() {
  return (
    <>
      <PageTitle title="Más" />
      <ul className="list">{ITEMS.map(([h, i, t]) => <li key={h}><a className="row" href={`#${h}`}><Icon name={i} /><span className="grow">{t}</span><span className="chev"><Icon name="chevron" size={16} /></span></a></li>)}</ul>
    </>
  );
}
