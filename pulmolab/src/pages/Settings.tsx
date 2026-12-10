import { useUser, type Settings } from '../store';
import { webglAvailable } from '../atlas/webgl';

function Choice<K extends keyof Settings>({ k, label, options, help }: { k: K; label: string; options: [Settings[K], string][]; help?: string }) {
  const { settings, setSettings } = useUser();
  return (
    <div className="card">
      <h3>{label}</h3>
      <div className="seg-control" role="group" aria-label={label}>
        {options.map(([v, l]) => <button key={String(v)} aria-pressed={settings[k] === v} onClick={() => setSettings({ [k]: v } as Partial<Settings>)}>{l}</button>)}
      </div>
      {help && <p className="small muted" style={{ margin: '8px 0 0' }}>{help}</p>}
    </div>
  );
}

export function SettingsPage() {
  const gl = webglAvailable();
  return (
    <div className="stack" style={{ maxWidth: 720 }}>
      <Choice k="theme" label="Apariencia" options={[['auto', 'Automática'], ['light', 'Clara'], ['dark', 'Oscura']]} />
      <Choice k="text" label="Tamaño del texto" options={[['normal', 'Normal'], ['grande', 'Grande']]} help="También puedes usar el zoom del navegador o el tamaño de texto del sistema." />
      <Choice k="viewer" label="Atlas: modo por defecto" options={[['auto', 'Automático'], ['3d', '3D'], ['2d', '2D ligero']]} help={gl ? 'Automático usa 3D en pantallas medianas o grandes y 2D en móviles pequeños.' : 'WebGL no está disponible: se usará siempre el modo 2D.'} />
      <Choice k="lod" label="Nivel de detalle del modelo 3D" options={[['auto', 'Automático'], ['bajo', 'Bajo (≈ 0,3 MB)'], ['alto', 'Alto (≈ 1,4 MB)']]} help="La carga es progresiva: primero el modelo ligero y, si procede, el detallado. Automático elige según el dispositivo y el ahorro de datos." />
      <Choice k="labels" label="Etiquetas en diagramas y 3D" options={[[true, 'Mostrar'], [false, 'Ocultar']]} />
    </div>
  );
}
