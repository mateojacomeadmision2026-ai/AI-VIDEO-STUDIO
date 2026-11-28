import { useEffect, useState } from 'react';
import { glossary, muscleById } from '../data';
import { PageTitle } from '../components/ui';
import { Icon } from '../components/Icon';
import { norm } from '../lib/text';

export function Glossary({ focus }: { focus?: string }) {
  const [q, setQ] = useState('');
  useEffect(() => { if (focus) document.getElementById(`g-${focus}`)?.scrollIntoView({ block: 'center' }); }, [focus]);
  const list = glossary.filter((g) => !q || norm(g.term + ' ' + g.def + ' ' + (g.la ?? '')).includes(norm(q))).sort((a, b) => a.term.localeCompare(b.term, 'es'));
  return (
    <>
      <PageTitle title="Glosario" lead={`${glossary.length} términos de miología, histología y fisiología.`} />
      <div className="searchbox" style={{ marginBottom: 12 }}><Icon name="search" size={18} /><input type="search" placeholder="Buscar término…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar en el glosario" /></div>
      <dl className="list" style={{ padding: '4px 16px' }}>
        {list.map((g) => (
          <div key={g.id} id={`g-${g.id}`} style={{ padding: '10px 0', borderTop: '.5px solid var(--sep)', background: focus === g.id ? 'var(--accent-soft)' : undefined }}>
            <dt style={{ fontWeight: 650 }}>{g.term}{g.la && <i className="muted" style={{ fontWeight: 400 }}> · {g.la}</i>}</dt>
            <dd style={{ margin: '4px 0 0' }}>{g.def}{g.related?.length ? <> · {g.related.map((r) => <a key={r} href={`#/musculo/${r}`}>{muscleById.get(r)?.es}</a>)}</> : null}</dd>
          </div>
        ))}
      </dl>
      {!list.length && <p className="muted">Sin resultados.</p>}
    </>
  );
}
