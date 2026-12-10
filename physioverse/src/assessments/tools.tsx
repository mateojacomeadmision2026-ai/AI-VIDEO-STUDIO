import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Callout, Card, KeyValue, ModelTag, RefList, Segmented, Slider } from '@/design-system/components';

/* ───────────────────────── Cronómetro reutilizable ───────────────────────── */

function useStopwatch() {
  const [running, setRunning] = useState(false);
  const [ms, setMs] = useState(0);
  const start = useRef(0);
  useEffect(() => {
    if (!running) return;
    start.current = performance.now() - ms;
    let raf = 0;
    const tick = () => { setMs(performance.now() - start.current); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ms, running, toggle: () => setRunning((r) => !r), reset: () => { setRunning(false); setMs(0); } };
}

const fmt = (ms: number) => `${(ms / 1000).toFixed(2)} s`;

/* ───────────────────────── Dolor (escala numérica) ───────────────────────── */

export function PainScale() {
  const [v, setV] = useState<number | null>(null);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <p className="font-semibold">Escala numérica del dolor (0–10)</p>
        <p className="mt-1 text-sm text-fg-2">Consigna habitual: "En una escala de 0 a 10, donde 0 es ningún dolor y 10 el peor dolor imaginable, ¿cuánto dolor tienes ahora?".</p>
        <div className="mt-4 grid grid-cols-11 gap-1" role="radiogroup" aria-label="Intensidad del dolor de 0 a 10">
          {Array.from({ length: 11 }, (_, i) => (
            <button key={i} role="radio" aria-checked={v === i} onClick={() => setV(i)} className={`aspect-square rounded-xl text-sm font-semibold ${v === i ? 'bg-accent text-accent-fg' : 'bg-surface-2'}`}>{i}</button>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-fg-3"><span>Ningún dolor</span><span>Peor dolor imaginable</span></div>
        {v != null && <p className="mt-3 text-sm">Valor registrado: <b>{v}/10</b>. No se guarda: el registro de síntomas de personas reales queda fuera del alcance de esta app.</p>}
      </Card>
      <div className="space-y-3">
        <Callout tone="info">Es una medida de intensidad autoinformada; no describe la causa ni la gravedad del daño. Se interpreta junto con la función y el contexto. Los cambios clínicamente importantes y las categorías de intensidad varían entre estudios y poblaciones.</Callout>
        <RefList ids={['hawker-pain', 'raja-iasp-2020']} />
      </div>
    </div>
  );
}

/* ───────────────────────── Borg ───────────────────────── */

export function BorgInfo() {
  const [scale, setScale] = useState<'rpe' | 'cr10'>('rpe');
  const [v, setV] = useState(13);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <Segmented label="Escala" value={scale} onChange={(s) => { setScale(s); setV(s === 'rpe' ? 13 : 5); }} options={[{ id: 'rpe', label: 'RPE 6–20' }, { id: 'cr10', label: 'CR10 (0–10)' }]} />
        <Slider label="Valor seleccionado" value={v} min={scale === 'rpe' ? 6 : 0} max={scale === 'rpe' ? 20 : 10} onChange={setV} />
        <p className="text-sm text-fg-2">{scale === 'rpe' ? 'La escala RPE va de 6 a 20; Borg la diseñó para que, en adultos jóvenes sanos, el valor multiplicado por 10 se aproximara a la frecuencia cardiaca durante el esfuerzo. Esa correspondencia es aproximada y no se cumple en muchas personas (edad, fármacos como betabloqueantes).' : 'La escala CR10 (de proporción con categorías) va de 0 a 10 y también se usa para la disnea.'}</p>
      </Card>
      <div className="space-y-3">
        <Callout tone="warn" title="Derechos de autor">Las escalas de Borg tienen derechos de autor. Esta app describe su uso y su rango numérico, pero no reproduce los descriptores verbales oficiales; para su uso clínico o de investigación debe obtenerse la escala original y su licencia.</Callout>
        <RefList ids={['borg-1982', 'acsm-guidelines']} />
      </div>
    </div>
  );
}

/* ───────────────────────── TUG ───────────────────────── */

export function TugTool() {
  const sw = useStopwatch();
  const [trials, setTrials] = useState<number[]>([]);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="text-center">
        <p className="font-semibold">Timed Up and Go</p>
        <p className="tabular my-4 text-6xl font-semibold" aria-live="off">{fmt(sw.ms)}</p>
        <div className="flex justify-center gap-2">
          <Button variant="primary" icon={sw.running ? 'pause' : 'play'} onClick={() => { if (sw.running) setTrials((t) => [...t, sw.ms]); sw.toggle(); }}>{sw.running ? 'Detener' : 'Iniciar'}</Button>
          <Button icon="reset" onClick={sw.reset}>Reiniciar</Button>
        </div>
        {trials.length > 0 && <div className="mt-4 flex flex-wrap justify-center gap-1.5">{trials.map((t, i) => <Badge key={i}>Intento {i + 1}: {fmt(t)}</Badge>)}<Button size="sm" onClick={() => setTrials([])}>Borrar</Button></div>}
      </Card>
      <div className="space-y-3">
        <Card>
          <p className="eyebrow mb-2">Procedimiento (Podsiadlo y Richardson, 1991)</p>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-fg-2">
            <li>La persona se sienta en una silla con reposabrazos, con la espalda apoyada.</li>
            <li>A la señal, se levanta, camina 3 metros a paso cómodo y seguro, gira, vuelve y se sienta.</li>
            <li>Se cronometra desde la señal hasta que vuelve a apoyar la espalda. Puede usar su ayuda técnica habitual.</li>
          </ol>
        </Card>
        <Callout tone="info">Los puntos de corte publicados (por ejemplo, para riesgo de caídas) difieren según la población y el estudio; esta app no los aplica. Interpreta el resultado con la literatura pertinente y el contexto clínico.</Callout>
        <ModelTag kind="medida-usuario" />
        <RefList ids={['podsiadlo-tug', 'montero-falls-2022']} />
      </div>
    </div>
  );
}

/* ───────────────────────── 6MWT ───────────────────────── */

export function SixMinuteWalk() {
  const [lap, setLap] = useState(30);
  const [laps, setLaps] = useState(0);
  const [extra, setExtra] = useState(0);
  const [left, setLeft] = useState(360);
  const [running, setRunning] = useState(false);
  const [sex, setSex] = useState<'m' | 'f'>('f');
  const [age, setAge] = useState(60);
  const [h, setH] = useState(165);
  const [w, setW] = useState(70);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((l) => { if (l <= 1) { setRunning(false); return 0; } return l - 1; }), 1000);
    return () => clearInterval(id);
  }, [running]);
  const dist = laps * lap + extra;
  const pred = sex === 'm' ? 7.57 * h - 5.02 * age - 1.76 * w - 309 : 2.11 * h - 2.29 * w - 5.78 * age + 667;
  const lln = pred - (sex === 'm' ? 153 : 139);
  const inRange = age >= 40 && age <= 80;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="text-center">
        <p className="font-semibold">Prueba de caminata de 6 minutos</p>
        <p className="tabular my-3 text-6xl font-semibold">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="primary" icon={running ? 'pause' : 'play'} onClick={() => setRunning(!running)} disabled={left === 0}>{running ? 'Pausar' : 'Iniciar'}</Button>
          <Button icon="plus" onClick={() => setLaps((l) => l + 1)}>Vuelta</Button>
          <Button icon="reset" onClick={() => { setRunning(false); setLeft(360); setLaps(0); setExtra(0); }}>Reiniciar</Button>
        </div>
        <div className="mt-3 text-left">
          <Slider label="Longitud del recorrido (ida)" value={lap} min={10} max={50} unit=" m" onChange={setLap} hint="La ATS (2002) recomienda un pasillo de 30 m; una vuelta completa ida y vuelta = 2 × longitud si se cuenta por tramos." />
          <Slider label="Metros adicionales en el último tramo" value={extra} min={0} max={lap} onChange={setExtra} unit=" m" />
          <p className="text-sm">Tramos: <b>{laps}</b> · Distancia: <b className="tabular text-lg">{dist} m</b></p>
        </div>
      </Card>
      <div className="space-y-3">
        <Card>
          <p className="font-semibold">Ecuación de referencia (Enright y Sherrill, 1998)</p>
          <Segmented label="Sexo" value={sex} onChange={setSex} options={[{ id: 'f', label: 'Mujer' }, { id: 'm', label: 'Hombre' }]} />
          <Slider label="Edad" value={age} min={18} max={95} unit=" años" onChange={setAge} />
          <Slider label="Estatura" value={h} min={130} max={210} unit=" cm" onChange={setH} />
          <Slider label="Peso" value={w} min={35} max={160} unit=" kg" onChange={setW} />
          <dl>
            <KeyValue k="Distancia predicha">{pred.toFixed(0)} m</KeyValue>
            <KeyValue k="Límite inferior de la normalidad">{lln.toFixed(0)} m</KeyValue>
            <KeyValue k="Distancia registrada">{dist} m ({pred > 0 ? ((dist / pred) * 100).toFixed(0) : '—'} % del predicho)</KeyValue>
          </dl>
          <p className="mt-2 font-mono text-[11.5px] text-fg-3">{sex === 'm' ? 'Hombres: 7,57·talla(cm) − 5,02·edad − 1,76·peso(kg) − 309 m' : 'Mujeres: 2,11·talla(cm) − 2,29·peso(kg) − 5,78·edad + 667 m'}</p>
          {!inRange && <Callout tone="warn">La ecuación se derivó en adultos sanos de 40 a 80 años de EE. UU.; fuera de ese rango no es aplicable.</Callout>}
        </Card>
        <Callout tone="info">Educativo: la prueba real requiere seguir el protocolo estandarizado (instrucciones, frases de estímulo, criterios de detención y monitorización). Las ecuaciones de referencia tienen validez limitada en otras poblaciones.</Callout>
        <RefList ids={['ats-6mwt', 'holland-field-tests', 'enright-6mwt']} />
      </div>
    </div>
  );
}

/* ───────────────────────── Valoración muscular manual ───────────────────────── */

const GRADES = [
  { g: '0', d: 'Sin contracción palpable ni visible.' },
  { g: '1', d: 'Contracción palpable o visible sin movimiento articular.' },
  { g: '2', d: 'Movimiento en todo el rango con la gravedad eliminada.' },
  { g: '3', d: 'Movimiento en todo el rango contra la gravedad, sin resistencia añadida.' },
  { g: '4', d: 'Rango completo contra la gravedad y resistencia moderada.' },
  { g: '5', d: 'Rango completo contra la gravedad y resistencia máxima.' },
];
const SCENARIOS = [
  { text: 'Extiende la rodilla por completo en sedestación, pero cede ante una resistencia mínima.', g: '3' },
  { text: 'Se palpa contracción del cuádriceps, pero la rodilla no se mueve.', g: '1' },
  { text: 'En decúbito lateral (sin gravedad) flexiona el codo en todo el rango; contra la gravedad no lo consigue.', g: '2' },
  { text: 'Completa el rango contra la gravedad y mantiene la posición frente a una resistencia máxima.', g: '5' },
  { text: 'Completa el rango contra la gravedad y tolera una resistencia moderada, pero cede ante la máxima.', g: '4' },
];

export function MmtTool() {
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<string | null>(null);
  const s = SCENARIOS[i]!;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <p className="font-semibold">Escala de valoración muscular manual (0–5)</p>
        <ul className="mt-2 space-y-1.5">{GRADES.map((g) => <li key={g.g} className="flex gap-3 text-sm"><span className="tabular grid size-7 shrink-0 place-items-center rounded-lg bg-accent-soft font-bold text-accent">{g.g}</span><span className="text-fg-2">{g.d}</span></li>)}</ul>
        <p className="mt-2 text-xs text-fg-3">Criterios generales; los textos de referencia añaden matices (grados intermedios, posiciones específicas por músculo).</p>
      </Card>
      <Card>
        <p className="eyebrow mb-2">Práctica · escenario {i + 1} de {SCENARIOS.length}</p>
        <p className="text-sm">{s.text}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">{GRADES.map((g) => <button key={g.g} onClick={() => setAns(g.g)} className={`size-11 rounded-xl text-sm font-bold ${ans === g.g ? (g.g === s.g ? 'bg-ok text-white' : 'bg-danger text-white') : 'bg-surface-2'}`}>{g.g}</button>)}</div>
        {ans && <p className={`mt-2 text-sm ${ans === s.g ? 'text-ok' : 'text-danger'}`}>{ans === s.g ? 'Correcto.' : `No: corresponde al grado ${s.g}.`} {GRADES.find((g) => g.g === s.g)!.d}</p>}
        <Button className="mt-3" size="sm" onClick={() => { setI((i + 1) % SCENARIOS.length); setAns(null); }}>Siguiente escenario</Button>
        <div className="mt-3"><RefList ids={['hislop-mmt']} /></div>
      </Card>
    </div>
  );
}

/* ───────────────────────── Equilibrio ───────────────────────── */

export function BalanceTool() {
  const l = useStopwatch();
  const r = useStopwatch();
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <p className="font-semibold">Cronómetro de apoyo monopodal</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {[{ n: 'Pierna izquierda', s: l }, { n: 'Pierna derecha', s: r }].map(({ n, s }) => (
            <div key={n} className="rounded-2xl border border-line p-3 text-center">
              <p className="text-sm text-fg-2">{n}</p>
              <p className="tabular my-2 text-3xl font-semibold">{fmt(s.ms)}</p>
              <div className="flex justify-center gap-1"><Button size="sm" icon={s.running ? 'pause' : 'play'} onClick={s.toggle}>{s.running ? 'Parar' : 'Iniciar'}</Button><Button size="sm" icon="reset" onClick={s.reset} aria-label={`Reiniciar ${n}`} /></div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-fg-3">Realizar siempre con un apoyo cercano y supervisión si hay riesgo de caída.</p>
      </Card>
      <div className="space-y-3">
        <Card>
          <p className="font-semibold">Otras pruebas de equilibrio</p>
          <p className="mt-1 text-sm text-fg-2">La Escala de Equilibrio de Berg evalúa 14 tareas funcionales puntuadas de 0 a 4. Esta app solo la describe; consulte la publicación original para su administración y condiciones de uso. Las pruebas de integración sensorial se exploran en la <Link className="text-accent" to="/rehab/sala-e">Sala E</Link>.</p>
        </Card>
        <Callout tone="info">No se aplican puntos de corte: los valores de referencia del apoyo monopodal varían con la edad, la técnica (ojos abiertos o cerrados) y el estudio.</Callout>
        <RefList ids={['berg-balance', 'sherrington-falls-2019']} />
      </div>
    </div>
  );
}

/* ───────────────────────── Postura con fotografía ───────────────────────── */

export function PostureTool() {
  const [url, setUrl] = useState<string | null>(null);
  const [plumb, setPlumb] = useState(50);
  const [grid, setGrid] = useState(true);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <Card className="p-2">
        <label className="field mb-2 flex cursor-pointer items-center justify-center text-sm font-medium text-accent">
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && setUrl(URL.createObjectURL(e.target.files[0]))} />
          {url ? 'Cambiar fotografía' : 'Elegir una fotografía de cuerpo entero'}
        </label>
        {url ? (
          <div className="relative overflow-hidden rounded-xl">
            <img src={url} alt="Fotografía para observación postural" className="w-full" />
            {grid && <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'linear-gradient(to right, rgba(76,195,255,.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(76,195,255,.35) 1px, transparent 1px)', backgroundSize: '10% 5%' }} />}
            <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#ff6b6b]" style={{ left: `${plumb}%` }} />
          </div>
        ) : <p className="p-8 text-center text-sm text-fg-3">La imagen se procesa solo en este dispositivo y no se guarda.</p>}
      </Card>
      <div className="space-y-3">
        <Card>
          <Slider label="Posición de la línea de plomada" value={plumb} min={0} max={100} unit=" %" onChange={setPlumb} />
          <Segmented label="Cuadrícula" value={grid ? 'si' : 'no'} onChange={(v) => setGrid(v === 'si')} options={[{ id: 'si', label: 'Cuadrícula' }, { id: 'no', label: 'Sin cuadrícula' }]} />
          <p className="mt-2 text-sm text-fg-2">En vista lateral, la línea de referencia suele pasar cerca del lóbulo de la oreja, el acromion, el trocánter mayor, por delante de la rodilla y del maléolo lateral. Es una referencia descriptiva, no un estándar de "postura correcta".</p>
        </Card>
        <Callout tone="info">La relación entre postura estática y dolor es débil y variable; la observación postural es un dato más dentro de la valoración.</Callout>
        <RefList ids={['neumann-kinesiology']} />
      </div>
    </div>
  );
}
