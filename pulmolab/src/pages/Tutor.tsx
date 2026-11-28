import { useMemo, useState } from 'react';
import { answer, recommendations } from '../lib/tutor';
import { TUTOR, LECCIONES, CASOS, getFicha, LAB_LABEL } from '../content';
import { useUser } from '../store';
import { Icon } from '../components/Icon';

function linkFor(e: string): { href: string; label: string } | null {
  const [k, id] = e.split(':');
  switch (k) {
    case 'ficha': return { href: `#/ficha/${id}`, label: `Ficha: ${getFicha(id)?.nombre ?? id}` };
    case 'leccion': return { href: `#/leccion/${id}`, label: `Lección: ${LECCIONES.find((l) => l.id === id)?.titulo ?? id}` };
    case 'lab': return { href: `#/lab/${id}`, label: `Laboratorio: ${(LAB_LABEL as Record<string, string>)[id] ?? id}` };
    case 'caso': return { href: `#/caso/${id}`, label: `Caso: ${CASOS.find((c) => c.id === id)?.titulo ?? id}` };
    case 'atlas': return { href: `#/atlas?vista=2d&d=${id}`, label: 'Abrir en el atlas' };
    case 'pagina': return { href: `#/${id}`, label: id === 'acerca' ? 'Fuentes y validación' : id === 'progreso' ? 'Mi progreso' : 'Aprender' };
    default: return null;
  }
}

export function TutorPage({ query }: { query: URLSearchParams }) {
  const user = useUser();
  const preset = query.get('q');
  const presetEntry = preset ? TUTOR.find((t) => t.id === preset) : undefined;
  const [text, setText] = useState(presetEntry?.pregunta ?? '');
  const [asked, setAsked] = useState(presetEntry?.pregunta ?? '');
  const res = useMemo(() => (asked ? answer(asked) : null), [asked]);
  const recs = recommendations(user);
  return (
    <div className="stack" style={{ maxWidth: 860 }}>
      <div className="notice info"><strong>Tutor offline. </strong>No es un chatbot generativo: busca entre respuestas redactadas de antemano y aplica reglas pedagógicas según tu progreso local. No responde consultas médicas personales.</div>
      <form className="card stack" onSubmit={(e) => { e.preventDefault(); setAsked(text); }} role="search">
        <label className="field" htmlFor="tutor-q"><span>Escribe tu pregunta</span></label>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <input id="tutor-q" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ej.: ¿qué diferencia hay entre capacidad vital y volumen residual?" />
          <button className="btn" type="submit">Preguntar</button>
        </div>
      </form>
      {res && (
        <section className="stack" aria-live="polite" aria-label="Respuesta del tutor">
          {res.safety && <div className="notice" role="alert"><strong>Importante: </strong>PulmoLab no puede valorar síntomas ni casos personales. Ante síntomas respiratorios, consulta con un profesional sanitario; en una urgencia, llama al número de emergencias de tu país.</div>}
          {res.entries.map((e) => (
            <div key={e.id} className="card">
              <h3>{e.pregunta}</h3>
              <p>{e.respuesta}</p>
              <div className="row">{e.enlaces.map((l) => { const x = linkFor(l); return x ? <a key={l} className="btn small secondary" href={x.href}>{x.label}</a> : null; })}</div>
            </div>
          ))}
          {!res.entries.length && <div className="card"><p style={{ margin: 0 }}>No tengo una respuesta preescrita para esa pregunta. Prueba con otras palabras o revisa los resultados relacionados.</p></div>}
          {res.hits.length > 0 && (
            <div className="card"><h3>Contenido relacionado</h3>
              <ul className="list">{res.hits.map((h) => <li key={h.kind + h.id}><a className="list-link" href={h.href}><div><div className="t">{h.title}</div><div className="s">{h.subtitle}</div></div><span className="chev"><Icon name="chevron" /></span></a></li>)}</ul>
            </div>
          )}
        </section>
      )}
      <div className="card">
        <h3>Recomendaciones según tu progreso</h3>
        <ul className="list">{recs.map((r) => <li key={r.href + r.title}><a className="list-link" href={r.href}><div><div className="t">{r.title}</div><div className="s">{r.reason}</div></div><span className="chev"><Icon name="chevron" /></span></a></li>)}</ul>
      </div>
      <div className="card">
        <h3>Preguntas frecuentes</h3>
        <div className="chips">{TUTOR.map((t) => <button key={t.id} className="chip" onClick={() => { setText(t.pregunta); setAsked(t.pregunta); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t.pregunta}</button>)}</div>
      </div>
    </div>
  );
}
