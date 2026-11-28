import { useMemo, useState } from 'react';
import { DIAGRAMS, DIAGRAM_BY_ID } from '../atlas/diagrams';
import { DiagramView } from '../components/DiagramView';
import { getFicha } from '../content';
import { useUser } from '../store';

const PLAYABLE = DIAGRAMS.filter((d) => d.regiones.length >= 4 && d.id !== 'arbol-bronquial');

export function IdentifyPage() {
  const { recordAttempt } = useUser();
  const [dId, setDId] = useState(PLAYABLE[0].id);
  const def = DIAGRAM_BY_ID.get(dId)!;
  const targets = useMemo(() => {
    const t = [...new Set(def.regiones)].filter((id) => getFicha(id));
    for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
    return t;
  }, [def]);
  const [round, setRound] = useState(0);
  const target = targets[round % targets.length];
  const [feedback, setFeedback] = useState<{ ok: boolean; picked: string } | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });

  const pick = async (id: string) => {
    if (feedback) return;
    const ok = id === target;
    setFeedback({ ok, picked: id });
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
    await recordAttempt(`id:${def.id}:${target}`, ok);
  };
  const next = () => { setFeedback(null); setRound((r) => r + 1); };

  return (
    <div className="stack" style={{ maxWidth: 820 }}>
      <label className="field"><span>Diagrama</span>
        <select value={dId} onChange={(e) => { setDId(e.target.value); setRound(0); setFeedback(null); }}>
          {PLAYABLE.map((d) => <option key={d.id} value={d.id}>{d.titulo}</option>)}
        </select>
      </label>
      <div className="card">
        <p style={{ marginTop: 0 }} aria-live="polite">Toca: <strong data-testid="identify-target">{getFicha(target)?.nombre}</strong></p>
        <DiagramView def={def} showLabels={false} onSelect={pick} selected={feedback ? target : null} highlight={feedback ? [target, feedback.picked] : null} ariaLabel={`${def.titulo} (identificación, sin etiquetas)`} />
        {feedback && (
          <div className={`notice ${feedback.ok ? 'info' : ''}`} role="status" style={{ marginTop: 10 }}>
            {feedback.ok ? <><strong>¡Correcto!</strong> </> : <><strong>No es correcto.</strong> Has tocado «{getFicha(feedback.picked)?.nombre}». La estructura correcta aparece resaltada. </>}
            <a href={`#/ficha/${target}`}>Ver ficha</a>
          </div>
        )}
        <div className="row" style={{ marginTop: 10 }}>
          <span className="small muted">Aciertos: {score.ok}/{score.total}</span>
          <span className="spacer" />
          <button className="btn" onClick={next} disabled={!feedback}>Siguiente</button>
        </div>
      </div>
      <p className="small muted">Modo accesible: cada región es un botón enfocable con el teclado (Tab y Enter). Las etiquetas se ocultan durante el ejercicio.</p>
    </div>
  );
}
