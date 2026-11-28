import { useEffect, useMemo, useRef, useState } from 'react';
import { search } from '../lib/search';
import { PageTitle } from '../components/ui';
import { Icon } from '../components/Icon';

export function SearchPage({ q: initial }: { q: string }) {
  const [q, setQ] = useState(initial);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  useEffect(() => { const t = setTimeout(() => history.replaceState(null, '', `#/buscar${q ? `?q=${encodeURIComponent(q)}` : ''}`), 300); return () => clearTimeout(t); }, [q]);
  const hits = useMemo(() => search(q), [q]);
  return (
    <>
      <PageTitle title="Buscar" lead="Músculos (español, latín, sinónimos), nervios, regiones, lecciones, glosario y casos. Sin conexión." />
      <div className="searchbox"><Icon name="search" size={18} /><input ref={ref} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="p. ej. deltoides, n. radial, sarcómero…" aria-label="Buscar en MyoLab" /></div>
      <p className="small muted" role="status">{q.trim().length >= 2 ? `${hits.length} resultado(s)` : 'Escribe al menos 2 caracteres.'}</p>
      <ul className="list" data-testid="search-results">
        {hits.map((h) => <li key={h.kind + h.id}><a className="row" href={`#${h.href}`}><span className="badge">{h.kind}</span><span className="grow">{h.title}<div className="sub">{h.subtitle}</div></span><span className="chev"><Icon name="chevron" size={16} /></span></a></li>)}
      </ul>
    </>
  );
}
