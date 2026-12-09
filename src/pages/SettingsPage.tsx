import { useRef, useState } from 'react';
import { useSettings } from '@/stores/settingsStore';
import { useProgress } from '@/stores/progressStore';
import { buildExportFile, parseExportFile, ValidationError } from '@/services/persistence/validation';
import { Button } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/Panel';
import { Disclaimer } from '@/components/ui/Disclaimer';
import type { Preferences, QualityLevel } from '@/types/progress';
import { isWebGLAvailable } from '@/components/three/webgl';

function Row({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t hairline py-4 first:border-t-0">
      <div className="min-w-0 max-w-md">
        <p className="text-[14.5px] font-medium text-white">{title}</p>
        <p className="mt-0.5 text-[12.5px] text-ink-400">{desc}</p>
      </div>
      {children}
    </div>
  );
}

function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={value} aria-label={label} onClick={() => onChange(!value)} className={`relative h-7 w-12 rounded-full transition-colors ${value ? 'bg-clinical-500' : 'bg-white/[0.12]'}`}>
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${value ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
    </button>
  );
}

export default function SettingsPage() {
  const prefs = useSettings((s) => s.prefs);
  const update = useSettings((s) => s.update);
  const replacePrefs = useSettings((s) => s.replace);
  const progress = useProgress((s) => s.data);
  const replaceAll = useProgress((s) => s.replaceAll);
  const resetProgress = useProgress((s) => s.reset);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(buildExportFile(progress, prefs), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `surgeon-x-progreso-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ ok: true, text: 'Archivo de progreso exportado.' });
  };

  const importJson = async (file: File) => {
    try {
      const parsed = parseExportFile(await file.text());
      replaceAll(parsed.progress);
      replacePrefs(parsed.preferences);
      setMessage({ ok: true, text: `Progreso importado (exportado el ${new Date(parsed.exportedAt).toLocaleString('es')}).` });
    } catch (e) {
      setMessage({ ok: false, text: e instanceof ValidationError ? `Archivo no válido — ${e.message}` : 'No se pudo leer el archivo.' });
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-5 py-8 pt-16 md:px-10 md:py-12 lg:pt-12">
        <SectionHeader eyebrow="Configuración" title="Preferencias" subtitle="Todo se guarda localmente en este dispositivo. No hay cuentas ni servidores." />

        <section className="glass mt-8 rounded-3xl px-5 py-1">
          <Row title="Calidad gráfica" desc="Baja: mejor rendimiento y batería en móviles. Alta: más resolución, sombras y geometría más detallada.">
            <div className="flex gap-1 rounded-full bg-white/[0.05] p-1">
              {(['low', 'medium', 'high'] as QualityLevel[]).map((q) => (
                <button key={q} type="button" aria-pressed={prefs.quality === q} onClick={() => update({ quality: q })} className={`h-8 rounded-full px-3 text-[12.5px] ${prefs.quality === q ? 'bg-white/[0.14] text-white' : 'text-ink-400'}`}>{q === 'low' ? 'Baja' : q === 'medium' ? 'Media' : 'Alta'}</button>
              ))}
            </div>
          </Row>
          <Row title="Antialiasing" desc="Suaviza los bordes de los modelos 3D. Desactívalo si notas lentitud.">
            <Toggle label="Antialiasing" value={prefs.antialias} onChange={(v) => update({ antialias: v })} />
          </Row>
          <Row title="Etiquetas anatómicas" desc="Muestra los nombres sobre las estructuras del atlas.">
            <Toggle label="Etiquetas" value={prefs.showLabels} onChange={(v) => update({ showLabels: v })} />
          </Row>
          <Row title="Reducir movimiento" desc="Desactiva animaciones de cámara y rotaciones automáticas.">
            <Toggle label="Reducir movimiento" value={prefs.reducedMotion} onChange={(v) => update({ reducedMotion: v })} />
          </Row>
          <Row title="Mano dominante" desc="Orientación de los instrumentos en el laboratorio de suturas.">
            <div className="flex gap-1 rounded-full bg-white/[0.05] p-1">
              {(['right', 'left'] as Preferences['handedness'][]).map((h) => (
                <button key={h} type="button" aria-pressed={prefs.handedness === h} onClick={() => update({ handedness: h })} className={`h-8 rounded-full px-3 text-[12.5px] ${prefs.handedness === h ? 'bg-white/[0.14] text-white' : 'text-ink-400'}`}>{h === 'right' ? 'Diestra' : 'Zurda'}</button>
              ))}
            </div>
          </Row>
        </section>

        <section className="glass mt-6 rounded-3xl px-5 py-1">
          <Row title="Exportar progreso" desc="Descarga un archivo JSON con tu progreso y preferencias.">
            <Button icon="download" onClick={exportJson}>Exportar</Button>
          </Row>
          <Row title="Importar progreso" desc="Restaura un archivo exportado. Se valida su estructura y reemplaza los datos actuales.">
            <>
              <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importJson(f); e.target.value = ''; }} />
              <Button icon="upload" onClick={() => fileRef.current?.click()}>Importar</Button>
            </>
          </Row>
          <Row title="Borrar progreso" desc="Elimina definitivamente el progreso guardado en este dispositivo.">
            {confirmReset ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setConfirmReset(false)}>Cancelar</Button>
                <Button size="sm" variant="danger" onClick={() => { resetProgress(); setConfirmReset(false); setMessage({ ok: true, text: 'Progreso borrado.' }); }}>Confirmar borrado</Button>
              </div>
            ) : (
              <Button variant="danger" onClick={() => setConfirmReset(true)}>Borrar</Button>
            )}
          </Row>
          {message && <p role="status" className={`pb-4 text-[13px] ${message.ok ? 'text-signal-green' : 'text-signal-red'}`}>{message.text}</p>}
        </section>

        <section className="glass mt-6 rounded-3xl p-5 text-[13px] leading-relaxed text-ink-300">
          <p className="eyebrow mb-2">Acerca de</p>
          <p>SURGEON X 0.1.0 · Aplicación web progresiva (PWA) que funciona sin conexión tras la primera carga. WebGL: {isWebGLAvailable() ? 'disponible' : 'no disponible'}.</p>
          <p className="mt-2">Para instalarla en iPhone o iPad: abre la app en Safari, pulsa Compartir y elige «Añadir a pantalla de inicio».</p>
          <div className="mt-4"><Disclaimer /></div>
        </section>
      </div>
    </div>
  );
}
