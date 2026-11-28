import { useMemo, useState } from 'react';
import { PREGUNTAS, TEMA_LABEL, NIVEL_LABEL } from '../content';
import type { Pregunta, Tema, Nivel } from '../content/types';
import { QuestionCard } from '../components/QuestionCard';
import { useUser } from '../store';
import { navigate } from '../router';

function shuffle<T>(a: T[], seed: number): T[] {
  const r = [...a];
  let s = seed;
  for (let i = r.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function QuizPage({ query }: { query: URLSearchParams }) {
  const { attempts } = useUser();
  const tema = (query.get('tema') ?? '') as Tema | '';
  const nivel = (query.get('nivel') ?? '') as Nivel | '';
  const soloFalladas = query.get('falladas') === '1';
  const [seed, setSeed] = useState(() => Date.now() % 100000);
  const [i, setI] = useState(0);
  const [score, setScore] = useState({ ok: 0, total: 0 });

  const pool: Pregunta[] = useMemo(() => shuffle(PREGUNTAS.filter((q) => (!tema || q.tema === tema) && (!nivel || q.nivel === nivel) && (!soloFalladas || (attempts[q.id] && !attempts[q.id].last))), seed).slice(0, 10),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tema, nivel, soloFalladas, seed]);
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(query);
    if (v) p.set(k, v); else p.delete(k);
    setI(0); setScore({ ok: 0, total: 0 }); setSeed(Date.now() % 100000);
    navigate(`#/quiz?${p.toString()}`);
  };
  const q = pool[i];
  return (
    <div className="stack" style={{ maxWidth: 820 }}>
      <div className="row">
        <select aria-label="Tema" value={tema} onChange={(e) => set('tema', e.target.value)} style={{ maxWidth: 260 }}>
          <option value="">Todos los temas</option>
          {Object.entries(TEMA_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select aria-label="Nivel" value={nivel} onChange={(e) => set('nivel', e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">Todos los niveles</option>
          {Object.entries(NIVEL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="chip" aria-pressed={soloFalladas} onClick={() => set('falladas', soloFalladas ? '' : '1')}>Solo falladas</button>
      </div>
      {pool.length === 0 ? (
        <div className="card"><p style={{ margin: 0 }}>No hay preguntas con estos filtros{soloFalladas ? ' (no tienes preguntas falladas pendientes)' : ''}.</p></div>
      ) : q ? (
        <>
          <QuestionCard key={`${seed}-${q.id}`} q={q} index={i} total={pool.length} onAnswered={(ok) => setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }))} />
          <div className="row">
            <span className="small muted">Aciertos: {score.ok}/{score.total}</span>
            <span className="spacer" />
            <button className="btn" disabled={score.total <= i} onClick={() => setI(i + 1)}>{i + 1 < pool.length ? 'Siguiente' : 'Ver resultado'}</button>
          </div>
        </>
      ) : (
        <div className="card">
          <h2>Resultado: {score.ok} de {score.total}</h2>
          <p>{score.ok === score.total ? '¡Excelente!' : 'Repasa las explicaciones de las preguntas falladas. Puedes practicarlas con el filtro «Solo falladas».'}</p>
          <div className="row">
            <button className="btn" onClick={() => { setI(0); setScore({ ok: 0, total: 0 }); setSeed(Date.now() % 100000); }}>Nueva ronda</button>
            <a className="btn secondary" href="#/quiz?falladas=1">Practicar falladas</a>
          </div>
        </div>
      )}
      <p className="small muted">{PREGUNTAS.length} preguntas en total. Cada opción incluye la explicación de por qué es correcta o incorrecta.</p>
    </div>
  );
}
