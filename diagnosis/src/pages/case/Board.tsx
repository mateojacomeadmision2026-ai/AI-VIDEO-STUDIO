import { useState } from 'react';
import { Link2, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import type { ClueKind, LinkRelation } from '@/engine/types';
import type { PanelProps } from './panels';

const KIND: Record<ClueKind, string> = { sintoma: 'Síntoma', antecedente: 'Antecedente', signo: 'Signo', resultado: 'Resultado', imagen: 'Imagen' };

/** Pizarra de detective: pistas descubiertas ↔ hipótesis, con vínculos «apoya» / «contradice». */
export function Board({ def, state, dispatch }: PanelProps) {
  const [selClue, setSelClue] = useState<string | null>(null);
  const [newDx, setNewDx] = useState('');
  const [reason, setReason] = useState<Record<string, string>>({});
  const clues = def.clues.filter((c) => state.discoveredClues.includes(c.id));
  const available = def.diagnoses.filter((d) => !state.hypotheses.some((h) => h.dx === d.id && h.status === 'activa'));
  const label = (id: string) => def.diagnoses.find((d) => d.id === id)?.label ?? id;
  const clueLabel = (id: string) => def.clues.find((c) => c.id === id)?.label ?? id;
  const link = (dx: string, relation: LinkRelation | null) => {
    if (!selClue) return;
    dispatch({ type: 'LINK', clue: selClue, dx, relation });
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section aria-labelledby="pistas" className="card p-3">
        <h3 id="pistas" className="mb-2 font-semibold">Pistas ({clues.length})</h3>
        <p className="mb-2 text-xs text-muted">Selecciona una pista y después indica en una hipótesis si la apoya o la contradice.</p>
        <ul className="flex flex-wrap gap-1.5">
          {clues.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={selClue === c.id}
                onClick={() => setSelClue(selClue === c.id ? null : c.id)}
                className={`rounded-lg border px-2 py-1 text-left text-sm ${selClue === c.id ? 'border-info bg-info/15 text-ink' : 'border-line bg-surface-2'}`}
              >
                <span className="block text-[10px] uppercase tracking-wide text-muted">{KIND[c.kind]}</span>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="hipotesis" className="space-y-3">
        <div className="card p-3">
          <h3 id="hipotesis" className="mb-2 font-semibold">Hipótesis</h3>
          <div className="flex gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Añadir hipótesis</span>
              <select className="input" value={newDx} onChange={(e) => setNewDx(e.target.value)}>
                <option value="">Elige un diagnóstico para la pizarra…</option>
                {available.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </label>
            <button type="button" className="btn" disabled={!newDx} onClick={() => { dispatch({ type: 'ADD_HYPOTHESIS', dx: newDx }); setNewDx(''); }}>
              <Plus size={16} aria-hidden="true" />Añadir
            </button>
          </div>
        </div>
        {state.hypotheses.length === 0 && <p className="text-sm text-muted">Aún no hay hipótesis. Incluye la más probable y la más grave que no debes pasar por alto.</p>}
        {state.hypotheses.map((h) => (
          <article key={h.dx} className={`card p-3 ${h.status === 'descartada' ? 'opacity-60' : ''}`} aria-label={`Hipótesis: ${label(h.dx)}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h4 className={`font-semibold ${h.status === 'descartada' ? 'line-through' : ''}`}>{label(h.dx)}</h4>
              {h.status === 'activa' ? (
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" className="btn btn-sm" disabled={!selClue} onClick={() => link(h.dx, 'apoya')} title="La pista seleccionada apoya esta hipótesis">
                    <Link2 size={13} aria-hidden="true" />Apoya
                  </button>
                  <button type="button" className="btn btn-sm" disabled={!selClue} onClick={() => link(h.dx, 'contradice')} title="La pista seleccionada contradice esta hipótesis">
                    <X size={13} aria-hidden="true" />Contradice
                  </button>
                </div>
              ) : (
                <button type="button" className="btn btn-sm" onClick={() => dispatch({ type: 'RESTORE_HYPOTHESIS', dx: h.dx })}>
                  <RotateCcw size={13} aria-hidden="true" />Recuperar
                </button>
              )}
            </div>
            {Object.keys(h.links).length > 0 && (
              <ul className="mt-2 space-y-1 text-sm">
                {Object.entries(h.links).map(([clue, rel]) => (
                  <li key={clue} className="flex items-center justify-between gap-2">
                    <span className={rel === 'apoya' ? 'text-ok' : 'text-risk'}>{rel === 'apoya' ? '＋' : '－'} {clueLabel(clue)}</span>
                    {h.status === 'activa' && (
                      <button type="button" className="text-xs text-muted hover:text-ink" onClick={() => dispatch({ type: 'LINK', clue, dx: h.dx, relation: null })} aria-label={`Quitar vínculo ${clueLabel(clue)}`}>
                        quitar
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {h.status === 'activa' && (
              <div className="mt-2 flex gap-2">
                <label className="min-w-0 flex-1">
                  <span className="sr-only">Motivo para descartar {label(h.dx)}</span>
                  <input className="input !min-h-9 text-sm" placeholder="Motivo para descartar (opcional)" value={reason[h.dx] ?? ''} onChange={(e) => setReason({ ...reason, [h.dx]: e.target.value })} />
                </label>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => dispatch({ type: 'DISCARD_HYPOTHESIS', dx: h.dx, reason: reason[h.dx]?.trim() || undefined })}>
                  <Trash2 size={13} aria-hidden="true" />Descartar
                </button>
              </div>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
