import { useEffect, useMemo, useRef, useState } from 'react';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { PlaybackBar, usePlayback } from '@/components/Playback';
import { LineChart } from '@/components/LineChart';
import { Badge, Button, Callout, Card, KeyValue, ModelTag, RefList, Segmented, Slider, Toggle } from '@/design-system/components';
import { applyGround } from '@/simulation-engine/animation';
import { forwardKinematics, type Pose, type WorldMatrices } from '@/simulation-engine/rig';
import { Vector3 } from 'three';
import { prefersReducedMotion, useSettings } from '@/stores/settingsStore';

/* ───────────────────────── Sala B: ley de Fitts ───────────────────────── */

interface Trial { D: number; W: number; mt: number; hit: boolean }

/**
 * Prueba de alcance con el puntero o el dedo. Mide TUS movimientos reales (tiempo de movimiento)
 * y ajusta una recta TM = a + b·ID por mínimos cuadrados. Es una actividad educativa, no una evaluación clínica.
 */
export function FittsTask() {
  const area = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState<{ x: number; y: number; w: number; d: number } | null>(null);
  const [start, setStart] = useState<{ t: number; x: number; y: number } | null>(null);
  const [trials, setTrials] = useState<Trial[]>([]);
  const WIDTHS = [18, 32, 56];
  const DISTS = [120, 220, 320];

  const next = (from: { x: number; y: number }) => {
    const el = area.current!;
    const r = el.getBoundingClientRect();
    const w = WIDTHS[Math.floor(Math.random() * WIDTHS.length)]!;
    let d = DISTS[Math.floor(Math.random() * DISTS.length)]!;
    d = Math.min(d, Math.max(r.width, r.height) * 0.8);
    for (let k = 0; k < 30; k++) {
      const a = Math.random() * Math.PI * 2;
      const x = from.x + Math.cos(a) * d, y = from.y + Math.sin(a) * d;
      if (x > w && x < r.width - w && y > w && y < r.height - w) { setTarget({ x, y, w, d }); setStart({ t: performance.now(), x: from.x, y: from.y }); return; }
    }
    setTarget({ x: r.width / 2, y: r.height / 2, w, d: Math.hypot(r.width / 2 - from.x, r.height / 2 - from.y) });
    setStart({ t: performance.now(), x: from.x, y: from.y });
  };

  const onDown = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (!target || !start) { next(p); return; }
    const hit = Math.hypot(p.x - target.x, p.y - target.y) <= target.w / 2;
    const mt = performance.now() - start.t;
    setTrials((t) => [...t, { D: target.d, W: target.w, mt, hit }].slice(-60));
    next(p);
  };

  const fit = useMemo(() => {
    const ok = trials.filter((t) => t.hit);
    if (ok.length < 6) return null;
    const pts = ok.map((t) => ({ x: Math.log2((2 * t.D) / t.W), y: t.mt }));
    const n = pts.length, mx = pts.reduce((a, p) => a + p.x, 0) / n, my = pts.reduce((a, p) => a + p.y, 0) / n;
    const sxy = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0), sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
    const b = sxx ? sxy / sxx : 0, a = my - b * mx;
    const ssr = pts.reduce((s, p) => s + (p.y - (a + b * p.x)) ** 2, 0), sst = pts.reduce((s, p) => s + (p.y - my) ** 2, 0);
    return { a, b, r2: sst ? 1 - ssr / sst : 0, pts };
  }, [trials]);

  const errors = trials.filter((t) => !t.hit).length;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div>
        <div ref={area} onPointerDown={onDown} className="relative h-[360px] touch-none select-none overflow-hidden rounded-3xl border border-line bg-surface-2" role="application" aria-label="Área de la prueba de Fitts. Toca el círculo azul lo más rápido y preciso que puedas.">
          {!target && <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-fg-2">Toca en cualquier punto para empezar. Después, toca cada círculo azul lo más rápido y preciso posible.</div>}
          {target && <div className="absolute rounded-full bg-accent shadow-lg" style={{ left: target.x - target.w / 2, top: target.y - target.w / 2, width: target.w, height: target.w }} />}
          {start && <div className="absolute size-2 rounded-full bg-fg-3" style={{ left: start.x - 4, top: start.y - 4 }} />}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <Badge>{trials.length} intentos</Badge><Badge tone={errors ? 'warn' : 'neutral'}>{errors} fallos</Badge>
          <Button size="sm" icon="reset" onClick={() => { setTrials([]); setTarget(null); setStart(null); }}>Reiniciar</Button>
        </div>
      </div>
      <div className="space-y-3">
        <Card>
          <p className="font-semibold">Ley de Fitts</p>
          <p className="mt-1 text-sm text-fg-2">TM = a + b · log₂(2D/W): el tiempo de movimiento crece con el índice de dificultad (distancia D y anchura W del objetivo).</p>
          {fit ? (
            <dl className="mt-2">
              <KeyValue k="Ajuste con tus datos">TM = {fit.a.toFixed(0)} + {fit.b.toFixed(0)} · ID (ms)</KeyValue>
              <KeyValue k="R²">{fit.r2.toFixed(2)}</KeyValue>
            </dl>
          ) : <p className="mt-2 text-sm text-fg-3">Completa al menos 6 aciertos para ajustar la recta.</p>}
        </Card>
        {fit && <LineChart title="Tus tiempos de movimiento frente al índice de dificultad" series={[{ id: 'fit', label: 'Recta ajustada', points: [{ x: Math.min(...fit.pts.map((p) => p.x)), y: fit.a + fit.b * Math.min(...fit.pts.map((p) => p.x)) }, { x: Math.max(...fit.pts.map((p) => p.x)), y: fit.a + fit.b * Math.max(...fit.pts.map((p) => p.x)) }] }]} xLabel="Índice de dificultad" xUnit="bits" yLabel="Tiempo de movimiento" yUnit="ms" height={180} caveat={`${fit.pts.length} aciertos propios. Medición educativa con el dispositivo (latencia de pantalla y entrada incluida); no es una evaluación clínica.`} />}
        <ModelTag kind="medida-usuario" />
        <RefList ids={['schmidt-motor']} />
      </div>
    </div>
  );
}

/* ───────────────────────── Sala C: aterrizaje y simetría ───────────────────────── */

export function LandingLab() {
  const [valgus, setValgus] = useState(false);
  const pb = usePlayback(true);
  const poseFn = useMemo(() => (t: number): Pose => {
    // 0–0,3 fase aérea; 0,3–0,6 aterrizaje y absorción; 0,6–1 vuelta
    const land = t < 0.3 ? 0 : t < 0.6 ? (t - 0.3) / 0.3 : 1 - (t - 0.6) / 0.4;
    const air = t < 0.3 ? Math.sin((t / 0.3) * Math.PI) : 0;
    const k = Math.max(0, land);
    const v = valgus ? k : 0;
    const a: Record<string, number> = {
      'hip_l.flex': 15 + 60 * k, 'hip_r.flex': 15 + 60 * k, 'knee_l.flex': 15 + 75 * k, 'knee_r.flex': 15 + 75 * k, 'ankle_l.df': -20 + 40 * k, 'ankle_r.df': -20 + 40 * k,
      'lumbar.flex': 20 * k, 'shoulder_l.flex': 40 - 30 * k, 'shoulder_r.flex': 40 - 30 * k,
      'hip_l.abd': -12 * v, 'hip_r.abd': -12 * v, 'hip_l.rot': 18 * v, 'hip_r.rot': 18 * v,
    };
    const p = applyGround({ angles: a }, 'both');
    return { ...p, root: [p.root![0], p.root![1] + air * 0.25, p.root![2]] };
  }, [valgus]);
  const [inv, setInv] = useState(150);
  const [uninv, setUninv] = useState(170);
  const lsi = uninv > 0 ? (inv / uninv) * 100 : 0;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="space-y-2">
        <div className="card relative h-[50vh] min-h-[340px] overflow-hidden p-0">
          <BodyViewer label="Aterrizaje de un salto" poseFn={poseFn} durationSec={2.4} playbackRef={pb.ref} onPhase={pb.onPhase} focus={{ target: [0, 0.75, 0], distance: 3.2, view: 'anterior' }} highlight={valgus ? { lca: '#ff4d4f', gluteo_medio: '#ffc24b' } : { lca: '#4cc3ff' }} preset="muscular" interactive={false} />
          <div className="absolute left-3 top-3"><Toggle label="Valgo dinámico (simulación)" checked={valgus} onChange={setValgus} /></div>
          <div className="absolute bottom-3 left-3"><ModelTag kind="simulacion-didactica" /></div>
        </div>
        <PlaybackBar pb={pb} />
      </div>
      <div className="space-y-3">
        <Card>
          <p className="font-semibold">Mecánica del aterrizaje</p>
          <p className="mt-1 text-sm text-fg-2">Un aterrizaje con flexión suficiente de cadera, rodilla y tobillo distribuye la absorción de energía. El patrón de valgo con rotación (activa el interruptor) se asocia en la literatura a mecanismos de lesión del LCA sin contacto; aquí es una simulación educativa, no un análisis de una persona.</p>
        </Card>
        <Card>
          <p className="font-semibold">Índice de simetría entre extremidades (LSI)</p>
          <p className="mt-1 text-xs text-fg-3">LSI = (lado afectado / lado no afectado) × 100. Introduce resultados de una prueba (p. ej., distancia de salto en cm o fuerza).</p>
          <Slider label="Lado afectado" value={inv} min={0} max={300} onChange={setInv} />
          <Slider label="Lado no afectado" value={uninv} min={1} max={300} onChange={setUninv} />
          <p className="tabular text-3xl font-semibold">{lsi.toFixed(1)} %</p>
          <p className="mt-1 text-xs text-fg-3">En la literatura de retorno al deporte se usa con frecuencia un umbral del 90 % (p. ej., Grindem et al., 2016), siempre combinado con otros criterios. Un LSI alto puede ocultar déficits si ambos lados son débiles.</p>
        </Card>
        <Callout tone="info">El retorno al deporte es un continuo con criterios múltiples y decisión compartida (Ardern et al., 2016).</Callout>
        <RefList ids={['ardern-rts', 'grindem-delaware-oslo', 'logerstedt-knee-2017']} />
      </div>
    </div>
  );
}

/* ───────────────────────── Sala D: mecánica respiratoria ───────────────────────── */

export function BreathingLab() {
  const reduced = prefersReducedMotion(useSettings((s) => s.settings));
  const [rate, setRate] = useState(12);
  const [vt, setVt] = useState(500);
  const [mode, setMode] = useState<'reposo' | 'diafragmatica' | 'esfuerzo'>('reposo');
  const [t, setT] = useState(0);
  useEffect(() => {
    if (reduced) return;
    let raf = 0, last = performance.now();
    const loop = (now: number) => { setT((x) => x + (now - last) / 1000); last = now; raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
  const period = 60 / rate;
  // Fracción inspiratoria ≈ 1/3 del ciclo en reposo (relación I:E ≈ 1:2, aproximación didáctica)
  const phase = (t % period) / period;
  const insp = phase < 1 / 3 ? Math.sin((phase * 3 * Math.PI) / 2) : Math.cos(((phase - 1 / 3) * 1.5 * Math.PI) / 2);
  const k = Math.max(0, insp) * Math.min(1, vt / 1500);
  const ribs = mode === 'diafragmatica' ? 0.35 : mode === 'esfuerzo' ? 1.2 : 0.7;
  const dia = mode === 'diafragmatica' ? 1.4 : mode === 'esfuerzo' ? 1.2 : 1;
  const ve = (rate * vt) / 1000;
  const volCurve = useMemo(() => Array.from({ length: 121 }, (_, i) => {
    const tt = (i / 120) * period * 2;
    const ph = (tt % period) / period;
    const v = ph < 1 / 3 ? Math.sin((ph * 3 * Math.PI) / 2) : Math.cos(((ph - 1 / 3) * 1.5 * Math.PI) / 2);
    return { x: tt, y: Math.max(0, v) * vt };
  }), [period, vt]);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Card>
        <svg viewBox="0 0 320 280" className="mx-auto w-full max-w-md" role="img" aria-label="Tórax esquemático: costillas que se elevan y diafragma que desciende durante la inspiración">
          <path d={`M160 30 C ${95 - 14 * k * ribs} 40, ${70 - 18 * k * ribs} 120, ${78 - 12 * k * ribs} ${200 + 4 * k} L ${242 + 12 * k * ribs} ${200 + 4 * k} C ${250 + 18 * k * ribs} 120, ${225 + 14 * k * ribs} 40, 160 30 Z`} fill="var(--pv-accent-soft)" stroke="var(--series-1)" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const y = 60 + i * 20; const lift = k * ribs * (8 - i * 0.5);
            return <g key={i} stroke="var(--color-bone)" strokeWidth="5" fill="none" strokeLinecap="round"><path d={`M160 ${y - 6} Q ${110 - lift * 1.5} ${y - lift} ${88 - lift} ${y + 18 - lift}`} /><path d={`M160 ${y - 6} Q ${210 + lift * 1.5} ${y - lift} ${232 + lift} ${y + 18 - lift}`} /></g>;
          })}
          <line x1="160" y1="40" x2="160" y2="190" stroke="var(--color-bone)" strokeWidth="8" strokeLinecap="round" />
          <path d={`M ${80 - 12 * k * ribs} 205 Q 160 ${150 + 32 * k * dia} ${240 + 12 * k * ribs} 205`} fill="none" stroke="var(--color-muscle)" strokeWidth="7" strokeLinecap="round" />
          <text x="160" y="250" textAnchor="middle" fontSize="13" fill="var(--pv-fg)" fontWeight="600">{insp > 0 && phase < 1 / 3 ? 'Inspiración' : 'Espiración'}</text>
          <text x="160" y="268" textAnchor="middle" fontSize="11" fill="var(--pv-fg-3)">Diafragma (rojo) desciende · costillas se elevan</text>
        </svg>
        <Segmented label="Patrón" value={mode} onChange={setMode} options={[{ id: 'reposo', label: 'Reposo' }, { id: 'diafragmatica', label: 'Diafragmática' }, { id: 'esfuerzo', label: 'Esfuerzo' }]} />
        <div className="mt-2"><ModelTag kind="simulacion-didactica" /></div>
      </Card>
      <div className="space-y-3">
        <Card>
          <Slider label="Frecuencia respiratoria" value={rate} min={6} max={40} unit=" resp/min" onChange={setRate} />
          <Slider label="Volumen corriente" value={vt} min={200} max={2500} step={50} unit=" mL" onChange={setVt} />
          <p className="mt-2 text-sm">Ventilación minuto (V̇E = VT × FR): <b className="tabular text-lg">{ve.toFixed(1)} L/min</b></p>
          <p className="mt-1 text-xs text-fg-3">Cálculo exacto para los valores elegidos. La ventilación alveolar sería menor al restar el espacio muerto. Los valores son hipotéticos y elegidos por el usuario.</p>
        </Card>
        <LineChart title="Volumen pulmonar por encima del final de la espiración (forma didáctica)" series={[{ id: 'v', label: 'Volumen', points: volCurve }]} xLabel="Tiempo" xUnit="s" yLabel="Volumen" yUnit="mL" height={170} cursorX={t % (period * 2)} caveat="Forma de onda didáctica con relación inspiración:espiración ≈ 1:2; no es una medición espirométrica." />
        <Card>
          <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">
            <li>El diafragma (C3–C5) es el principal músculo inspiratorio: al contraerse desciende y aumenta el diámetro vertical del tórax.</li>
            <li>Costillas superiores: movimiento en "asa de bomba" (aumenta el diámetro anteroposterior). Inferiores: "asa de cubo" (diámetro transversal).</li>
            <li>En reposo la espiración es mayormente pasiva; en esfuerzo participan los abdominales.</li>
          </ul>
          <div className="mt-3"><RefList ids={['west-respiratory', 'spruit-pr-2013']} /></div>
        </Card>
      </div>
    </div>
  );
}

/* ───────────────────────── Sala E: integración sensorial y equilibrio ───────────────────────── */

const CONDITIONS = [
  { id: 'firme-ao', label: 'Superficie firme · ojos abiertos', amp: 1, info: 'Visión, sistema vestibular y somatosensorial disponibles.' },
  { id: 'firme-oc', label: 'Superficie firme · ojos cerrados', amp: 1.6, info: 'Sin visión: mayor dependencia somatosensorial y vestibular.' },
  { id: 'espuma-ao', label: 'Espuma · ojos abiertos', amp: 2.1, info: 'Información somatosensorial alterada.' },
  { id: 'espuma-oc', label: 'Espuma · ojos cerrados', amp: 3.2, info: 'Depende sobre todo del sistema vestibular.' },
] as const;

export function SensoryBalance() {
  const [c, setC] = useState<(typeof CONDITIONS)[number]['id']>('firme-ao');
  const cond = CONDITIONS.find((x) => x.id === c)!;
  const trace = useMemo(() => {
    let x = 0, y = 0, vx = 0, vy = 0;
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
    return Array.from({ length: 600 }, () => { vx = vx * 0.92 + rnd() * 0.5 * cond.amp - x * 0.02; vy = vy * 0.92 + rnd() * 0.8 * cond.amp - y * 0.02; x += vx; y += vy; return [x, y] as const; });
  }, [cond]);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <svg viewBox="-60 -60 120 120" className="mx-auto w-full max-w-sm" role="img" aria-label={`Trayectoria ilustrativa del centro de presiones: ${cond.label}`}>
          <rect x="-38" y="-55" width="30" height="110" rx="14" fill="var(--pv-surface-2)" stroke="var(--pv-line-strong)" />
          <rect x="8" y="-55" width="30" height="110" rx="14" fill="var(--pv-surface-2)" stroke="var(--pv-line-strong)" />
          <polyline points={trace.map(([x, y]) => `${x * 0.9},${y * 0.9}`).join(' ')} fill="none" stroke="var(--series-1)" strokeWidth="0.8" />
          <text x="0" y="58" textAnchor="middle" fontSize="5" fill="var(--pv-fg-3)">Vista superior: pies y oscilación del centro de presiones</text>
        </svg>
        <ModelTag kind="simulacion-didactica" />
        <p className="mt-2 text-xs text-fg-3">Trazado generado por un paseo aleatorio amortiguado cuya amplitud aumenta de forma ilustrativa al reducir la información sensorial. No reproduce datos de posturografía ni valores normativos.</p>
      </Card>
      <div className="space-y-3">
        <Card>
          <p className="font-semibold">Integración sensorial del control postural</p>
          <div className="mt-2 grid gap-1.5">{CONDITIONS.map((x) => <button key={x.id} onClick={() => setC(x.id)} className={`rounded-xl border px-3 py-2 text-left text-sm ${x.id === c ? 'border-accent bg-accent-soft' : 'border-line'}`}>{x.label}</button>)}</div>
          <p className="mt-2 text-sm text-fg-2">{cond.info}</p>
        </Card>
        <Callout tone="info">El cerebro integra información visual, vestibular y somatosensorial; cuando una se reduce, aumenta el peso de las demás. Esta idea fundamenta las progresiones de dificultad sensorial en rehabilitación vestibular.</Callout>
        <RefList ids={['hall-vestibular-2022', 'sherrington-falls-2019']} />
      </div>
    </div>
  );
}

/* ───────────────────────── Sala F: mano 3D ───────────────────────── */

const GRIPS: Record<string, { label: string; a: Record<string, number> }> = {
  abierta: { label: 'Mano abierta', a: {} },
  puno: { label: 'Puño', a: { 'digit2_l.flex': 90, 'digit3_l.flex': 90, 'digit4_l.flex': 90, 'digit5_l.flex': 90, 'digit1_l.flex': 60, 'digit1_l.opp': 30 } },
  cilindrica: { label: 'Prensión cilíndrica', a: { 'digit2_l.flex': 55, 'digit3_l.flex': 58, 'digit4_l.flex': 60, 'digit5_l.flex': 62, 'digit1_l.flex': 35, 'digit1_l.opp': 45 } },
  pinza: { label: 'Pinza fina (pulpejo-pulpejo)', a: { 'digit2_l.flex': 45, 'digit1_l.opp': 55, 'digit1_l.flex': 40, 'digit3_l.flex': 20, 'digit4_l.flex': 25, 'digit5_l.flex': 30 } },
  lateral: { label: 'Pinza lateral (llave)', a: { 'digit2_l.flex': 70, 'digit3_l.flex': 85, 'digit4_l.flex': 88, 'digit5_l.flex': 90, 'digit1_l.flex': 20, 'digit1_l.opp': 10 } },
  gancho: { label: 'Gancho', a: { 'digit2_l.flex': 65, 'digit3_l.flex': 65, 'digit4_l.flex': 65, 'digit5_l.flex': 65 } },
};

const HAND_BASE = { 'shoulder_l.flex': 85, 'shoulder_l.abd': 10, 'elbow_l.flex': 10, 'forearm_l.pron': 80 };

export function HandLab() {
  const [a, setA] = useState<Record<string, number>>({});
  const [preset, setPreset] = useState<'muscular' | 'profundo'>('profundo');
  const [wrist, setWrist] = useState(0);
  const pose: Pose = useMemo(() => ({ angles: { ...HAND_BASE, 'shoulder_r.abd': 6, 'wrist_l.flex': wrist, ...a } }), [a, wrist]);
  const handTarget = useMemo(() => {
    const w: WorldMatrices = {};
    forwardKinematics({ angles: HAND_BASE }, w);
    const v = new Vector3().setFromMatrixPosition(w.digit3_0_l!);
    return [v.x, v.y, v.z] as [number, number, number];
  }, []);
  const fingers = [{ d: 1, n: 'Pulgar' }, { d: 2, n: 'Índice' }, { d: 3, n: 'Medio' }, { d: 4, n: 'Anular' }, { d: 5, n: 'Meñique' }];
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="card relative h-[56vh] min-h-[380px] overflow-hidden p-0">
        <BodyViewer label="Mano 3D articulada: falanges, metacarpianos, carpo y tendones" pose={pose} focus={{ target: handTarget, distance: 0.45, view: 'lateral-der' }} preset={preset} highlight={{ flexor_profundo_dedos: '#4cc3ff', flexor_superficial_dedos: '#3ddc97', extensor_dedos: '#ffc24b' }} />
        <div className="absolute left-3 top-3"><Segmented label="Capa" value={preset} onChange={setPreset} options={[{ id: 'profundo', label: 'Huesos y tendones' }, { id: 'muscular', label: 'Músculos' }]} /></div>
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5"><Badge tone="info">FDP (azul)</Badge><Badge tone="ok">FDS (verde)</Badge><Badge tone="warn">Extensor (ámbar)</Badge></div>
      </div>
      <div className="space-y-3">
        <Card>
          <p className="eyebrow mb-2">Tipos de agarre</p>
          <div className="flex flex-wrap gap-1.5">{Object.entries(GRIPS).map(([k, g]) => <button key={k} className="chip hover:text-fg" onClick={() => setA(g.a)}>{g.label}</button>)}</div>
        </Card>
        <Card>
          {fingers.map((f) => <Slider key={f.d} label={`${f.n}: flexión`} value={a[`digit${f.d}_l.flex`] ?? 0} min={f.d === 1 ? 0 : -20} max={f.d === 1 ? 80 : 90} unit="°" onChange={(v) => setA((x) => ({ ...x, [`digit${f.d}_l.flex`]: v }))} />)}
          <Slider label="Pulgar: oposición" value={a['digit1_l.opp'] ?? 0} min={0} max={60} unit="°" onChange={(v) => setA((x) => ({ ...x, 'digit1_l.opp': v }))} />
          <Slider label="Muñeca: flexión (+) / extensión (−)" value={wrist} min={-70} max={80} unit="°" onChange={setWrist} hint="Observa el efecto tenodesis: con la muñeca extendida los dedos tienden a flexionarse pasivamente en la mano real (el modelo no lo simula automáticamente)." />
        </Card>
        <Callout tone="info">El flexor profundo (azul) es el único que flexiona la articulación interfalángica distal; el superficial (verde) llega a la falange media. El modelo reparte la flexión entre las articulaciones de forma simplificada.</Callout>
        <RefList ids={['moore-anatomy']} />
      </div>
    </div>
  );
}

/* ───────────────────────── Sala G: física del agua ───────────────────────── */

export function AquaticLab() {
  const [mass, setMass] = useState(70);
  const [density, setDensity] = useState(1010);
  const [frac, setFrac] = useState(60);
  const [depth, setDepth] = useState(1.2);
  const [v, setV] = useState(0.5);
  const [area, setArea] = useState(0.05);
  const [cd, setCd] = useState(1.0);
  const rho = 1000, g = 9.81;
  const vol = mass / density;
  const fb = rho * g * vol * (frac / 100);
  const w = mass * g;
  const apparent = w - fb;
  const p = rho * g * depth;
  const drag = 0.5 * rho * v * v * cd * area;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <p className="font-semibold">Flotación (principio de Arquímedes)</p>
        <Slider label="Masa corporal hipotética" value={mass} min={30} max={130} unit=" kg" onChange={setMass} />
        <Slider label="Densidad corporal media (parámetro hipotético)" value={density} min={900} max={1100} unit=" kg/m³" onChange={setDensity} hint="Depende de la composición corporal y del aire pulmonar; elige un valor para explorar." />
        <Slider label="Fracción del volumen corporal sumergida" value={frac} min={0} max={100} unit=" %" onChange={setFrac} />
        <svg viewBox="0 0 200 120" className="my-2 w-full" aria-hidden="true">
          <rect x="0" y={110 - frac} width="200" height={frac + 10} fill="#38bdf833" />
          <rect x="85" y="10" width="30" height="100" rx="14" fill="var(--color-skin, #d8a588)" opacity="0.8" />
          <line x1="0" x2="200" y1={110 - frac} y2={110 - frac} stroke="#38bdf8" strokeWidth="2" />
        </svg>
        <dl>
          <KeyValue k="Peso">{w.toFixed(0)} N</KeyValue>
          <KeyValue k="Empuje (ρ·g·V_sumergido)">{fb.toFixed(0)} N</KeyValue>
          <KeyValue k="Peso aparente">{apparent.toFixed(0)} N <span className="text-fg-3">({((apparent / w) * 100).toFixed(0)} % del peso)</span></KeyValue>
        </dl>
        <p className="mt-2 text-xs text-fg-3">Supuestos: agua dulce (ρ = 1000 kg/m³), cuerpo de densidad uniforme, situación estática. En una persona real la carga articular depende también de la distribución del volumen y de la actividad muscular.</p>
      </Card>
      <div className="space-y-3">
        <Card>
          <p className="font-semibold">Presión hidrostática</p>
          <Slider label="Profundidad" value={depth} min={0} max={2} step={0.05} unit=" m" onChange={setDepth} />
          <p className="text-sm">P = ρ·g·h = <b className="tabular">{(p / 1000).toFixed(1)} kPa</b> <span className="text-fg-3">(≈ {(p / 133.322).toFixed(0)} mmHg) por encima de la presión atmosférica</span></p>
        </Card>
        <Card>
          <p className="font-semibold">Resistencia al avance</p>
          <Slider label="Velocidad del segmento" value={v} min={0} max={2} step={0.05} unit=" m/s" onChange={setV} />
          <Slider label="Área frontal" value={area} min={0.01} max={0.3} step={0.005} unit=" m²" onChange={setArea} />
          <Slider label="Coeficiente de arrastre (supuesto)" value={cd} min={0.5} max={1.5} step={0.05} onChange={setCd} />
          <p className="text-sm">F = ½·ρ·v²·Cd·A = <b className="tabular">{drag.toFixed(1)} N</b></p>
          <p className="mt-1 text-xs text-fg-3">La resistencia crece con el cuadrado de la velocidad: duplicar la velocidad cuadruplica la fuerza. Por eso, en el agua, la intensidad se gradúa con la velocidad y la superficie del segmento.</p>
        </Card>
        <Callout tone="warn">Precauciones de la terapia acuática: heridas abiertas, infecciones, incontinencia no controlada, insuficiencia cardiaca descompensada y miedo al agua requieren valoración.</Callout>
        <RefList ids={['becker-aquatic-2009']} />
      </div>
    </div>
  );
}
