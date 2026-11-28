import { useState } from 'react';
import { CASOS, NIVEL_LABEL, LAB_LABEL } from '../content';
import { Icon } from '../components/Icon';
import { FichaLink, Disclaimer } from '../components/Common';
import { useUser } from '../store';

export function CasesPage() {
  return (
    <div className="stack">
      <Disclaimer>Casos ficticios con fines educativos. Los valores numéricos son ilustrativos y no proceden de pacientes reales.</Disclaimer>
      <div className="card" style={{ padding: '4px 14px' }}>
        <ul className="list">
          {CASOS.map((c) => (
            <li key={c.id}><a className="list-link" href={`#/caso/${c.id}`}><div><div className="t">{c.titulo}</div><div className="s">{c.tema} · {NIVEL_LABEL[c.nivel]}</div></div><span className="chev"><Icon name="chevron" /></span></a></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CasePage({ id }: { id: string }) {
  const c = CASOS.find((x) => x.id === id);
  const { recordAttempt } = useUser();
  const [answers, setAnswers] = useState<(number | null)[]>(() => (c ? c.pasos.map(() => null) : []));
  if (!c) return <div className="card"><h2>Caso no encontrado</h2><a href="#/casos">Ver casos</a></div>;
  const step = answers.findIndex((a) => a === null);
  const finished = step === -1;
  const visible = finished ? c.pasos.length : step + 1;
  return (
    <div className="stack" style={{ maxWidth: 820 }}>
      <Disclaimer>Caso ficticio con fines educativos; no representa a ningún paciente ni constituye orientación clínica.</Disclaimer>
      <div className="card">
        <span className="badge accent">{c.tema}</span>
        <h2 style={{ marginTop: 8 }}>{c.titulo}</h2>
        <p>{c.presentacion}</p>
        {c.datos.length > 0 && (
          <table className="data"><tbody>{c.datos.map((d) => <tr key={d.etiqueta}><th scope="row">{d.etiqueta}</th><td>{d.valor}</td></tr>)}</tbody></table>
        )}
      </div>
      {c.pasos.slice(0, visible).map((p, i) => {
        const a = answers[i];
        return (
          <div key={i} className="card">
            <p className="small muted" style={{ margin: 0 }}>Paso {i + 1} de {c.pasos.length}</p>
            <h3>{p.pregunta}</h3>
            {p.opciones.map((o, j) => {
              const cls = ['option'];
              if (a !== null && j === p.correcta) cls.push('correct');
              if (a === j && j !== p.correcta) cls.push('wrong');
              return (
                <button key={j} className={cls.join(' ')} disabled={a !== null} onClick={async () => {
                  setAnswers((prev) => prev.map((x, k) => (k === i ? j : x)));
                  await recordAttempt(`caso:${c.id}:${i}`, j === p.correcta);
                }}>
                  {o}
                  {a !== null && (j === a || j === p.correcta) && <span className="exp">{p.feedback[j]}</span>}
                </button>
              );
            })}
          </div>
        );
      })}
      {finished && (
        <div className="card">
          <h3>Conclusión</h3>
          <p>{c.conclusion}</p>
          <p className="small">Aciertos: {answers.filter((a, i) => a === c.pasos[i].correcta).length} de {c.pasos.length}</p>
          <p className="small">Fichas: {c.fichas.map((f, i) => <span key={f}>{i > 0 && ' · '}<FichaLink id={f} /></span>)}</p>
          <div className="row">
            {c.laboratorio && <a className="btn small" href={`#/lab/${c.laboratorio}`}>Laboratorio: {LAB_LABEL[c.laboratorio]}</a>}
            <button className="btn small secondary" onClick={() => setAnswers(c.pasos.map(() => null))}>Repetir caso</button>
          </div>
        </div>
      )}
    </div>
  );
}
