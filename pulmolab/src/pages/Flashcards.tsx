import { useMemo, useState } from 'react';
import { buildDeck, type DeckId, type Card } from '../lib/deck';
import { formatInterval, review, newCard, type Grade } from '../lib/srs';
import { useUser } from '../store';

const DECKS: { id: DeckId; label: string }[] = [
  { id: 'todo', label: 'Todo' }, { id: 'glosario', label: 'Glosario' }, { id: 'anatomia', label: 'Anatomía' }, { id: 'segmentos', label: 'Segmentos' },
];
const NEW_PER_SESSION = 10;

export function FlashcardsPage() {
  const { srs, gradeCard, ready } = useUser();
  const [deck, setDeck] = useState<DeckId>('todo');
  const [flipped, setFlipped] = useState(false);
  const [sessionSeen, setSessionSeen] = useState(0);
  const [nonce, setNonce] = useState(0);

  const all = useMemo(() => buildDeck().filter((c) => deck === 'todo' || c.deck === deck), [deck]);
  const now = Date.now();
  const queue: Card[] = useMemo(() => {
    const due = all.filter((c) => srs[c.id] && srs[c.id].due <= now).sort((a, b) => srs[a.id].due - srs[b.id].due);
    const fresh = all.filter((c) => !srs[c.id]).slice(0, Math.max(0, NEW_PER_SESSION - sessionSeen));
    return [...due, ...fresh];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, srs, nonce]);

  const learned = all.filter((c) => srs[c.id] && srs[c.id].reps > 0).length;
  const card = queue[0];
  const state = card ? srs[card.id] ?? newCard() : null;

  const grade = async (g: Grade) => {
    if (!card) return;
    if (!srs[card.id]) setSessionSeen((x) => x + 1);
    await gradeCard(card.id, g);
    setFlipped(false);
    setNonce((x) => x + 1);
  };

  if (!ready) return <p className="muted">Cargando…</p>;
  return (
    <div className="stack" style={{ maxWidth: 720 }}>
      <div className="row">
        <div className="seg-control" role="group" aria-label="Mazo">
          {DECKS.map((d) => <button key={d.id} aria-pressed={deck === d.id} onClick={() => { setDeck(d.id); setFlipped(false); }}>{d.label}</button>)}
        </div>
        <span className="spacer" />
        <span className="small muted">{learned}/{all.length} aprendidas · {queue.length} en cola</span>
      </div>
      {card && state ? (
        <>
          <div className="card flashcard" role="button" tabIndex={0} aria-label={flipped ? 'Tarjeta (reverso)' : 'Tarjeta (anverso). Pulsa para ver la respuesta'}
            onClick={() => setFlipped(true)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped(true); } }}>
            {card.hint && <span className="badge" style={{ marginBottom: 10 }}>{card.deck === 'segmentos' ? 'Segmento' : card.hint}</span>}
            <strong>{card.front}</strong>
            {flipped ? (
              <div className="back" aria-live="polite">{card.back}{card.deck === 'segmentos' && card.hint && <div className="small muted"><i>{card.hint}</i></div>}</div>
            ) : <div className="back muted small">Toca para ver la respuesta</div>}
          </div>
          {flipped ? (
            <div className="row" role="group" aria-label="Califica tu respuesta" style={{ justifyContent: 'center' }}>
              {([[0, 'Otra vez'], [3, 'Difícil'], [4, 'Bien'], [5, 'Fácil']] as [Grade, string][]).map(([g, l]) => (
                <button key={g} className={`btn ${g === 0 ? 'danger' : g === 4 ? '' : 'secondary'}`} onClick={() => grade(g)}>
                  {l}<span className="small" style={{ opacity: 0.75 }}> · {formatInterval(review(state, g).interval)}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="row" style={{ justifyContent: 'center' }}><button className="btn" onClick={() => setFlipped(true)}>Mostrar respuesta</button></div>
          )}
          {card.href && <p className="small" style={{ textAlign: 'center' }}><a href={card.href}>Abrir ficha relacionada</a></p>}
        </>
      ) : (
        <div className="card"><h2>¡Sesión terminada!</h2><p>No quedan tarjetas pendientes en este mazo por ahora. Vuelve más tarde: las tarjetas reaparecen cuando toca repasarlas.</p>
          <button className="btn secondary" onClick={() => { setSessionSeen(0); setNonce((x) => x + 1); }}>Estudiar {NEW_PER_SESSION} tarjetas nuevas más</button></div>
      )}
      <p className="small muted">Algoritmo de repetición espaciada tipo SM-2: los intervalos crecen al acertar y se reinician al fallar. El estado se guarda en este dispositivo.</p>
    </div>
  );
}
