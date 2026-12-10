import { useState } from 'react';
import type { DiagnosisSubmission } from '@/engine/types';
import type { PanelProps } from './panels';

export function DiagnosisForm({ def, state, dispatch }: PanelProps) {
  const active = state.hypotheses.filter((h) => h.status === 'activa').map((h) => h.dx);
  const [primary, setPrimary] = useState(active[0] ?? '');
  const [diffs, setDiffs] = useState<string[]>(active.slice(1));
  const [confidence, setConfidence] = useState<DiagnosisSubmission['confidence']>('moderada');
  const toggle = (id: string) => setDiffs((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!primary) return;
        dispatch({ type: 'SUBMIT_DIAGNOSIS', submission: { primary, differentials: diffs.filter((d) => d !== primary), confidence } });
      }}
    >
      <fieldset className="card p-4">
        <legend className="px-1 font-semibold">Diagnóstico principal</legend>
        <div className="mt-2 grid gap-2">
          {def.diagnoses.map((d) => (
            <label key={d.id} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 ${primary === d.id ? 'border-accent bg-accent/10' : 'border-line'}`}>
              <input type="radio" name="primary" value={d.id} checked={primary === d.id} onChange={() => setPrimary(d.id)} className="size-4 accent-[var(--accent)]" />
              <span>{d.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="card p-4">
        <legend className="px-1 font-semibold">Diagnóstico diferencial que mantienes abierto</legend>
        <p className="text-sm text-muted">Marca las alternativas que todavía considerarías o que habría que descartar activamente.</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {def.diagnoses.filter((d) => d.id !== primary).map((d) => (
            <label key={d.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2">
              <input type="checkbox" checked={diffs.includes(d.id)} onChange={() => toggle(d.id)} className="size-4 accent-[var(--accent)]" />
              <span className="text-sm">{d.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="card p-4">
        <legend className="px-1 font-semibold">Confianza</legend>
        <p className="text-sm text-muted">Una confianza bien calibrada forma parte del razonamiento: si los datos no son concluyentes, dilo.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(['alta', 'moderada', 'baja'] as const).map((c) => (
            <label key={c} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 ${confidence === c ? 'border-accent bg-accent/10' : 'border-line'}`}>
              <input type="radio" name="confidence" checked={confidence === c} onChange={() => setConfidence(c)} className="size-4 accent-[var(--accent)]" />
              <span className="capitalize">{c}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={() => dispatch({ type: 'BACK_TO_INVESTIGATION' })}>Volver a investigar</button>
        <button type="submit" className="btn btn-primary" disabled={!primary}>Confirmar diagnóstico</button>
      </div>
    </form>
  );
}
