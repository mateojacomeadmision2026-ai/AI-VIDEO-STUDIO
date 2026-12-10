import { useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { usePrefs, type MotionPref, type Quality3d, type Theme } from '@/store/prefs';
import { useProgress } from '@/store/progress';
import { downloadText } from '@/lib/download';
import { Callout, PageHeader, Section } from '@/components/ui';

function Radio<T extends string | number>({ legend, value, options, onChange }: { legend: string; value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="card p-4">
      <legend className="px-1 font-semibold">{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={String(o.v)} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm ${value === o.v ? 'border-accent bg-accent/10' : 'border-line'}`}>
            <input type="radio" name={legend} checked={value === o.v} onChange={() => onChange(o.v)} className="size-4" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Ajustes() {
  const p = usePrefs();
  const { exportJson, importJson, resetAll, results } = useProgress();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ tone: 'bien' | 'riesgo'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Ajustes" subtitle="Las preferencias y el progreso se guardan solo en este dispositivo." />
      <div className="space-y-3">
        <Radio<Theme> legend="Tema" value={p.theme} onChange={(theme) => p.set({ theme })} options={[{ v: 'oscuro', label: 'Oscuro' }, { v: 'claro', label: 'Claro' }, { v: 'sistema', label: 'Según el sistema' }]} />
        <Radio<MotionPref> legend="Animaciones" value={p.motion} onChange={(motion) => p.set({ motion })} options={[{ v: 'sistema', label: 'Según el sistema' }, { v: 'reducido', label: 'Reducidas' }, { v: 'completo', label: 'Completas' }]} />
        <Radio<1 | 1.125 | 1.25> legend="Tamaño del texto" value={p.textScale} onChange={(textScale) => p.set({ textScale })} options={[{ v: 1, label: 'Normal' }, { v: 1.125, label: 'Grande' }, { v: 1.25, label: 'Muy grande' }]} />
        <Radio<Quality3d> legend="Atlas 3D" value={p.quality3d} onChange={(quality3d) => p.set({ quality3d })} options={[{ v: 'auto', label: 'Automático' }, { v: 'alta', label: 'Alta calidad' }, { v: 'baja', label: 'Ahorro de batería' }, { v: '2d', label: 'Solo 2D' }]} />
        <Radio<'si' | 'no'> legend="Sonidos de auscultación" value={p.sound ? 'si' : 'no'} onChange={(v) => p.set({ sound: v === 'si' })} options={[{ v: 'si', label: 'Activados' }, { v: 'no', label: 'Desactivados' }]} />
      </div>

      <Section title="Tus datos">
        <div className="card space-y-3 p-4 text-sm">
          <p className="text-muted">Tienes {results.length} resultado(s) guardado(s). Exporta una copia para conservarla o pasarla a otro dispositivo.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-sm" onClick={async () => downloadText(`diagnosis-progreso-${new Date().toISOString().slice(0, 10)}.json`, await exportJson(), 'application/json')}>
              <Download size={15} aria-hidden="true" />Exportar progreso
            </button>
            <button type="button" className="btn btn-sm" onClick={() => file.current?.click()}>
              <Upload size={15} aria-hidden="true" />Importar progreso
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Archivo de progreso"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                try {
                  const n = await importJson(await f.text());
                  setMsg({ tone: 'bien', text: `Importados ${n} resultado(s).` });
                } catch (err) {
                  setMsg({ tone: 'riesgo', text: `No se pudo importar: ${(err as Error).message}` });
                }
              }}
            />
            {!confirmReset ? (
              <button type="button" className="btn btn-sm btn-danger" onClick={() => setConfirmReset(true)}><Trash2 size={15} aria-hidden="true" />Borrar todo el progreso</button>
            ) : (
              <span className="flex flex-wrap items-center gap-2">
                <span>¿Seguro? No se puede deshacer.</span>
                <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(false)}>Cancelar</button>
                <button type="button" className="btn btn-sm btn-danger" onClick={async () => { await resetAll(); setConfirmReset(false); setMsg({ tone: 'bien', text: 'Progreso borrado.' }); }}>Sí, borrar</button>
              </span>
            )}
          </div>
          {msg && <div role="status"><Callout tone={msg.tone}>{msg.text}</Callout></div>}
        </div>
      </Section>
      <Section title="Tutorial">
        <button type="button" className="btn btn-sm" onClick={() => p.set({ tutorialDone: false })} disabled={!p.tutorialDone}>Volver a mostrar la bienvenida</button>
      </Section>
    </div>
  );
}
