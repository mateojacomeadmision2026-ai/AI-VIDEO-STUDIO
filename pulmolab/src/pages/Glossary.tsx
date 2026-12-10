import { useEffect, useMemo, useState } from 'react';
import { GLOSARIO } from '../content';
import { normalize } from '../lib/search';
import { FavButton } from '../components/Common';

export function GlossaryPage({ query }: { query: URLSearchParams }) {
  const [q, setQ] = useState('');
  const focus = query.get('t');
  const list = useMemo(() => {
    const nq = normalize(q);
    return [...GLOSARIO].sort((a, b) => a.termino.localeCompare(b.termino, 'es')).filter((g) => !nq || normalize(`${g.termino} ${g.definicion}`).includes(nq));
  }, [q]);
  useEffect(() => {
    if (focus) document.getElementById(`g-${focus}`)?.scrollIntoView({ block: 'center' });
  }, [focus]);
  return (
    <div className="stack">
      <label className="sr-only" htmlFor="glos-q">Buscar en el glosario</label>
      <input id="glos-q" type="search" placeholder={`Buscar entre ${GLOSARIO.length} términos…`} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="card" style={{ padding: '4px 16px' }}>
        <dl style={{ margin: 0 }}>
          {list.map((g) => (
            <div key={g.id} id={`g-${g.id}`} style={{ padding: '12px 0', borderBottom: '1px solid var(--line)', background: focus === g.id ? 'var(--accent-soft)' : undefined }}>
              <dt style={{ fontWeight: 650 }}>{g.termino}</dt>
              <dd style={{ margin: 0 }}>
                <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                  <span style={{ flex: 1 }}>{g.definicion} {g.ficha && <a href={`#/ficha/${g.ficha}`}>Ver ficha</a>}</span>
                  <FavButton id={`glosario:${g.id}`} label={g.termino} />
                </div>
              </dd>
            </div>
          ))}
        </dl>
        {!list.length && <p className="muted">Sin resultados.</p>}
      </div>
    </div>
  );
}
