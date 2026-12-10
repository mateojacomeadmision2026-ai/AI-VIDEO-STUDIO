import { useEffect, useMemo, useRef, useState } from 'react';
import { search } from '../lib/search';
import { Icon } from '../components/Icon';

const KIND_LABEL = { ficha: 'Fichas', leccion: 'Lecciones', glosario: 'Glosario', caso: 'Casos', laboratorio: 'Laboratorios', tutor: 'Tutor' } as const;

export function SearchPage({ query }: { query: URLSearchParams }) {
  const [q, setQ] = useState(query.get('q') ?? '');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const hits = useMemo(() => search(q, 60), [q]);
  const groups = useMemo(() => {
    const g: Record<string, typeof hits> = {};
    for (const h of hits) (g[h.kind] ??= []).push(h);
    return g;
  }, [hits]);
  return (
    <div className="stack" style={{ maxWidth: 860 }}>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="sr-only" htmlFor="global-search">Buscar en PulmoLab</label>
        <input ref={ref} id="global-search" type="search" value={q} onChange={(e) => { setQ(e.target.value); history.replaceState(null, '', `#/buscar?q=${encodeURIComponent(e.target.value)}`); }}
          placeholder="Buscar estructuras, términos latinos, lecciones, laboratorios…" autoComplete="off" />
      </form>
      {q && !hits.length && <p className="muted">Sin resultados para «{q}». La búsqueda ignora acentos; prueba con un sinónimo o el término latino.</p>}
      <p className="sr-only" aria-live="polite">{q ? `${hits.length} resultados` : ''}</p>
      {Object.entries(groups).map(([k, list]) => (
        <section key={k} className="card" aria-label={KIND_LABEL[k as keyof typeof KIND_LABEL]}>
          <h3>{KIND_LABEL[k as keyof typeof KIND_LABEL]} <span className="badge">{list.length}</span></h3>
          <ul className="list">
            {list.map((h) => (
              <li key={h.id}><a className="list-link" href={h.href}><div><div className="t">{h.title}</div><div className="s">{h.subtitle}</div></div><span className="chev"><Icon name="chevron" /></span></a></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
