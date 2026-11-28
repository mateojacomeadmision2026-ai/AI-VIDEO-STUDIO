import { useEffect, useMemo, useState } from 'react';
import { muscles, muscleById, nerveById, regionById, movementLabel, lessons, sourceById, joints, nerves, regions, sources, opposites, nervesNote } from '../data';
import { validateMuscle } from '../lib/validate';
import { useUser } from '../lib/store';
import { Icon } from '../components/Icon';
import { LayerBadge, Notice, ReviewBadge, toast } from '../components/ui';
import { levelName } from '../lib/text';

function MuscleLinks({ ids }: { ids: string[] }) {
  if (!ids.length) return <span className="muted">No registrados</span>;
  return <ul className="pill-list">{ids.map((id) => { const m = muscleById.get(id); return <li key={id}><a className="pill" href={`#/musculo/${id}`}>{m?.es ?? id}</a></li>; })}</ul>;
}

export function MusclePage({ id }: { id?: string }) {
  const m = id ? muscleById.get(id) : undefined;
  const { favorites, toggleFav, notes, saveNote } = useUser();
  const [draft, setDraft] = useState('');
  useEffect(() => { setDraft(m ? notes[`m:${m.id}`]?.text ?? '' : ''); document.title = m ? `${m.es} · MyoLab` : 'MyoLab'; }, [m, notes]);
  const issues = useMemo(() => (m ? validateMuscle(m, { muscles, joints, nerves, regions, sources, opposites }) : []), [m]);
  if (!m) return <div className="card"><h1 className="large">Ficha no encontrada</h1><a className="btn" href="#/atlas">Ir al atlas</a></div>;

  const region = regionById.get(m.region)!;
  const siblings = muscles.filter((x) => x.region === m.region);
  const roots = Array.from(new Set(m.n.flatMap((n) => nerveById.get(n)?.roots ?? [])));
  const fav = !!favorites[`m:${m.id}`];
  const relLessons = lessons.filter((l) => l.related.includes(m.id));
  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');
  const missing = [
    !m.drain && 'drenaje venoso específico',
    !m.var?.length && 'variantes anatómicas',
    !m.histo && 'composición de fibras',
    !m.embryo && 'embriología específica (se muestra la regional)',
  ].filter(Boolean) as string[];

  return (
    <div className="split">
      <nav className="pane-list no-print" aria-label={`Músculos de ${region.es}`}>
        <ul className="list">
          {siblings.map((s) => <li key={s.id}><a className="row" href={`#/musculo/${s.id}`} aria-current={s.id === m.id ? 'true' : undefined}><span className="grow">{s.es}<div className="sub">{s.group}</div></span></a></li>)}
        </ul>
      </nav>
      <article className="stack fade-in" aria-labelledby="mtitle">
        <header>
          <div className="small muted"><a href={`#/atlas/${region.id}`}>{region.es}</a> · {m.group}</div>
          <h1 className="large" id="mtitle">{m.es}</h1>
          <p style={{ margin: 0 }}><i>{m.la}</i>{m.syn.length > 0 && <span className="muted"> · Sinónimos: {m.syn.join('; ')}</span>}</p>
          <div className="tag-row">
            <span className="badge mono">ID {m.id}</span>
            <LayerBadge layer={m.layer} />
            <span className="badge">{m.side === 'par' ? 'Par (bilateral)' : 'Impar'}</span>
            {m.comp && <span className="badge">Compartimento {m.comp}</span>}
            <span className="badge">{levelName[m.level]}</span>
            <ReviewBadge status={m.review} />
          </div>
          <div className="toolbar no-print">
            <button className="btn small" aria-pressed={fav} onClick={() => { toggleFav(`m:${m.id}`, m.es); toast(fav ? 'Quitado de favoritos' : 'Añadido a favoritos'); }}><Icon name="star" size={18} filled={fav} />{fav ? 'Favorito' : 'Añadir a favoritos'}</button>
            <button className="btn small" onClick={() => window.print()}><Icon name="print" size={18} />Imprimir ficha</button>
            {m.a1.length > 0 && <a className="btn small" href={`#/labs/movimientos?j=${m.a1[0].split(':')[0]}&m=${m.a1[0].split(':')[1]}&hl=${m.id}`}><Icon name="lab" size={18} />Ver en movimiento</a>}
            <a className="btn small" href={`#/labs/inervacion?n=${m.n[0]}`}><Icon name="nerve" size={18} />Mapa de inervación</a>
          </div>
        </header>
        <section className="card">
          <p style={{ marginTop: 0 }}>{m.desc}</p>
          <dl className="kv">
            <dt>Origen</dt><dd>{m.o}</dd>
            <dt>Inserción</dt><dd>{m.i}</dd>
            {m.ft && <><dt>Tendones y fascias</dt><dd>{m.ft}</dd></>}
            <dt>Acción principal</dt><dd>{m.a1.length ? <ul className="pill-list">{m.a1.map((a) => <li key={a}><a className="pill" href={`#/labs/movimientos?j=${a.split(':')[0]}&m=${a.split(':')[1]}&hl=${m.id}`}>{movementLabel(a)}</a></li>)}</ul> : null}{m.aText.length > 0 && <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>{m.aText.map((t) => <li key={t}>{t}</li>)}</ul>}</dd>
            <dt>Acción secundaria</dt><dd>{m.a2.length ? m.a2.map(movementLabel).join('; ') : <span className="muted">—</span>}</dd>
            {m.stab && <><dt>Estabilizador</dt><dd>{m.stab}</dd></>}
            <dt>Inervación</dt><dd>{m.n.map((n) => <div key={n}><a href={`#/labs/inervacion?n=${n}`}>{nerveById.get(n)?.es}</a></div>)}{m.nNote && <div className="small">{m.nNote}</div>}
              {roots.length > 0 && <div className="small muted">Raíces habituales: {roots.join(', ')} — <span className="badge warn">no verificadas contra fuente primaria</span></div>}</dd>
            <dt>Irrigación</dt><dd>{m.blood.join('; ')}</dd>
            <dt>Drenaje venoso</dt><dd>{m.drain ?? <span className="muted">Venas satélites de las arterias homónimas (regla general, no específica de la ficha)</span>}</dd>
            <dt>Plano</dt><dd><LayerBadge layer={m.layer} /> {m.layerNote && <span className="small muted">{m.layerNote}</span>}</dd>
            <dt>Lado</dt><dd>{m.side === 'par' ? 'Músculo par: existe uno derecho y uno izquierdo.' : 'Músculo impar (línea media).'} {m.sideNote}</dd>
            <dt>Relaciones</dt><dd><ul style={{ margin: 0, paddingLeft: 18 }}>{m.rel.map((r) => <li key={r}>{r}</li>)}</ul></dd>
          </dl>
        </section>
        {m.parts && m.parts.length > 0 && (
          <section>
            <h2>Porciones, cabezas o vientres</h2>
            <p className="small muted">Una porción o cabeza es parte del mismo músculo, no un músculo distinto: comparte el nombre del músculo y suele confluir en un tendón común.</p>
            <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabla (desplazable horizontalmente)"><table className="t">
              <thead><tr><th>Porción</th><th>Origen</th><th>Inserción</th><th>Nervio / acción</th></tr></thead>
              <tbody>{m.parts.map((p) => <tr key={p.id}><td><strong>{p.es}</strong>{p.la && <div className="small muted"><i>{p.la}</i></div>}</td><td>{p.o}</td><td>{p.i}</td><td>{p.n?.map((n) => nerveById.get(n)?.es).join(', ')}{p.a && <div className="small">{p.a}</div>}</td></tr>)}</tbody>
            </table></div>
          </section>
        )}
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Relaciones funcionales</h2>
          <h3>Sinergistas</h3><MuscleLinks ids={m.synergists} />
          <h3>Antagonistas</h3><MuscleLinks ids={m.antagonists} />
        </section>
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Desarrollo, histología y clínica</h2>
          <dl className="kv">
            <dt>Embriología</dt><dd>{m.embryo ?? <><span className="badge">nivel regional</span> {region.embryo}</>}</dd>
            <dt>Histología</dt><dd>{m.histo ?? 'Músculo esquelético estriado (fibras multinucleadas con sarcómeros). Composición de tipos de fibra no especificada en esta ficha.'}</dd>
            <dt>Variantes</dt><dd>{m.var?.length ? m.var.join(' ') : <span className="muted">Sin variantes registradas (dato faltante, no ausencia de variantes).</span>}</dd>
            <dt>Correlación clínica</dt><dd>{m.clin.length ? <ul style={{ margin: 0, paddingLeft: 18 }}>{m.clin.map((c) => <li key={c}>{c}</li>)}</ul> : <span className="muted">—</span>}</dd>
            {m.pitfall && <><dt>Error frecuente</dt><dd>{m.pitfall}</dd></>}
          </dl>
          <p className="small muted">Información educativa; no constituye orientación clínica.</p>
        </section>
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Recursos y fuentes</h2>
          {relLessons.length > 0 && <><h3>Lecciones relacionadas</h3><ul className="pill-list">{relLessons.map((l) => <li key={l.id}><a className="pill" href={`#/lecciones/${l.id}`}>{l.title}</a></li>)}</ul></>}
          <h3>Fuentes de referencia</h3>
          <ul style={{ paddingLeft: 18 }}>{m.src.map((s) => <li key={s}>{sourceById.get(s)?.title} — <span className="small muted">{sourceById.get(s)?.status}</span></li>)}</ul>
          <h3>Estado de verificación</h3>
          <p style={{ margin: '4px 0' }}><ReviewBadge status={m.review} /> {errors.length === 0 ? <span className="badge ok">Validación automática: sin errores</span> : <span className="badge warn">Validación automática: {errors.length} error(es)</span>} {warnings.length > 0 && <span className="badge">{warnings.length} aviso(s)</span>}</p>
          {issues.length > 0 && <details><summary className="small">Ver detalles de la validación</summary><ul className="small">{issues.map((i, k) => <li key={k}>[{i.severity}] {i.check}: {i.message}</li>)}</ul></details>}
          {missing.length > 0 && <p className="small muted">Faltantes marcados: {missing.join(', ')}.</p>}
          <p className="small muted">{nervesNote}</p>
        </section>
        <section className="card no-print">
          <h2 style={{ marginTop: 0 }}>Mis notas</h2>
          <label className="sr-only" htmlFor="note">Nota sobre {m.es}</label>
          <textarea id="note" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Escribe tus notas (se guardan en este dispositivo)…" />
          <div className="toolbar"><button className="btn primary small" onClick={() => { saveNote(`m:${m.id}`, m.es, draft); toast(draft.trim() ? 'Nota guardada' : 'Nota eliminada'); }}>Guardar nota</button></div>
        </section>
        {notes[`m:${m.id}`] && <section className="print-only"><h2>Mis notas</h2><p>{notes[`m:${m.id}`].text}</p></section>}
        {m.review !== 'revisado-experto' && <Notice>Ficha en borrador: verifica los datos con bibliografía actualizada.</Notice>}
      </article>
    </div>
  );
}
