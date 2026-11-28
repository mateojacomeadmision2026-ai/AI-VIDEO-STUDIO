import { useMemo, useState } from 'react';
import { muscles, regions, regionById } from '../data';
import { BodyMap, MAP_LABELS } from '../components/BodyMap';
import { LayerBadge, PageTitle, Segmented } from '../components/ui';
import { Icon } from '../components/Icon';
import { navigate } from '../lib/router';
import { norm, levelName } from '../lib/text';
import { useUser } from '../lib/store';

const MAP_TO_REGION: Record<string, string> = { cabeza: 'cabeza', cuello: 'cuello', torax: 'torax', espalda: 'espalda', abdomen: 'abdomen', pelvis: 'pelvis', hombro: 'cintura-escapular', brazo: 'miembro-superior', antebrazo: 'miembro-superior', mano: 'miembro-superior', cadera: 'miembro-inferior', muslo: 'miembro-inferior', pierna: 'miembro-inferior', pie: 'miembro-inferior' };
const MAP_TO_GROUP_HINT: Record<string, string> = { brazo: 'Brazo', antebrazo: 'Antebrazo', mano: 'Mano', cadera: 'Región', muslo: 'Muslo', pierna: 'Pierna', pie: 'Pie' };

export function Atlas({ regionId }: { regionId?: string }) {
  const [view, setView] = useState<'anterior' | 'posterior'>('anterior');
  const [layer, setLayer] = useState<'todos' | 'superficial' | 'intermedio' | 'profundo'>('todos');
  const [q, setQ] = useState('');
  const { settings } = useUser();
  const region = regionId ? regionById.get(regionId) : undefined;
  const [mapSel, setMapSel] = useState<string | undefined>(undefined);
  const hint = mapSel ? MAP_TO_GROUP_HINT[mapSel] : undefined;

  const list = useMemo(() => muscles.filter((m) => (!region || m.region === region.id)
    && (layer === 'todos' || m.layer === layer)
    && (settings.level === 'todos' || m.level === settings.level || (settings.level === 'universitario') || (settings.level === 'intermedio' && m.level === 'basico'))
    && (!q || norm(m.es + ' ' + m.la + ' ' + m.syn.join(' ')).includes(norm(q)))
    && (!hint || m.group.startsWith(hint))), [region, layer, q, hint, settings.level]);

  const groups = region ? region.groups : Array.from(new Set(list.map((m) => m.group)));

  return (
    <>
      <PageTitle title={region ? region.es : 'Atlas regional'} lead={region ? region.desc : 'Selecciona una región en el esquema corporal o en la lista. Filtra por plano (superficial, intermedio, profundo).'} />
      <div className="split">
        <div className="pane-list stack">
          <div className="hstack"><Segmented label="Vista del mapa" value={view} onChange={setView} options={[{ value: 'anterior', label: 'Anterior' }, { value: 'posterior', label: 'Posterior' }]} /></div>
          <div className="svgbox">
            <BodyMap view={view} selected={mapSel} highlight={region ? region.map : []} onSelect={(id) => { setMapSel(id); navigate(`/atlas/${MAP_TO_REGION[id]}`); }} />
          </div>
          {mapSel && <div className="hstack small"><span className="badge info">Filtro: {MAP_LABELS[mapSel]}</span><button className="btn ghost small" onClick={() => setMapSel(undefined)}>Quitar filtro</button></div>}
          <ul className="list" aria-label="Regiones">
            <li><a className="row" href="#/atlas" aria-current={!region ? 'true' : undefined}><span className="grow">Todas las regiones</span><span className="muted small">{muscles.length}</span></a></li>
            {regions.map((r) => <li key={r.id}><a className="row" href={`#/atlas/${r.id}`} aria-current={region?.id === r.id ? 'true' : undefined} onClick={() => setMapSel(undefined)}><span className="grow">{r.es}</span><span className="muted small">{muscles.filter((m) => m.region === r.id).length}</span><span className="chev"><Icon name="chevron" size={16} /></span></a></li>)}
          </ul>
        </div>
        <div className="stack">
          <div className="searchbox"><Icon name="search" size={18} /><input type="search" placeholder="Filtrar músculos…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filtrar músculos" /></div>
          <Segmented label="Plano" value={layer} onChange={setLayer} options={[{ value: 'todos', label: 'Todos' }, { value: 'superficial', label: 'Superficial' }, { value: 'intermedio', label: 'Intermedio' }, { value: 'profundo', label: 'Profundo' }]} />
          {region && <p className="small muted"><strong>Embriología regional:</strong> {region.embryo}</p>}
          {settings.level !== 'todos' && <p className="small muted">Nivel activo: {levelName[settings.level]} (cámbialo en Ajustes).</p>}
          {groups.map((g) => {
            const items = list.filter((m) => m.group === g);
            if (!items.length) return null;
            return (
              <section key={g}>
                <h2 className="group">{g}</h2>
                <ul className="list">
                  {items.map((m) => (
                    <li key={m.id}><a className="row" href={`#/musculo/${m.id}`} data-testid="muscle-row">
                      <span className="grow"><div>{m.es}</div><div className="sub"><i>{m.la}</i></div></span>
                      <LayerBadge layer={m.layer} />
                      <span className="chev"><Icon name="chevron" size={16} /></span>
                    </a></li>
                  ))}
                </ul>
              </section>
            );
          })}
          {!list.length && <p className="muted">Sin resultados con estos filtros.</p>}
        </div>
      </div>
    </>
  );
}
