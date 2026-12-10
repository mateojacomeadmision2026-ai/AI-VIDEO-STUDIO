import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, MessageSquare } from 'lucide-react';
import { askTutor, caseHints, type TutorAnswer } from '@/tutor/tutor';
import type { PanelProps } from './panels';

const HREF = { leccion: '/aula/leccion/', articulo: '/biblioteca/', prueba: '/laboratorio?prueba=', organo: '/atlas?organo=' } as const;

export function TutorAsk() {
  const [q, setQ] = useState('');
  const [a, setA] = useState<TutorAnswer | null>(null);
  return (
    <div>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); setA(askTutor(q)); }}>
        <label className="min-w-[12rem] flex-1">
          <span className="sr-only">Pregunta al tutor</span>
          <input className="input" placeholder="Pregunta un concepto: «anión gap», «CURB-65»…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <button type="submit" className="btn" disabled={!q.trim()}><MessageSquare size={16} aria-hidden="true" />Preguntar</button>
      </form>
      {a && (
        <div className="mt-3 text-sm" aria-live="polite">
          <p className={a.found ? 'text-muted' : 'text-warn'}>{a.text}</p>
          <ul className="mt-2 space-y-2">
            {a.sources.map((s) => (
              <li key={`${s.kind}-${s.id}`} className="rounded-lg bg-surface-2 p-2">
                <Link to={`${HREF[s.kind]}${s.id}`} className="font-semibold text-info underline">{s.title}</Link>
                <p className="text-muted">{s.excerpt}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function TutorPanel({ def, state, mode }: PanelProps) {
  const hints = useMemo(() => caseHints(def, state), [def, state]);
  const [level, setLevel] = useState(1);
  const showHints = mode === 'aprendizaje';
  return (
    <aside className="card space-y-3 p-4" aria-label="Tutor local">
      <div className="flex items-center gap-2">
        <Lightbulb size={18} className="text-warn" aria-hidden="true" />
        <h3 className="font-semibold">Tutor</h3>
        <span className="chip">basado en reglas</span>
      </div>
      {showHints ? (
        <div aria-live="polite">
          {hints.slice(0, level).map((h) => (
            <div key={h.id} className="mb-2 rounded-lg bg-surface-2 p-3 text-sm">
              <p className="font-semibold">{h.title}</p>
              <p className="text-muted">{h.detail}</p>
            </div>
          ))}
          {level < hints.length && (
            <button type="button" className="btn btn-sm" onClick={() => setLevel(level + 1)}>Otra sugerencia</button>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted">En este modo el tutor no da pistas sobre el caso. Puedes consultar conceptos.</p>
      )}
      <TutorAsk />
    </aside>
  );
}
