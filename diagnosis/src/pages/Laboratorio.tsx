import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TEST_CATALOG, TEST_CATEGORY_LABEL } from '@/data/testCatalog';
import type { EcgSpec, MicroscopyId, SmearId } from '@/engine/types';
import { classifyAnemia, interpretAbg } from '@/lib/acidBase';
import { Callout, PageHeader, Tabs } from '@/components/ui';
import { EcgView } from '@/components/visuals/EcgView';
import { Frotis, Microscopia } from '@/components/visuals/Schematics';

type Tab = 'hemato' | 'bioquimica' | 'micro' | 'ecg' | 'gaso';

function NumberField({ label, value, onChange, step = 1, unit }: { label: string; value: number; onChange: (v: number) => void; step?: number; unit?: string }) {
  return (
    <label className="text-sm">
      <span className="text-muted">{label}{unit ? ` (${unit})` : ''}</span>
      <input className="input tabular" type="number" inputMode="decimal" step={step} value={Number.isFinite(value) ? value : ''} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

const SMEARS: { id: SmearId; title: string; text: string }[] = [
  { id: 'normal', title: 'Frotis normal', text: 'Hematíes de tamaño similar al núcleo de un linfocito pequeño, con palidez central de aproximadamente un tercio.' },
  { id: 'microcitosis-hipocromia', title: 'Microcitosis e hipocromía', text: 'Hematíes pequeños con palidez central aumentada. Típico de la ferropenia y de las talasemias.' },
  { id: 'blastos', title: 'Blastos', text: 'Células grandes, con núcleo inmaduro de cromatina laxa y nucléolos. Los bastones de Auer orientan a estirpe mieloide.' },
  { id: 'esquistocitos', title: 'Esquistocitos', text: 'Fragmentos de hematíes por destrucción mecánica (microangiopatía, válvulas protésicas).' },
];

function Hemato() {
  const [hb, setHb] = useState(9.2);
  const [mcv, setMcv] = useState(70);
  const [sex, setSex] = useState<'F' | 'M'>('F');
  const r = classifyAnemia(hb, mcv, sex);
  return (
    <div className="space-y-5">
      <section className="card p-4">
        <h2 className="mb-2 font-semibold">Clasificador morfológico de anemias</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          <NumberField label="Hemoglobina" unit="g/dL" step={0.1} value={hb} onChange={setHb} />
          <NumberField label="VCM" unit="fL" value={mcv} onChange={setMcv} />
          <label className="text-sm"><span className="text-muted">Sexo</span>
            <select className="input" value={sex} onChange={(e) => setSex(e.target.value as 'F' | 'M')}><option value="F">Mujer</option><option value="M">Hombre</option></select>
          </label>
        </div>
        <div className="mt-3 text-sm" aria-live="polite">
          <p className="font-semibold">{r.detail}</p>
          {r.next.length > 0 && <ul className="mt-1 list-disc pl-5 text-muted">{r.next.map((n) => <li key={n}>{n}</li>)}</ul>}
        </div>
        <p className="mt-2 text-xs text-muted">Umbrales orientativos para adultos no gestantes; varían según la referencia, la altitud y el laboratorio.</p>
      </section>
      <section>
        <h2 className="mb-2 font-semibold">Atlas de frotis de sangre periférica</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {SMEARS.map((s) => (
            <li key={s.id} className="card p-3">
              <Frotis finding={s.id} />
              <p className="mt-2 font-semibold">{s.title}</p>
              <p className="text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Bioquimica({ highlight }: { highlight: string | null }) {
  const [q, setQ] = useState('');
  const tests = TEST_CATALOG.filter((t) => t.analytes && (!q || `${t.label} ${t.analytes.map((a) => a.label).join(' ')}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <label className="mb-3 block text-sm"><span className="text-muted">Buscar analito o panel</span><input className="input" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <p className="mb-3 text-sm text-muted">Intervalos orientativos para adultos. Cada laboratorio establece los suyos según el método; la edad, el sexo, el embarazo y la variabilidad biológica modifican la interpretación.</p>
      <div className="space-y-3">
        {tests.map((t) => (
          <details key={t.id} className={`card p-3 ${highlight === t.id ? 'border-accent' : ''}`} open={highlight === t.id || q.length > 1}>
            <summary className="cursor-pointer font-semibold">{t.label} <span className="chip ml-1">{TEST_CATEGORY_LABEL[t.category]}</span></summary>
            <p className="mt-1 text-sm text-muted">{t.description}</p>
            <div className="overflow-x-auto">
              <table className="mt-2 w-full min-w-[420px] text-sm">
                <thead className="text-left text-xs uppercase text-muted"><tr><th scope="col">Analito</th><th scope="col">Unidad</th><th scope="col">Referencia</th><th scope="col">Nota</th></tr></thead>
                <tbody>
                  {t.analytes!.map((a) => (
                    <tr key={a.id} className="border-t border-line">
                      <th scope="row" className="py-1 pr-2 font-normal">{a.label}</th>
                      <td className="pr-2 text-muted">{a.unit}</td>
                      <td className="tabular pr-2">{a.ref.low !== undefined && a.ref.high !== undefined ? `${a.ref.low}–${a.ref.high}` : a.ref.high !== undefined ? `< ${a.ref.high}` : a.ref.low !== undefined ? `> ${a.ref.low}` : '—'}</td>
                      <td className="text-xs text-muted">{a.ref.note ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

const ORGS: { id: MicroscopyId; name: string; text: string }[] = [
  { id: 'diplococos-gram-pos', name: 'Diplococos grampositivos lanceolados', text: 'Morfología típica de Streptococcus pneumoniae.' },
  { id: 'cocos-gram-pos-racimos', name: 'Cocos grampositivos en racimos', text: 'Sugieren estafilococos.' },
  { id: 'cocos-gram-pos-cadenas', name: 'Cocos grampositivos en cadenas', text: 'Sugieren estreptococos o enterococos.' },
  { id: 'diplococos-gram-neg', name: 'Diplococos gramnegativos', text: 'En LCR, sugieren Neisseria meningitidis.' },
  { id: 'bacilos-gram-neg', name: 'Bacilos gramnegativos', text: 'Enterobacterias (p. ej. E. coli) o bacilos no fermentadores.' },
  { id: 'levaduras', name: 'Levaduras', text: 'Células ovaladas con gemación, p. ej. Candida.' },
];

function Micro() {
  const [quiz, setQuiz] = useState(() => Math.floor(Math.random() * ORGS.length));
  const [answer, setAnswer] = useState<string | null>(null);
  const target = ORGS[quiz]!;
  return (
    <div className="space-y-5">
      <section className="card p-4">
        <h2 className="mb-2 font-semibold">Identifica la morfología</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Microscopia organism={target.id} />
          <div>
            <fieldset>
              <legend className="mb-2 text-sm text-muted">¿Qué observas?</legend>
              <div className="grid gap-2">
                {ORGS.map((o) => (
                  <button key={o.id} type="button" disabled={answer !== null} onClick={() => setAnswer(o.id)}
                    className={`btn btn-sm justify-start text-left ${answer && o.id === target.id ? '!border-ok text-ok' : answer === o.id ? '!border-risk text-risk' : ''}`}>
                    {o.name}
                  </button>
                ))}
              </div>
            </fieldset>
            {answer && (
              <div className="mt-3 text-sm" aria-live="polite">
                <p className={answer === target.id ? 'text-ok' : 'text-risk'}>{answer === target.id ? 'Correcto.' : `No. Es: ${target.name}.`} {target.text}</p>
                <button type="button" className="btn btn-sm mt-2" onClick={() => { setQuiz((quiz + 1 + Math.floor(Math.random() * (ORGS.length - 1))) % ORGS.length); setAnswer(null); }}>Otra muestra</button>
              </div>
            )}
          </div>
        </div>
      </section>
      <Callout tone="info" title="Recuerda">La tinción de Gram orienta; el cultivo identifica y el antibiograma guía el tratamiento definitivo.</Callout>
    </div>
  );
}

const PRESETS: { name: string; spec: EcgSpec }[] = [
  { name: 'Ritmo sinusal normal', spec: { rhythm: 'sinusal', rate: 72 } },
  { name: 'Taquicardia sinusal', spec: { rhythm: 'taquicardia-sinusal', rate: 120 } },
  { name: 'Bradicardia sinusal', spec: { rhythm: 'bradicardia-sinusal', rate: 46 } },
  { name: 'Fibrilación auricular', spec: { rhythm: 'fa', rate: 110 } },
  { name: 'Elevación del ST inferior', spec: { rhythm: 'sinusal', rate: 88, st: { II: 2.5, III: 3, aVF: 2.5, I: -1, aVL: -1.5 } } },
  { name: 'Elevación del ST anterior', spec: { rhythm: 'sinusal', rate: 96, st: { V1: 2, V2: 3.5, V3: 3.5, V4: 2.5, II: -0.5, III: -1, aVF: -0.5 } } },
  { name: 'Pericarditis (ST difuso + PR descendido)', spec: { rhythm: 'taquicardia-sinusal', rate: 104, prDepression: true, st: { I: 1.5, II: 1.5, aVL: 1, aVF: 1, V2: 1.5, V3: 2, V4: 2, V5: 1.5, V6: 1.5, aVR: -1 } } },
  { name: 'Ondas T picudas (hiperpotasemia)', spec: { rhythm: 'sinusal', rate: 70, peakedT: true, qrsMs: 120 } },
  { name: 'Bloqueo AV de primer grado', spec: { rhythm: 'sinusal', rate: 64, prMs: 280 } },
];

function Ecg() {
  const [i, setI] = useState(0);
  const [rate, setRate] = useState<number | null>(null);
  const preset = PRESETS[i]!;
  const spec = useMemo(() => ({ ...preset.spec, rate: rate ?? preset.spec.rate }), [preset, rate]);
  return (
    <div className="space-y-4">
      <div className="card grid gap-3 p-3 sm:grid-cols-2">
        <label className="text-sm"><span className="text-muted">Patrón</span>
          <select className="input" value={i} onChange={(e) => { setI(Number(e.target.value)); setRate(null); }}>
            {PRESETS.map((p, k) => <option key={p.name} value={k}>{p.name}</option>)}
          </select>
        </label>
        <label className="text-sm"><span className="text-muted">Frecuencia: {spec.rate} lpm</span>
          <input type="range" min={35} max={170} value={spec.rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
        </label>
      </div>
      <EcgView spec={spec} title={preset.name} />
      <Callout tone="info" title="Método de lectura">Frecuencia → ritmo (¿hay P antes de cada QRS?, ¿RR regular?) → eje → intervalos (PR 120–200 ms, QRS &lt;120 ms, QT corregido) → morfología (Q, ST, T). Mide con los calibradores.</Callout>
    </div>
  );
}

function Gaso() {
  const [v, setV] = useState({ ph: 7.12, paco2: 21, hco3: 7, na: 134, cl: 99, albumin: 4 });
  const set = (k: keyof typeof v) => (n: number) => setV({ ...v, [k]: n });
  const valid = v.ph > 6.5 && v.ph < 8 && v.paco2 > 5 && v.hco3 > 1;
  const r = valid ? interpretAbg(v) : null;
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
      <section className="card p-4">
        <h2 className="mb-2 font-semibold">Datos</h2>
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="pH" step={0.01} value={v.ph} onChange={set('ph')} />
          <NumberField label="PaCO₂" unit="mmHg" value={v.paco2} onChange={set('paco2')} />
          <NumberField label="HCO₃⁻" unit="mEq/L" value={v.hco3} onChange={set('hco3')} />
          <NumberField label="Na⁺" unit="mEq/L" value={v.na} onChange={set('na')} />
          <NumberField label="Cl⁻" unit="mEq/L" value={v.cl} onChange={set('cl')} />
          <NumberField label="Albúmina" unit="g/dL" step={0.1} value={v.albumin} onChange={set('albumin')} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn btn-sm" onClick={() => setV({ ph: 7.12, paco2: 21, hco3: 7, na: 134, cl: 99, albumin: 4 })}>Ejemplo: cetoacidosis</button>
          <button type="button" className="btn btn-sm" onClick={() => setV({ ph: 7.47, paco2: 32, hco3: 23, na: 140, cl: 104, albumin: 4 })}>Ejemplo: hiperventilación</button>
          <button type="button" className="btn btn-sm" onClick={() => setV({ ph: 7.28, paco2: 62, hco3: 28, na: 140, cl: 100, albumin: 4 })}>Ejemplo: hipoventilación</button>
        </div>
      </section>
      <section className="card p-4" aria-live="polite">
        <h2 className="mb-2 font-semibold">Interpretación paso a paso</h2>
        {!r ? (
          <p className="text-sm text-muted">Introduce valores fisiológicamente posibles.</p>
        ) : (
          <>
            <p className="mb-2 text-lg font-semibold">{r.label}</p>
            {r.warnings.map((w) => <p key={w} className="mb-2 text-sm text-warn">{w}</p>)}
            <ol className="space-y-2 text-sm">{r.steps.map((s) => <li key={s.title}><span className="font-semibold">{s.title}.</span> <span className="text-muted">{s.detail}</span></li>)}</ol>
            <p className="mt-3 text-xs text-muted">Reglas clásicas de los libros de texto; la interpretación real siempre integra la clínica.</p>
          </>
        )}
      </section>
    </div>
  );
}

export default function Laboratorio() {
  const [params] = useSearchParams();
  const highlight = params.get('prueba');
  const [tab, setTab] = useState<Tab>(highlight ? 'bioquimica' : 'hemato');
  return (
    <div>
      <PageHeader title="Laboratorio biomédico" subtitle="Herramientas interactivas para practicar la interpretación de resultados. Todo es didáctico y funciona sin conexión." />
      <Tabs<Tab>
        label="Secciones del laboratorio"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'hemato', label: 'Hematología' },
          { id: 'bioquimica', label: 'Bioquímica' },
          { id: 'micro', label: 'Microbiología' },
          { id: 'ecg', label: 'ECG' },
          { id: 'gaso', label: 'Gasometría' },
        ]}
      />
      {tab === 'hemato' && <Hemato />}
      {tab === 'bioquimica' && <Bioquimica highlight={highlight} />}
      {tab === 'micro' && <Micro />}
      {tab === 'ecg' && <Ecg />}
      {tab === 'gaso' && <Gaso />}
    </div>
  );
}
