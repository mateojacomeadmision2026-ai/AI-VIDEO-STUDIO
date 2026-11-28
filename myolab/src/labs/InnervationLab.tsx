import { useMemo, useState } from 'react';
import { muscles, nerves, nerveById, movementLabel, nervesNote } from '../data';
import { Notice, PageTitle, Segmented } from '../components/ui';
import { navigate } from '../lib/router';

const GROUPS: Record<string, string> = { craneal: 'Nervios craneales', cervical: 'Plexo cervical y ramos cervicales', espinal: 'Ramos dorsales', 'plexo-braquial': 'Plexo braquial', toracico: 'Nervios torácicos', 'plexo-lumbar': 'Plexo lumbar', 'plexo-sacro': 'Plexo sacro y coccígeo' };
const ROOTS = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'T1', 'T7', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2', 'S3', 'S4'];

export function lesionEffects(nerveId: string) {
  const ids = new Set([nerveId, ...nerves.filter((n) => n.parent === nerveId).map((n) => n.id)]);
  const affected = muscles.filter((m) => m.n.some((n) => ids.has(n)));
  const partial = affected.filter((m) => m.n.some((n) => !ids.has(n)));
  const prime = Array.from(new Set(affected.flatMap((m) => m.a1)));
  const lost = prime.filter((a) => muscles.filter((m) => m.a1.includes(a)).every((m) => affected.includes(m) && !partial.includes(m)));
  const weak = prime.filter((a) => !lost.includes(a));
  return { affected, partial, lost, weak };
}

export function InnervationLab({ query }: { query: URLSearchParams }) {
  const [mode, setMode] = useState<'nervio' | 'raiz'>(query.get('r') ? 'raiz' : 'nervio');
  const nid = query.get('n') && nerveById.has(query.get('n')!) ? query.get('n')! : 'radial';
  const root = query.get('r') ?? 'C5';
  const [lesion, setLesion] = useState(false);
  const nerve = nerveById.get(nid)!;
  const fx = useMemo(() => lesionEffects(nid), [nid]);
  const byRoot = useMemo(() => {
    const ns = nerves.filter((n) => n.roots.includes(root));
    return { ns, ms: muscles.filter((m) => m.n.some((n) => ns.some((x) => x.id === n))) };
  }, [root]);

  return (
    <>
      <PageTitle title="Mapa de inervación" lead="Explora qué nervio inerva cada músculo y simula, con fines educativos, las consecuencias de una lesión." />
      <Segmented label="Modo" value={mode} onChange={setMode} options={[{ value: 'nervio', label: 'Por nervio' }, { value: 'raiz', label: 'Por raíz' }]} />
      {mode === 'nervio' ? (
        <div className="split" style={{ marginTop: 12 }}>
          <nav className="pane-list" aria-label="Nervios">
            {Object.entries(GROUPS).map(([g, label]) => {
              const items = nerves.filter((n) => n.group === g);
              if (!items.length) return null;
              return <section key={g}><h2 className="group">{label}</h2><ul className="list">{items.map((n) => <li key={n.id}><a className="row" href={`#/labs/inervacion?n=${n.id}`} aria-current={n.id === nid ? 'true' : undefined} style={{ paddingLeft: n.parent ? 30 : 16 }}><span className="grow">{n.es}<div className="sub">{n.roots.join(' · ')}</div></span><span className="muted small">{muscles.filter((m) => m.n.includes(n.id)).length}</span></a></li>)}</ul></section>;
            })}
          </nav>
          <div className="stack">
            <div className="card">
              <h2 style={{ marginTop: 0 }}>{nerve.es}</h2>
              <p className="small muted"><i>{nerve.la}</i> · {nerve.origin}{nerve.roots.length ? ` · Raíces: ${nerve.roots.join(', ')}` : ''}</p>
              <h3>Músculos inervados ({fx.affected.length})</h3>
              <ul className="pill-list" data-testid="nerve-muscles">{fx.affected.map((m) => <li key={m.id}><a className="pill" href={`#/musculo/${m.id}`}>{m.es}{fx.partial.includes(m) ? ' (inervación compartida)' : ''}</a></li>)}</ul>
              {!fx.affected.length && <p className="muted">Ningún músculo de las fichas actuales.</p>}
              <label className="hstack" style={{ marginTop: 14 }}><input type="checkbox" checked={lesion} onChange={(e) => setLesion(e.target.checked)} /> <strong>Simular lesión completa</strong></label>
            </div>
            {lesion && (
              <div className="card" data-testid="lesion">
                <h3 style={{ marginTop: 0 }}>Consecuencias deducidas de los datos</h3>
                <p><strong>Movimientos sin agonista principal alternativo:</strong></p>
                {fx.lost.length ? <ul>{fx.lost.map((a) => <li key={a}>{movementLabel(a)}</li>)}</ul> : <p className="muted">Ninguno: otros músculos registrados pueden suplir (con debilidad).</p>}
                <p><strong>Movimientos debilitados (quedan otros agonistas):</strong></p>
                {fx.weak.length ? <ul>{fx.weak.map((a) => <li key={a}>{movementLabel(a)}</li>)}</ul> : <p className="muted">—</p>}
                <Notice>Deducción automática y educativa. La clínica real depende del nivel de la lesión (proximal o distal), de ramas no modeladas, de la sensibilidad y de la variabilidad individual.</Notice>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="stack" style={{ marginTop: 12 }}>
          <div className="pill-list" role="group" aria-label="Raíces">{ROOTS.map((r) => <button key={r} className={`pill ${r === root ? 'on' : ''}`} aria-pressed={r === root} onClick={() => navigate(`/labs/inervacion?r=${r}`)}>{r}</button>)}</div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Raíz {root}</h2>
            <p className="small">Nervios que reciben fibras de {root}: {byRoot.ns.map((n) => n.es).join(', ') || '—'}</p>
            <h3>Músculos con alguna inervación desde esos nervios ({byRoot.ms.length})</h3>
            <ul className="pill-list">{byRoot.ms.map((m) => <li key={m.id}><a className="pill" href={`#/musculo/${m.id}`}>{m.es}</a></li>)}</ul>
            <Notice>Esta lista NO es un miotomo clínico: indica que el nervio del músculo recibe esa raíz, no que el músculo dependa principalmente de ella.</Notice>
          </div>
        </div>
      )}
      <p className="small muted">{nervesNote}</p>
    </>
  );
}
