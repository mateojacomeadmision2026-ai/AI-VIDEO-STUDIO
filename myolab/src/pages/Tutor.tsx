import { useState } from 'react';
import { ask, type TutorReply } from '../lib/tutor';
import { useUser, weakTopics } from '../lib/store';
import { Notice, PageTitle } from '../components/ui';

const EXAMPLES = ['¿Qué nervio inerva el deltoides?', '¿Qué músculos flexionan el codo?', 'Lesión del nervio radial', 'Diferencia entre sóleo y gastrocnemio', 'Origen del bíceps braquial', '¿Qué es el sarcómero?'];

export function Tutor() {
  const { quiz, settings, setSettings } = useUser();
  const [q, setQ] = useState('');
  const [log, setLog] = useState<{ q: string; r: TutorReply; showHint: boolean }[]>([]);
  const send = (text: string) => {
    if (!text.trim()) return;
    const r = ask(text, { weakTopics: weakTopics(quiz), socratic: settings.socratic });
    setLog((l) => [...l, { q: text, r, showHint: settings.socratic && !!r.hint }]);
    setQ('');
  };
  return (
    <>
      <PageTitle title="Tutor offline" lead="Respuestas preescritas construidas con reglas a partir de las fichas y el glosario. No es un chatbot generativo y no usa servicios externos." />
      <label className="hstack small"><input type="checkbox" checked={settings.socratic} onChange={(e) => setSettings({ socratic: e.target.checked })} /> Modo socrático: mostrar primero una pista</label>
      <div className="chat" style={{ margin: '16px 0' }} aria-live="polite">
        {log.length === 0 && <div className="bubble bot"><p>Hola. Pregunta por inervación, origen e inserción, acciones, músculos de un movimiento, lesiones de nervios, comparaciones o definiciones.</p><div className="pill-list">{EXAMPLES.map((e) => <button key={e} className="pill" onClick={() => send(e)}>{e}</button>)}</div></div>}
        {log.map((x, i) => (
          <div key={i} className="stack" style={{ gap: 6 }}>
            <div className="bubble me">{x.q}</div>
            <div className="bubble bot" data-testid="tutor-reply">
              {x.showHint ? (<><p><strong>Pista:</strong> {x.r.hint}</p><button className="btn small" onClick={() => setLog((l) => l.map((y, k) => (k === i ? { ...y, showHint: false } : y)))}>Ver respuesta</button></>) : (
                <>{x.r.text.map((t, k) => <p key={k}>{t}</p>)}
                  {x.r.links.length > 0 && <div className="pill-list">{x.r.links.map((l) => <a key={l.href} className="pill" href={`#${l.href}`}>{l.label}</a>)}</div>}
                  <p className="small muted" style={{ marginTop: 8 }}>Intención detectada: {x.r.intent}{x.r.rule ? ` · ${x.r.rule}` : ''}</p></>
              )}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="hstack" style={{ position: 'sticky', bottom: 80 }}>
        <label htmlFor="tq" className="sr-only">Pregunta</label>
        <input id="tq" type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Escribe tu pregunta…" style={{ flex: 1 }} autoComplete="off" />
        <button className="btn primary" type="submit">Preguntar</button>
      </form>
      <Notice kind="info">Las respuestas se generan con plantillas sobre datos en estado borrador. Verifica con la ficha y la bibliografía.</Notice>
    </>
  );
}
