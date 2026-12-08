import { getSource } from '@/data/repository';
import type { HistoricalSource } from '@/domain/model/types';
import { Icon } from '../ui/Icon';

export function formatCitation(s: HistoricalSource): string {
  const who = s.authors?.join(', ') ?? (s.editors ? `${s.editors.join(', ')} (ed.)` : '');
  const parts = [who, s.year ? `(${s.year})` : '', s.title].filter(Boolean).join(' ');
  const pub = [s.journal, s.volume, s.pages, s.publisher].filter(Boolean).join(', ');
  return pub ? `${parts}. ${pub}.` : `${parts}.`;
}

const KIND: Record<HistoricalSource['kind'], string> = {
  libro: 'Libro',
  articulo: 'Artículo',
  'fuente-primaria': 'Fuente primaria',
  institucion: 'Institución',
  datos: 'Datos',
};

export function SourceList({ ids, title = 'Fuentes' }: { ids: string[]; title?: string }) {
  const sources = ids.map(getSource).filter((s): s is HistoricalSource => !!s);
  if (!sources.length) return null;
  return (
    <section aria-label={title}>
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-muted">
        <Icon name="book" size={16} /> {title}
      </h3>
      <ol className="space-y-2.5">
        {sources.map((s) => (
          <li key={s.id} id={`src-${s.id}`} className="rounded-2xl bg-surface-2 px-4 py-3 text-sm leading-relaxed">
            <span className="mr-2 rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-faint">{KIND[s.kind]}</span>
            <span className="text-ink">{formatCitation(s)}</span>
            {s.doi && (
              <a className="ml-1 inline-flex items-center gap-1 text-accent hover:underline" href={`https://doi.org/${s.doi}`} target="_blank" rel="noreferrer">
                DOI {s.doi} <Icon name="external" size={12} />
              </a>
            )}
            {s.url && (
              <a className="ml-1 inline-flex items-center gap-1 text-accent hover:underline" href={s.url} target="_blank" rel="noreferrer">
                Enlace <Icon name="external" size={12} />
              </a>
            )}
            {s.notes && <p className="mt-1 text-[13px] text-muted">{s.notes}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
