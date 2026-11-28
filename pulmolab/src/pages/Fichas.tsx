import { useMemo, useState } from 'react';
import { FICHAS, getFicha, CATEGORIA_LABEL, NIVEL_LABEL, LADO_LABEL, FUENTES, bronchialChildren, LECCIONES } from '../content';
import type { Ficha } from '../content/types';
import { normalize } from '../lib/search';
import { DIAGRAM_BY_ID } from '../atlas/diagrams';
import { FavButton, NoteEditor, FichaLink, Disclaimer } from '../components/Common';
import { Icon } from '../components/Icon';
import { navigate } from '../router';

const REGION_LABEL: Record<Ficha['region'], string> = {
  'vias-superiores': 'Vías superiores', 'vias-inferiores': 'Vías inferiores', pulmones: 'Pulmones', torax: 'Tórax', microanatomia: 'Microanatomía', snc: 'Control (SNC/periférico)',
};

export function FichasPage({ query }: { query: URLSearchParams }) {
  const [q, setQ] = useState(query.get('q') ?? '');
  const cat = query.get('cat') ?? '';
  const lado = query.get('lado') ?? '';
  const nivel = query.get('nivel') ?? '';
  const setFilter = (k: string, v: string) => {
    const p = new URLSearchParams(query);
    if (v) p.set(k, v); else p.delete(k);
    navigate(`#/fichas?${p.toString()}`);
  };
  const list = useMemo(() => {
    const nq = normalize(q);
    return FICHAS.filter((f) => (!cat || f.categoria === cat) && (!lado || f.lado === lado) && (!nivel || f.nivel === nivel))
      .filter((f) => !nq || normalize([f.nombre, f.latin, ...f.sinonimos, f.codigo].join(' ')).includes(nq))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [q, cat, lado, nivel]);
  const cats = [...new Set(FICHAS.map((f) => f.categoria))];

  return (
    <div className="stack">
      <p className="muted">{FICHAS.length} fichas: vías aéreas, pulmones, lóbulos, cisuras, segmentos, bronquios, pleuras, músculos, vasos, linfáticos, nervios y microanatomía.</p>
      <label className="sr-only" htmlFor="fichas-q">Filtrar fichas</label>
      <input id="fichas-q" type="search" placeholder="Filtrar por nombre, latín, sinónimo o código (p. ej. S6, B10)…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="row">
        <select aria-label="Categoría" value={cat} onChange={(e) => setFilter('cat', e.target.value)} style={{ maxWidth: 220 }}>
          <option value="">Todas las categorías</option>
          {cats.map((c) => <option key={c} value={c}>{CATEGORIA_LABEL[c]}</option>)}
        </select>
        <select aria-label="Lateralidad" value={lado} onChange={(e) => setFilter('lado', e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">Cualquier lado</option>
          {Object.entries(LADO_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select aria-label="Nivel" value={nivel} onChange={(e) => setFilter('nivel', e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">Todos los niveles</option>
          {Object.entries(NIVEL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="card" style={{ padding: '4px 14px' }}>
        <ul className="list" aria-label="Resultados">
          {list.map((f) => (
            <li key={f.id}>
              <a className="list-link" href={`#/ficha/${f.id}`}>
                <div><div className="t">{f.nombre}</div><div className="s">{CATEGORIA_LABEL[f.categoria]} · {LADO_LABEL[f.lado]}{f.latin ? ` · ${f.latin}` : ''}</div></div>
                <span className="chev"><Icon name="chevron" /></span>
              </a>
            </li>
          ))}
          {!list.length && <li className="muted" style={{ padding: 14 }}>Sin resultados.</li>}
        </ul>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string | string[] }) {
  if (!value || (Array.isArray(value) && !value.length)) return null;
  return (
    <>
      <dt>{label}</dt>
      <dd>{Array.isArray(value) ? <ul style={{ margin: 0, paddingLeft: 18 }}>{value.map((v, i) => <li key={i}>{v}</li>)}</ul> : value}</dd>
    </>
  );
}

function Rel({ label, ids }: { label: string; ids?: (string | undefined)[] }) {
  const clean = (ids ?? []).filter(Boolean) as string[];
  if (!clean.length) return null;
  return (
    <>
      <dt>{label}</dt>
      <dd>{clean.map((id, i) => <span key={id}>{i > 0 && ' · '}<FichaLink id={id} /></span>)}</dd>
    </>
  );
}

export function FichaPage({ id }: { id: string }) {
  const f = getFicha(id);
  if (!f) return <div className="card"><h2>Ficha no encontrada</h2><p><a href="#/fichas">Ver todas las fichas</a></p></div>;
  const hijos = bronchialChildren(f.id);
  const lessons = LECCIONES.filter((l) => l.fichas.includes(f.id));
  const parentLobe = f.lobulo ? getFicha(f.lobulo) : undefined;
  const hermanos = f.categoria === 'segmento' && parentLobe ? (parentLobe.segmentos ?? []).filter((s) => s !== f.id) : [];
  return (
    <div className="stack">
      <div className="card">
        <div className="row">
          <span className="badge accent">{CATEGORIA_LABEL[f.categoria]}</span>
          <span className="badge">{LADO_LABEL[f.lado]}</span>
          <span className="badge">{NIVEL_LABEL[f.nivel]}</span>
          {f.circulacion && <span className="badge">Circulación {f.circulacion}</span>}
          <span className="badge warn" title="Pendiente de revisión experta">Borrador · sin revisión experta</span>
          <span className="spacer" />
          <FavButton id={`ficha:${f.id}`} label={f.nombre} />
        </div>
        <h2 style={{ marginTop: 10 }}>{f.nombre}</h2>
        {f.latin && <p className="muted"><span className="sr-only">Término latino: </span><i lang="la">{f.latin}</i></p>}
        {f.sinonimos.length > 0 && <p className="small muted">Sinónimos: {f.sinonimos.join(' · ')}</p>}
        <p className="small muted">ID: <code>{f.id}</code>{f.generada ? ' · ficha generada a partir de la tabla de segmentos' : ''}</p>
        <div className="row">
          {(f.diagramas ?? []).filter((d) => DIAGRAM_BY_ID.get(d)?.regiones.includes(f.id)).map((d) => (
            <a key={d} className="btn small secondary" href={`#/atlas?vista=2d&d=${d}&sel=${f.id}`}>Ver en {DIAGRAM_BY_ID.get(d)!.titulo}</a>
          ))}
          {f.modelo3d && <a className="btn small secondary" href={`#/atlas?vista=3d&sel=${f.id}`}><Icon name="cube" /> Ver en 3D</a>}
        </div>
      </div>
      <div className="card">
        <dl className="kv">
          <Field label="Descripción" value={f.descripcion} />
          <Field label="Región" value={REGION_LABEL[f.region]} />
          <Field label="Relaciones" value={f.relaciones} />
          <Field label="Función" value={f.funcion} />
          <Field label="Irrigación" value={f.irrigacion} />
          <Field label="Drenaje" value={f.drenaje} />
          <Field label="Inervación" value={f.inervacion} />
          <Field label="Histología" value={f.histologia} />
          <Field label="Embriología" value={f.embriologia} />
          <Field label="Variantes" value={f.variantes} />
          <Field label="Correlación clínica" value={f.clinica} />
          <Rel label="Pulmón" ids={[f.pulmon]} />
          <Rel label="Lóbulo" ids={[f.lobulo]} />
          <Rel label="Lóbulos" ids={f.lobulos} />
          <Rel label="Cisuras" ids={f.cisuras} />
          <Rel label="Separa" ids={f.separa} />
          <Rel label="Segmentos" ids={f.segmentos} />
          <Rel label="Otros segmentos del lóbulo" ids={hermanos} />
          <Rel label="Rama de" ids={[f.padre]} />
          <Rel label="Ramas" ids={hijos.map((h) => h.id)} />
          {f.categoria === 'segmento' && <Rel label="Bronquio segmentario" ids={[`bronq-${f.id}`]} />}
          {f.id.startsWith('bronq-seg-') && <Rel label="Segmento ventilado" ids={[f.id.replace('bronq-', '')]} />}
          {f.generacion !== undefined && <Field label="Generación (aprox.)" value={String(f.generacion)} />}
        </dl>
      </div>
      {lessons.length > 0 && (
        <div className="card"><h3>Lecciones relacionadas</h3>
          <ul>{lessons.map((l) => <li key={l.id}><a href={`#/leccion/${l.id}`}>{l.titulo}</a></li>)}</ul>
        </div>
      )}
      <div className="card">
        <h3>Fuentes y estado</h3>
        <ul className="small">{f.fuentes.map((s) => { const src = FUENTES.find((x) => x.id === s); return <li key={s}>{src ? src.titulo : s}</li>; })}</ul>
        <p className="small muted" style={{ margin: 0 }}>Texto de redacción propia contrastado con las fuentes indicadas. Las referencias citadas son obras de referencia general; no se citan páginas concretas.</p>
      </div>
      <NoteEditor key={f.id} id={`ficha:${f.id}`} title={f.nombre} />
      <Disclaimer />
    </div>
  );
}
