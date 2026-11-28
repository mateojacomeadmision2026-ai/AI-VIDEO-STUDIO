import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SarcomereSVG } from '../components/SarcomereSVG';
import { FROG, lengthTension, ltBreakpoints, sarcomereGeometry, type SarcomereParams } from '../lib/physio';
import { Notice, PageTitle, Segmented } from '../components/ui';
import { useUser } from '../lib/store';
import { Icon } from '../components/Icon';

const Sarcomere3D = lazy(() => import('../three/Sarcomere3D'));

export const CYCLE = [
  { id: 'cebado', es: 'Miosina cebada (ADP + Pi)', d: 'La cabeza ya hidrolizó ATP y está en posición de alta energía.' },
  { id: 'union', es: 'Unión a la actina', d: 'Requiere sitios expuestos: Ca²⁺ unido a TnC desplaza la tropomiosina.' },
  { id: 'golpe', es: 'Golpe de fuerza', d: 'Liberación de Pi y luego ADP; la cabeza pivota y desliza el filamento fino hacia la línea M.' },
  { id: 'rigor', es: 'Estado de rigor', d: 'Cabeza unida sin nucleótido. Permanece así si no hay ATP.' },
  { id: 'desprendimiento', es: 'Desprendimiento', d: 'Un nuevo ATP se une a la miosina y reduce su afinidad por la actina.' },
  { id: 'recebado', es: 'Re-cebado (hidrólisis)', d: 'ATP → ADP + Pi reorienta la cabeza; vuelve al inicio.' },
] as const;

export function cycleNext(state: number, ca: boolean, atp: boolean): { next: number; blocked?: string } {
  if (state === 0 && !ca) return { next: 0, blocked: 'Sin Ca²⁺: la tropomiosina cubre los sitios de unión (relajación).' };
  if (state === 3 && !atp) return { next: 3, blocked: 'Sin ATP: la miosina queda unida a la actina (rigor).' };
  return { next: (state + 1) % CYCLE.length };
}

function LTChart({ L, p }: { L: number; p: SarcomereParams }) {
  const W = 360, H = 180, x0 = 36, y0 = 150, xs = (W - 50) / 3, ys = 120;
  const X = (l: number) => x0 + (l - 1.0) * xs; const Y = (f: number) => y0 - f * ys;
  const pts = useMemo(() => Array.from({ length: 121 }, (_, i) => 1 + i * 0.025).map((l) => `${X(l)},${Y(lengthTension(l, p))}`).join(' '), [p]);
  const f = lengthTension(L, p);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Curva longitud–tensión. Fuerza relativa ${Math.round(f * 100)} %`}>
      <title>Relación longitud–tensión activa (modelo lineal por tramos)</title>
      <line x1={x0} y1={y0} x2={W - 10} y2={y0} stroke="var(--fg-3)" /><line x1={x0} y1={y0} x2={x0} y2={20} stroke="var(--fg-3)" />
      {[1, 1.5, 2, 2.5, 3, 3.5, 4].map((l) => <g key={l}><line x1={X(l)} y1={y0} x2={X(l)} y2={y0 + 4} stroke="var(--fg-3)" /><text x={X(l)} y={y0 + 16} fontSize="10" textAnchor="middle" fill="var(--fg-3)">{l}</text></g>)}
      <text x={W / 2} y={H - 2} fontSize="10" textAnchor="middle" fill="var(--fg-3)">Longitud de sarcómero (µm)</text>
      <text x={10} y={24} fontSize="10" fill="var(--fg-3)">F/F₀</text>
      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
      <circle cx={X(L)} cy={Y(f)} r={6} fill="var(--accent)" stroke="var(--bg-elev)" strokeWidth={2} />
    </svg>
  );
}

export function SarcomereLab() {
  const { settings } = useUser();
  const [L, setL] = useState(2.2);
  const [thin, setThin] = useState(FROG.thin);
  const [ca, setCa] = useState(true);
  const [atp, setAtp] = useState(true);
  const [iso, setIso] = useState(false);
  const [state, setState] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [auto, setAuto] = useState(false);
  const [view, setView] = useState<'2d' | '3d'>('2d');
  const p = { ...FROG, thin };
  const b = ltBreakpoints(p);
  const g = sarcomereGeometry(L, p);
  const f = lengthTension(L, p);

  const step = () => {
    const r = cycleNext(state, ca, atp);
    setMsg(r.blocked ?? null);
    if (r.blocked) { setAuto(false); return; }
    if (r.next === 3 && !iso) setL((x) => Math.max(b.floor + 0.05, +(x - 0.03).toFixed(3)));
    setState(r.next);
  };
  useEffect(() => { if (!auto) return; const id = setInterval(step, 900); return () => clearInterval(id); });

  const attached = state >= 1 && state <= 3 ? 0.6 : 0;
  return (
    <>
      <PageTitle title="Simulador de sarcómero" lead="Explora cómo el solapamiento de actina y miosina determina la fuerza, y qué papel tienen el Ca²⁺ y el ATP." />
      {!settings.lite2D && <div className="toolbar"><Segmented label="Vista" value={view} onChange={setView} options={[{ value: '2d', label: 'Esquema 2D' }, { value: '3d', label: 'Esquema 3D' }]} /></div>}
      <div className="svgbox" data-testid="sarcomere">
        {view === '3d' && !settings.lite2D
          ? <Suspense fallback={<p role="status" className="muted">Cargando vista 3D…</p>}><Sarcomere3D L={L} params={p} attached={attached} blocked={!ca} /></Suspense>
          : <SarcomereSVG L={L} params={p} attached={attached} blocked={!ca} />}
      </div>
      <div className="split" style={{ marginTop: 12 }}>
        <div className="card stack">
          <div>
            <label className="lbl" htmlFor="slen">Longitud de sarcómero: <strong>{L.toFixed(2)} µm</strong></label>
            <input id="slen" type="range" min={1.2} max={4.0} step={0.01} value={L} onChange={(e) => setL(Number(e.target.value))} aria-valuetext={`${L.toFixed(2)} micrómetros`} />
          </div>
          <dl className="kv small">
            <dt>Fuerza activa relativa</dt><dd data-testid="force"><strong>{Math.round(f * 100)} %</strong> de la máxima isométrica</dd>
            <dt>Banda A</dt><dd>{g.aBand.toFixed(2)} µm (constante)</dd>
            <dt>Banda I</dt><dd>{g.iBand.toFixed(2)} µm</dd>
            <dt>Zona H</dt><dd>{g.hZone.toFixed(2)} µm</dd>
            <dt>Zona</dt><dd>{L >= b.zero ? 'Sin solapamiento: no hay puentes cruzados posibles' : L > b.plateauEnd ? 'Rama descendente: menos solapamiento' : L >= b.plateauStart ? 'Meseta: solapamiento óptimo' : L > b.steep ? 'Rama ascendente: los filamentos finos se superponen' : 'Rama ascendente pronunciada: el filamento grueso choca con los discos Z'}</dd>
          </dl>
          <LTChart L={L} p={p} />
          <details>
            <summary className="small">Supuestos del modelo</summary>
            <p className="small">Parámetros por defecto: filamento grueso {FROG.thick} µm, fino {FROG.thin} µm por lado, zona desnuda {FROG.bareZone} µm, disco Z {FROG.zDisc} µm — valores clásicos aproximados de fibra de rana (Gordon, Huxley y Julian, 1966). Puntos de quiebre: {b.floor.toFixed(2)}, {b.steep.toFixed(2)}, {b.plateauStart.toFixed(2)}, {b.plateauEnd.toFixed(2)} y {b.zero.toFixed(2)} µm. Los valores de 0,85 en la rama ascendente son aproximaciones. En músculo humano los filamentos finos son más largos y la meseta se desplaza a longitudes mayores; ajusta el parámetro para explorarlo. Solo fuerza activa (se ignora la tensión pasiva de la titina).</p>
            <label className="lbl" htmlFor="thin">Longitud del filamento fino (por lado): {thin.toFixed(3)} µm</label>
            <input id="thin" type="range" min={0.9} max={1.35} step={0.005} value={thin} onChange={(e) => setThin(Number(e.target.value))} />
          </details>
        </div>
        <div className="card stack">
          <h2 style={{ margin: 0 }}>Ciclo de puentes cruzados</h2>
          <div className="hstack">
            <label className="hstack"><input type="checkbox" checked={ca} onChange={(e) => setCa(e.target.checked)} /> Ca²⁺ disponible</label>
            <label className="hstack"><input type="checkbox" checked={atp} onChange={(e) => setAtp(e.target.checked)} /> ATP disponible</label>
            <label className="hstack"><input type="checkbox" checked={iso} onChange={(e) => setIso(e.target.checked)} /> Isométrica (longitud fija)</label>
          </div>
          <ol style={{ paddingLeft: 20, margin: 0 }} aria-label="Etapas del ciclo">
            {CYCLE.map((c, i) => <li key={c.id} aria-current={i === state ? 'step' : undefined} style={{ padding: '6px 8px', borderRadius: 8, background: i === state ? 'var(--accent-soft)' : undefined, fontWeight: i === state ? 650 : 400 }}>{c.es}<div className="small muted">{c.d}</div></li>)}
          </ol>
          <div className="hstack">
            <button className="btn primary small" onClick={step}>Siguiente etapa</button>
            <button className="btn small" onClick={() => setAuto((a) => !a)} aria-pressed={auto}><Icon name={auto ? 'pause' : 'play'} size={16} />{auto ? 'Detener' : 'Automático'}</button>
            <button className="btn ghost small" onClick={() => { setState(0); setMsg(null); setL(2.2); }}>Reiniciar</button>
          </div>
          {msg && <div role="alert" className="notice" data-testid="cycle-msg">{msg}</div>}
        </div>
      </div>
      <Notice>Esquema didáctico: el número de filamentos, cabezas y su disposición no representan la estructura molecular real (red hexagonal, 6 filamentos finos por grueso, etc.).</Notice>
    </>
  );
}
