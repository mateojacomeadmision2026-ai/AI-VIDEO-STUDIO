import { useEffect, useRef, useState } from 'react';
import { joints, jointById, romNote, muscleById } from '../data';
import { rolesFor, angleAt } from '../lib/kinematics';
import { JointDiagram } from '../components/JointDiagram';
import { Notice, PageTitle } from '../components/ui';
import { Icon } from '../components/Icon';
import { navigate } from '../lib/router';
import { useUser } from '../lib/store';
import type { Muscle } from '../data/types';

function Group({ title, items, hl, color }: { title: string; items: Muscle[]; hl?: string; color: string }) {
  return (
    <section>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: 10, height: 10, borderRadius: 5, background: color, display: 'inline-block' }} />{title} <span className="muted small">({items.length})</span></h3>
      {items.length ? <ul className="pill-list">{items.map((m) => <li key={m.id}><a className={`pill ${m.id === hl ? 'on' : ''}`} href={`#/musculo/${m.id}`}>{m.es}</a></li>)}</ul> : <p className="muted small">Ninguno registrado en las fichas.</p>}
    </section>
  );
}

export function MovementLab({ query }: { query: URLSearchParams }) {
  const jid = query.get('j') && jointById.has(query.get('j')!) ? query.get('j')! : 'codo';
  const joint = jointById.get(jid)!;
  const mid = joint.movements.find((m) => m.id === query.get('m'))?.id ?? joint.movements[0].id;
  const mv = joint.movements.find((m) => m.id === mid)!;
  const hl = query.get('hl') ?? undefined;
  const { settings } = useUser();
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const raf = useRef<number>(0);
  useEffect(() => { setT(0); setPlaying(false); }, [jid, mid]);
  useEffect(() => {
    if (!playing || !mv.anim) return;
    const reduce = settings.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setT(1); setPlaying(false); return; }
    let start: number | null = null; const dur = 2200;
    const step = (ts: number) => {
      start ??= ts;
      const p = ((ts - start) % (dur * 2)) / dur;
      setT(p <= 1 ? p : 2 - p);
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, mv, settings.reduceMotion]);
  const roles = rolesFor(jid, mid);
  const angle = angleAt(jid, mv, t);
  const go = (j: string, m?: string) => navigate(`/labs/movimientos?j=${j}${m ? `&m=${m}` : ''}${hl ? `&hl=${hl}` : ''}`);

  return (
    <>
      <PageTitle title="Movimientos por articulación" lead="Selecciona una articulación y un movimiento. Los músculos se derivan de las acciones registradas en las fichas." />
      <div className="toolbar">
        <label className="lbl" htmlFor="jsel">Articulación</label>
        <select id="jsel" value={jid} onChange={(e) => go(e.target.value)} style={{ maxWidth: 360 }}>
          {joints.map((j) => <option key={j.id} value={j.id}>{j.es}</option>)}
        </select>
      </div>
      <div className="pill-list" role="group" aria-label="Movimientos" style={{ marginBottom: 12 }}>
        {joint.movements.map((m) => <button key={m.id} className={`pill ${m.id === mid ? 'on' : ''}`} aria-pressed={m.id === mid} onClick={() => go(jid, m.id)}>{m.es}</button>)}
      </div>
      {hl && muscleById.get(hl) && <p className="small">Resaltado: <strong>{muscleById.get(hl)!.es}</strong></p>}
      <div className="split">
        <div className="stack">
          <div className="svgbox" data-testid="joint-diagram"><JointDiagram jointId={jid} movement={mv} angle={angle} active={t > 0} /></div>
          {mv.anim && (
            <div className="card">
              <div className="hstack">
                <button className="btn primary small" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}><Icon name={playing ? 'pause' : 'play'} size={16} />{playing ? 'Pausa' : 'Animar'}</button>
                <span className="small muted">Recorrido {mv.anim.from}° → {mv.anim.to}°</span>
              </div>
              <label className="lbl" htmlFor="tslider">Posición del movimiento</label>
              <input id="tslider" type="range" min={0} max={100} value={Math.round(t * 100)} onChange={(e) => { setPlaying(false); setT(Number(e.target.value) / 100); }} aria-valuetext={`${Math.round(Math.abs(angle))} grados`} />
            </div>
          )}
          <p className="small muted"><strong>Rango de referencia:</strong> {mv.romText || '—'}</p>
        </div>
        <div className="card stack">
          <h2 style={{ margin: 0 }}>{mv.es} — {joint.es}</h2>
          <Group title="Agonistas (acción principal)" items={roles.agonists} hl={hl} color="var(--accent)" />
          <Group title="Sinergistas (acción secundaria)" items={roles.synergists} hl={hl} color="var(--l-int)" />
          <Group title="Antagonistas (movimiento opuesto)" items={roles.antagonists} hl={hl} color="var(--blue)" />
          {roles.stabilizers.length > 0 && <Group title="Estabilizadores" items={roles.stabilizers} hl={hl} color="var(--green)" />}
        </div>
      </div>
      <Notice>{romNote} El esquema es bidimensional y simplificado; el ángulo mostrado nunca supera los límites articulares definidos para la articulación.</Notice>
    </>
  );
}
