import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { db } from '@/data/repository';
import { CERTAINTY_DESCRIPTIONS, CERTAINTY_LABELS } from '@/domain/model/labels';
import type { Certainty } from '@/domain/model/types';
import { formatCitation } from '@/components/history/SourceList';
import { CertaintyBadge } from '@/components/history/CertaintyBadge';
import { PageHeader, inputClass } from '@/components/ui/primitives';
import { normalize } from '@/domain/search/normalize';

export default function SourcesPage() {
  const { hash } = useLocation();
  const [q, setQ] = useState('');
  const usage = useMemo(() => {
    const m = new Map<string, number>();
    const all = [...db.events, ...db.civilizations, ...db.people, ...db.places, ...db.boundaries, ...db.routes, ...db.quiz];
    for (const r of all) for (const s of r.sources) m.set(s, (m.get(s) ?? 0) + 1);
    return m;
  }, []);
  const sources = useMemo(() => {
    const n = normalize(q);
    return [...db.sources]
      .filter((s) => !n || normalize(`${s.title} ${(s.authors ?? []).join(' ')} ${s.publisher ?? ''}`).includes(n))
      .sort((a, b) => ((a.authors?.[0] ?? a.title).localeCompare(b.authors?.[0] ?? b.title, 'es')));
  }, [q]);

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    el?.scrollIntoView({ block: 'center' });
    el?.classList.add('ring-2', 'ring-gold');
  }, [hash]);

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="Rigor histórico" title="Fuentes y metodología" subtitle="Cada registro de TimeAtlas cita obras publicadas o instituciones reconocidas. No se inventan autores, enlaces ni fechas." />

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-3 font-display text-lg font-semibold text-ink">Niveles de certeza</h2>
          <ul className="space-y-3">
            {(Object.keys(CERTAINTY_LABELS) as Certainty[]).map((c) => (
              <li key={c} className="flex gap-3"><CertaintyBadge certainty={c} /><span className="text-sm text-muted">{CERTAINTY_DESCRIPTIONS[c]}</span></li>
            ))}
          </ul>
        </div>
        <div className="card space-y-2 p-6 text-sm leading-relaxed text-muted">
          <h2 className="mb-1 font-display text-lg font-semibold text-ink">Cómo se representa el espacio</h2>
          <p>El mapa base es la geografía <strong className="text-ink">actual</strong> (Natural Earth). No se dibujan fronteras históricas sin una fuente que las respalde: las extensiones se muestran como <strong className="text-ink">áreas aproximadas</strong> circulares, etiquetadas como tales.</p>
          <p>Las rutas son <strong className="text-ink">reconstrucciones aproximadas</strong> por puntos de paso documentados.</p>
          <p>Las fechas usan el calendario gregoriano proléptico con numeración astronómica interna (no existe el año 0). «c.» indica fecha aproximada.</p>
          <p>Las cifras de combatientes o víctimas solo aparecen cuando las fuentes ofrecen un consenso razonable.</p>
        </div>
      </section>

      <section aria-labelledby="bib">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 id="bib" className="font-display text-2xl font-semibold text-ink">Bibliografía ({db.sources.length})</h2>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar por autor o título" aria-label="Filtrar bibliografía" className={`${inputClass} w-full sm:w-72`} />
        </div>
        <ol className="space-y-2">
          {sources.map((s) => (
            <li key={s.id} id={s.id} className="card scroll-mt-24 p-4 text-sm">
              <p className="text-ink">{formatCitation(s)}</p>
              <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted">
                <span>Citada en {usage.get(s.id) ?? 0} registros</span>
                {s.doi && <a className="text-accent" href={`https://doi.org/${s.doi}`} target="_blank" rel="noreferrer">DOI {s.doi}</a>}
                {s.url && <a className="text-accent" href={s.url} target="_blank" rel="noreferrer">Enlace</a>}
                {s.notes && <span>{s.notes}</span>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
