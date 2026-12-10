import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { REFERENCES, citeShort, refLink } from '@/data/references';
import { CERTAINTY_LABEL, type Certainty, type EvidenceTopic } from '@/types/content';
import { Badge, Callout, Card, CertaintyBadge, FavoriteButton, PageHeader } from '@/design-system/components';
import { useDocumentTitle } from '@/hooks/useVisit';
import { downloadText, norm } from '@/utils/text';
import { Icon } from '@/design-system/Icon';

const TOPICS: Record<EvidenceTopic, string> = { anatomia: 'Anatomía', evaluacion: 'Evaluación', ejercicio: 'Ejercicio terapéutico', patologia: 'Patologías', especialidades: 'Especialidades', biomecanica: 'Biomecánica', rehabilitacion: 'Rehabilitación', guias: 'Guías de práctica clínica', investigacion: 'Investigación' };
const TYPES = { libro: 'Libro', guia: 'Guía', 'revision-sistematica': 'Revisión sistemática', consenso: 'Consenso', articulo: 'Artículo', clasificacion: 'Clasificación', 'documento-profesional': 'Documento profesional' } as const;
const VER = { pubmed: ['Verificada en PubMed', 'ok'], catalogo: ['Identificada por editorial/URL oficial', 'info'], pendiente: ['Identificador pendiente de verificación', 'warn'] } as const;

export default function EvidencePage() {
  useDocumentTitle('Biblioteca científica');
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState<EvidenceTopic | ''>('');
  const [cert, setCert] = useState<Certainty | ''>('');
  const focus = params.get('ref');
  useEffect(() => { if (focus) setTimeout(() => document.getElementById(`ref-${focus}`)?.scrollIntoView({ block: 'center' }), 100); }, [focus]);
  const list = useMemo(() => REFERENCES.filter((r) => (!q || norm(`${r.title} ${r.authors} ${r.summary} ${r.source}`).includes(norm(q))) && (!topic || r.topics.includes(topic)) && (!cert || r.certainty === cert)).sort((a, b) => b.year - a.year), [q, topic, cert]);
  const bib = () => downloadText('physioverse-referencias.txt', REFERENCES.map((r) => `${r.authors}. ${r.title}. ${r.source}.${r.doi ? ` doi:${r.doi}` : ''}${r.pmid ? ` PMID:${r.pmid}` : ''}${r.url && !r.doi ? ` ${r.url}` : ''}`).join('\n'), 'text/plain');
  return (
    <div>
      <PageHeader eyebrow="Evidence Library" icon="evidence" title="Biblioteca científica" subtitle={`${REFERENCES.length} fuentes reales con año, identificador (DOI/PMID/URL), resumen original, fecha de revisión y nivel de certeza. ${REFERENCES.filter((r) => r.verified === 'pubmed').length} artículos verificados contra PubMed.`}
        actions={<button className="chip" onClick={bib}><Icon name="download" size={13} />Exportar bibliografía</button>} />
      <Callout tone="info" title="Cómo leer los niveles de certeza">«Consolidada»: respaldo consistente de guías o revisiones. «Moderada»: buena evidencia con limitaciones. «Limitada»: pocos estudios o resultados inconsistentes. «Hipótesis»: modelos explicativos en debate. «Modelo educativo»: simplificación didáctica. Las fichas se revisan y actualizan mediante el campo de fecha de revisión (ver docs/CONTENT_UPDATES.md).</Callout>
      <div className="card my-5 grid gap-2 p-3 sm:grid-cols-3">
        <input className="field sm:col-span-3" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por título, autor o tema…" aria-label="Buscar referencia" />
        <select className="field" value={topic} onChange={(e) => setTopic(e.target.value as EvidenceTopic)} aria-label="Tema"><option value="">Todos los temas</option>{Object.entries(TOPICS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="field" value={cert} onChange={(e) => setCert(e.target.value as Certainty)} aria-label="Certeza"><option value="">Cualquier certeza</option>{Object.entries(CERTAINTY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      <p className="mb-3 text-sm text-fg-3">{list.length} referencias</p>
      <div className="space-y-3">
        {list.map((r) => {
          const href = refLink(r);
          const v = VER[r.verified ?? 'pendiente'];
          return (
            <Card key={r.id} as="article" className={focus === r.id ? 'ring-2 ring-accent' : ''}>
              <div id={`ref-${r.id}`} className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap gap-1.5"><Badge>{TYPES[r.type]}</Badge>{r.certainty && <CertaintyBadge c={r.certainty} />}<Badge tone={v[1]}>{v[0]}</Badge></div>
                  <h2 className="font-semibold leading-snug">{r.title}</h2>
                  <p className="text-sm text-fg-2">{r.authors} · {r.year} · <span className="text-fg-3">{r.source}</span></p>
                  <p className="mt-2 text-sm text-fg-2">{r.summary}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fg-3">
                    {r.topics.map((t) => <span key={t} className="chip">{TOPICS[t]}</span>)}
                    <span>Revisada: {r.reviewed}</span>
                    {r.pmid && <span>PMID {r.pmid}</span>}
                    {href && <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent">{r.doi ? `doi:${r.doi}` : 'Enlace'}<Icon name="external" size={12} /></a>}
                  </div>
                </div>
                <FavoriteButton item={{ kind: 'evidencia', id: r.id, title: citeShort(r), path: `/evidencia?ref=${r.id}` }} />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
