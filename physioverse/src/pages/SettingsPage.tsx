import { useRef, useState } from 'react';
import { useSettings, type QualityLevel, type ThemePref } from '@/stores/settingsStore';
import { sanitizeUserData, useUser, EMPTY_USER_DATA } from '@/stores/userStore';
import { clearAll } from '@/services/persistence/db';
import { Button, Callout, Card, PageHeader, Section, Segmented, Slider, Toggle } from '@/design-system/components';
import { downloadText } from '@/utils/text';
import { useDocumentTitle } from '@/hooks/useVisit';
import { disposeBodyCache } from '@/anatomy/model';
import { isWebGLAvailable } from '@/graphics/scene/webgl';

export default function SettingsPage() {
  useDocumentTitle('Ajustes');
  const s = useSettings((st) => st.settings);
  const update = useSettings((st) => st.update);
  const data = useUser((st) => st.data);
  const replace = useUser((st) => st.replace);
  const [msg, setMsg] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const exportAll = () => downloadText(`physioverse-datos-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ app: 'physioverse', version: 1, exportedAt: new Date().toISOString(), settings: s, userData: data }, null, 2));
  const importFile = async (f: File) => {
    try {
      const raw = JSON.parse(await f.text());
      if (raw?.app !== 'physioverse') throw new Error('El archivo no es una exportación de PHYSIOVERSE Ω.');
      replace(sanitizeUserData(raw.userData));
      if (raw.settings) update(raw.settings);
      setMsg('Datos importados y validados correctamente.');
    } catch (e) { setMsg(`No se pudo importar: ${(e as Error).message}`); }
  };
  const wipe = async () => {
    if (!confirm('¿Borrar todos los datos locales (progreso, favoritos, sesiones y ajustes)? No se puede deshacer.')) return;
    await clearAll();
    replace(EMPTY_USER_DATA);
    useSettings.getState().reset();
    setMsg('Se borraron todos los datos locales.');
  };
  const setQuality = (q: QualityLevel) => { disposeBodyCache(); update({ quality: q }); };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Personal" icon="settings" title="Ajustes" />
      {msg && <div className="mb-4"><Callout tone={msg.startsWith('No') ? 'danger' : 'ok'}>{msg}</Callout></div>}
      <Section title="Apariencia">
        <Card className="space-y-3">
          <div><p className="mb-1 text-sm">Tema</p><Segmented label="Tema" value={s.theme} onChange={(t: ThemePref) => update({ theme: t })} options={[{ id: 'system', label: 'Sistema' }, { id: 'light', label: 'Claro' }, { id: 'dark', label: 'Oscuro' }]} /></div>
          <Slider label="Tamaño del texto" value={Math.round(s.fontScale * 100)} min={85} max={130} step={5} unit=" %" onChange={(v) => update({ fontScale: v / 100 })} />
          <div><p className="mb-1 text-sm">Movimiento</p><Segmented label="Movimiento reducido" value={s.reducedMotion} onChange={(v) => update({ reducedMotion: v })} options={[{ id: 'system', label: 'Según el sistema' }, { id: 'on', label: 'Reducido' }, { id: 'off', label: 'Completo' }]} /></div>
          <Toggle label="Rotación automática del modelo en el inicio" checked={s.autoRotateHome} onChange={(v) => update({ autoRotateHome: v })} />
          <div><p className="mb-1 text-sm">Idioma</p><Segmented label="Idioma" value={s.locale} onChange={(v) => update({ locale: v })} options={[{ id: 'es', label: 'Español (Latinoamérica)' }, { id: 'en', label: 'English (próximamente)' }]} /><p className="mt-1 text-xs text-fg-3">La arquitectura admite traducciones (src/i18n); el contenido en inglés aún no está traducido, por lo que la interfaz sigue en español.</p></div>
        </Card>
      </Section>
      <Section title="Gráficos 3D">
        <Card className="space-y-3">
          <p className="text-sm text-fg-2">WebGL: {isWebGLAvailable() ? 'disponible' : 'no disponible (se usan alternativas textuales)'}.</p>
          <div><p className="mb-1 text-sm">Perfil de calidad</p><Segmented label="Calidad" value={s.quality} onChange={setQuality} options={[{ id: 'eficiente', label: 'Eficiente' }, { id: 'alto', label: 'Alto' }, { id: 'ultra', label: 'Ultra' }]} />
            <p className="mt-1 text-xs text-fg-3">Eficiente: materiales estándar, sin sombras, menos polígonos. Alto: PBR físico con sombras. Ultra: mayor resolución, texturas de 512 px y más subdivisión.</p></div>
          <Slider label="Resolución de renderizado" value={Math.round(s.resolutionScale * 100)} min={50} max={100} step={5} unit=" %" onChange={(v) => update({ resolutionScale: v / 100 })} />
          <Toggle label="Sombras dinámicas" checked={s.shadows} onChange={(v) => update({ shadows: v })} description="Sin efecto en el perfil Eficiente." />
        </Card>
      </Section>
      <Section title="Datos y privacidad">
        <Card className="space-y-3">
          <p className="text-sm text-fg-2">Todo se guarda en este dispositivo (IndexedDB). No hay cuentas, servidores ni analítica; nada se envía a terceros. Solo sale del dispositivo lo que exportes tú.</p>
          <div className="flex flex-wrap gap-2">
            <Button icon="download" onClick={exportAll}>Exportar datos (JSON)</Button>
            <Button icon="upload" onClick={() => file.current?.click()}>Importar datos</Button>
            <input ref={file} aria-label="Archivo de datos para importar" type="file" accept="application/json,.json" className="sr-only" onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
            <Button variant="danger" icon="trash" onClick={wipe}>Borrar todos los datos</Button>
          </div>
          <p className="text-xs text-fg-3">Las importaciones se validan campo por campo; cualquier dato no reconocido se descarta.</p>
        </Card>
      </Section>
      <Callout tone="warn">PHYSIOVERSE Ω no almacena historias clínicas ni datos de pacientes reales. No introduzcas información sanitaria identificable.</Callout>
    </div>
  );
}
