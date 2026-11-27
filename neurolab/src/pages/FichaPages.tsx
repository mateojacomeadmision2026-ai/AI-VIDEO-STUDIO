import { useMemo, useState } from 'react';
import { BLOCK_LABEL, cranialNerves, fichaById, fichas, KIND_LABEL, LEVEL_LABEL, plexuses, sourceById, spinalNerves, tracts } from '../lib/content';
import type { CranialNerve, Ficha } from '../data/types';
import { Empty, FavButton, FichaLink, NoteBox, PageHead, ReviewBadge, SchematicNote } from '../components/common';
import { norm } from '../lib/search';

const FIELD_ORDER: [keyof Ficha | 'exit' | 'nuclei' | 'components' | 'exam', string][] = [
  ['region', 'Región'],
  ['description', 'Descripción'],
  ['realOrigin', 'Origen real'],
  ['apparentOrigin', 'Origen aparente'],
  ['nuclei', 'Núcleos'],
  ['exit', 'Salida del cráneo'],
  ['course', 'Trayecto'],
  ['branches', 'Ramas'],
  ['components', 'Componentes funcionales'],
  ['modality', 'Modalidad'],
  ['connections', 'Conexiones / neuronas'],
  ['territory', 'Territorio'],
  ['relations', 'Relaciones'],
  ['function', 'Función'],
  ['irrigation', 'Irrigación'],
  ['drainage', 'Drenaje venoso'],
  ['innervation', 'Inervación'],
  ['histology', 'Histología'],
  ['embryology', 'Embriología'],
  ['variants', 'Variantes'],
  ['exam', 'Exploración'],
  ['clinical', 'Correlación clínica'],
  ['lesion', 'Correlación de lesión'],
];

export function FichaPage({ id }: { id: string }) {
  const f = fichaById.get(id);
  if (!f) return <Empty>No existe la ficha «{id}». <a href="#/fichas">Volver al índice</a></Empty>;
  const rec = f as unknown as Record<string, unknown>;
  const related = f.related ?? [];
  const isHisto = f.block === 'micro' && (f.kind === 'celula' || f.id === 'mic.mielina');
  return (
    <article>
      <PageHead title={f.nameEs} crumb={{ label: 'Fichas', to: '#/fichas' }} sub={f.nameLa ? <em>{f.nameLa}</em> : undefined}>
        <FavButton id={f.id} title={f.nameEs} to={`#/ficha/${f.id}`} />
        <button className="btn small" onClick={() => window.print()}>Imprimir</button>
      </PageHead>
      <div className="row" style={{ marginBottom: 12 }}>
        <span className="chip">ID: {f.id}</span>
        <span className="chip accent">{KIND_LABEL[f.kind]}</span>
        <span className="chip">{BLOCK_LABEL[f.block]}</span>
        <span className="chip">{LEVEL_LABEL[f.level]}</span>
        <ReviewBadge status={f.review} />
      </div>
      {f.synonyms?.length ? <p className="muted">Sinónimos: {f.synonyms.join(', ')}</p> : null}
      {f.schematic ? <SchematicNote>Las representaciones de esta ficha son esquemas.</SchematicNote> : null}
      <div className="split" style={{ marginTop: 12 }}>
        <div className="card">
          <dl className="facts">
            {FIELD_ORDER.map(([k, label]) => {
              const v = rec[k];
              if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return null;
              return (
                <div key={k} style={{ display: 'contents' }}>
                  <dt>{label}</dt>
                  <dd>{Array.isArray(v) ? <ul style={{ margin: 0, paddingLeft: 18 }}>{(v as string[]).map((x) => <li key={x}>{x}</li>)}</ul> : String(v)}</dd>
                </div>
              );
            })}
          </dl>
        </div>
        <div className="stack sticky">
          {related.length ? (
            <div className="card">
              <h3>Relacionado</h3>
              <div className="row">{related.map((r) => <FichaLink key={r} id={r} />)}</div>
            </div>
          ) : null}
          <div className="card">
            <h3>Fuentes y estado</h3>
            <ul style={{ paddingLeft: 18, margin: 0 }}>
              {f.sources.map((s) => {
                const src = sourceById.get(s);
                return <li key={s}>{src ? `${src.title} — ${src.author}` : s} {src ? <span className="tiny">({src.licenseStatus})</span> : null}</li>;
              })}
            </ul>
            <p className="tiny" style={{ marginTop: 8 }}>Texto original redactado para NeuroLab. Términos latinos pendientes de cotejo con TA2/TNA. Sin validación clínica.</p>
          </div>
          {isHisto ? (
            <div className="card">
              <h3>Recursos de histología</h3>
              <p className="tiny">NeuroLab no incluye microfotografías (no se ha verificado ninguna licencia que permita redistribuirlas). Puedes consultar preparaciones reales en recursos externos como Histology Guide (requiere conexión; respeta sus términos de uso).</p>
            </div>
          ) : null}
          <NoteBox target={f.id} targetTitle={f.nameEs} />
        </div>
      </div>
    </article>
  );
}

export function FichasPage() {
  const [q, setQ] = useState('');
  const [block, setBlock] = useState<string>('todos');
  const list = useMemo(() => {
    const nq = norm(q);
    return fichas
      .filter((f) => block === 'todos' || f.block === block)
      .filter((f) => !nq || norm(`${f.nameEs} ${f.nameLa ?? ''} ${(f.synonyms ?? []).join(' ')} ${f.id}`).includes(nq))
      .sort((a, b) => a.nameEs.localeCompare(b.nameEs, 'es'));
  }, [q, block]);
  return (
    <div>
      <PageHead title="Fichas" sub={`${fichas.length} fichas de regiones, núcleos, nervios, plexos, vías y conceptos.`} />
      <div className="row" style={{ marginBottom: 12 }}>
        <input type="search" aria-label="Filtrar fichas" placeholder="Filtrar por nombre, latín o sinónimo" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 360 }} />
        <select aria-label="Bloque temático" value={block} onChange={(e) => setBlock(e.target.value)} style={{ maxWidth: 260 }}>
          <option value="todos">Todos los bloques</option>
          {Object.entries(BLOCK_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <span className="tiny" aria-live="polite">{list.length} resultados</span>
      </div>
      <div className="card">
        <ul className="list">
          {list.map((f) => (
            <li key={f.id}>
              <a href={`#/ficha/${f.id}`}>
                <div className="li-main">
                  <div className="li-title">{f.nameEs}</div>
                  <div className="li-sub">{KIND_LABEL[f.kind]} · {f.region}</div>
                </div>
                <span className="chip">{LEVEL_LABEL[f.level]}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CranialListPage() {
  return (
    <div>
      <PageHead title="12 pares craneales" sub="Origen real y aparente, salida, componentes y lesión." crumb={{ label: 'Sistema periférico', to: '#/periferico' }}>
        <a className="btn small primary" href="#/lab/pares">Laboratorio</a>
      </PageHead>
      <div className="card table-wrap">
        <table className="data" data-testid="tabla-pares">
          <thead>
            <tr><th>Par</th><th>Nombre</th><th>Origen aparente</th><th>Salida</th><th>Componentes</th></tr>
          </thead>
          <tbody>
            {cranialNerves.map((n: CranialNerve) => (
              <tr key={n.id}>
                <td><strong>{n.roman}</strong></td>
                <td><a href={`#/ficha/${n.id}`}>{n.nameEs}</a></td>
                <td>{n.apparentOrigin}</td>
                <td>{n.exit}</td>
                <td>{n.components.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SpinalListPage() {
  const [region, setRegion] = useState('todas');
  const list = spinalNerves.filter((s) => region === 'todas' || s.region === region);
  return (
    <div>
      <PageHead title="31 pares espinales" sub="Segmento medular frente a nivel vertebral, salida, dermatoma, miotoma y reflejo." crumb={{ label: 'Sistema periférico', to: '#/periferico' }} />
      <div className="notice info" style={{ marginBottom: 12 }}>
        <span aria-hidden="true">ℹ︎</span>
        <span>
          <strong>Segmento ≠ vértebra.</strong> La columna «Vértebra del segmento» indica a qué altura vertebral está el segmento medular en el adulto (aproximado; varía entre personas). La columna «Salida» indica por qué foramen sale el nervio.
        </span>
      </div>
      <div className="seg" role="group" aria-label="Región" style={{ marginBottom: 12 }}>
        {['todas', 'cervical', 'toracica', 'lumbar', 'sacra', 'coccigea'].map((r) => (
          <button key={r} aria-pressed={region === r} onClick={() => setRegion(r)}>{r === 'todas' ? 'Todas (31)' : r === 'toracica' ? 'Torácica' : r === 'coccigea' ? 'Coccígea' : r[0].toUpperCase() + r.slice(1)}</button>
        ))}
      </div>
      <div className="card table-wrap">
        <table className="data" data-testid="tabla-espinales">
          <thead>
            <tr><th>#</th><th>Nervio</th><th>Vértebra del segmento</th><th>Salida</th><th>Dermatoma</th><th>Miotoma</th><th>Reflejo</th><th>Plexo</th></tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id}>
                <td>{s.index}</td>
                <td><a href={`#/ficha/${s.id}`}><strong>{s.segment}</strong></a></td>
                <td>{s.segmentVertebralLevel}</td>
                <td>{s.exit}</td>
                <td>{s.dermatome}</td>
                <td>{s.myotome || '—'}</td>
                <td>{s.reflex ?? '—'}</td>
                <td>{s.plexus === 'ninguno' ? '—' : s.plexus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PlexusPage() {
  return (
    <div>
      <PageHead title="Plexos" sub="Cervical, braquial, lumbar y sacro: raíces, ramas, territorios y lesiones." crumb={{ label: 'Sistema periférico', to: '#/periferico' }} />
      <div className="stack">
        {plexuses.map((p) => (
          <section key={p.id} className="card" aria-labelledby={`h-${p.id}`}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h2 id={`h-${p.id}`}>{p.nameEs} <span className="muted" style={{ fontWeight: 400 }}>({p.roots[0]}–{p.roots[p.roots.length - 1]})</span></h2>
              <a className="btn small" href={`#/ficha/${p.id}`}>Ficha</a>
            </div>
            <p>{p.organization}</p>
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Rama</th><th>Raíces</th><th>Motor</th><th>Sensitivo</th><th>Lesión</th></tr></thead>
                <tbody>
                  {p.branches.map((b) => (
                    <tr key={b.name}><td><strong>{b.name}</strong>{b.nameLa ? <div className="tiny"><em>{b.nameLa}</em></div> : null}</td><td>{b.roots.join(', ')}</td><td>{b.motor}</td><td>{b.sensory}</td><td>{b.lesion}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="tiny" style={{ marginTop: 8 }}>{p.clinical}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function TractsPage() {
  return (
    <div>
      <PageHead title="Vías ascendentes y descendentes" sub="Neuronas, decusación y correlación de lesión." >
        <a className="btn small primary" href="#/lab/vias">Laboratorio de vías</a>
      </PageHead>
      <div className="card table-wrap">
        <table className="data" data-testid="tabla-vias">
          <thead><tr><th>Vía</th><th>Dirección</th><th>Modalidad</th><th>Decusación</th></tr></thead>
          <tbody>
            {tracts.map((t) => (
              <tr key={t.id}><td><a href={`#/ficha/${t.id}`}>{t.nameEs}</a></td><td>{t.direction}</td><td>{t.modality}</td><td>{t.decussation.structure}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function BlockPage({ block, title, sub, extra }: { block: Ficha['block']; title: string; sub: string; extra?: { label: string; to: string }[] }) {
  const list = fichas.filter((f) => f.block === block && f.kind !== 'nervio-espinal');
  return (
    <div>
      <PageHead title={title} sub={sub} />
      {extra ? (
        <div className="grid tight" style={{ marginBottom: 12 }}>
          {extra.map((e) => (
            <a key={e.to} className="card tile" href={e.to}><span className="tile-title">{e.label}</span></a>
          ))}
        </div>
      ) : null}
      <div className="card">
        <ul className="list">
          {list.map((f) => (
            <li key={f.id}><a href={`#/ficha/${f.id}`}><div className="li-main"><div className="li-title">{f.nameEs}</div><div className="li-sub">{f.description}</div></div></a></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
