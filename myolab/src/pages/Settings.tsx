import { useEffect, useState } from 'react';
import { useUser, defaultSettings, type Settings as S } from '../lib/store';
import { requestPersist, storageInfo, idbClear, STORES } from '../lib/db';
import { onSw, checkForUpdate, applyUpdate, refreshVersion, type SwState } from '../lib/sw-client';
import { PageTitle, Segmented, Notice, toast } from '../components/ui';
import { APP_VERSION } from './Study';

interface BIP extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
let deferred: BIP | null = null;
if (typeof window !== 'undefined') window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as BIP; });

export function Settings() {
  const { settings, setSettings, reload } = useUser();
  const [info, setInfo] = useState<{ persisted: boolean | null; usage?: number; quota?: number } | null>(null);
  const [sw, setSw] = useState<SwState | null>(null);
  const [canInstall, setCanInstall] = useState(!!deferred);
  const standalone = typeof matchMedia !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
  useEffect(() => { void storageInfo().then(setInfo); const off = onSw(setSw); refreshVersion(); const on = () => setCanInstall(true); window.addEventListener('beforeinstallprompt', on); return () => { off(); window.removeEventListener('beforeinstallprompt', on); }; }, []);
  const set = <K extends keyof S>(k: K) => (v: S[K]) => setSettings({ [k]: v } as Partial<S>);
  const mb = (b?: number) => (b === undefined ? '—' : `${(b / 1048576).toFixed(1)} MB`);
  return (
    <>
      <PageTitle title="Ajustes y datos" />
      <section className="card stack">
        <h2 style={{ margin: 0 }}>Apariencia y accesibilidad</h2>
        <div className="hstack"><span className="lbl" style={{ minWidth: 120 }}>Tema</span><Segmented label="Tema" value={settings.theme} onChange={set('theme')} options={[{ value: 'system', label: 'Sistema' }, { value: 'light', label: 'Claro' }, { value: 'dark', label: 'Oscuro' }]} /></div>
        <div><label className="lbl" htmlFor="ts">Tamaño de texto: {Math.round(settings.textScale * 100)} %</label><input id="ts" type="range" min={0.85} max={1.4} step={0.05} value={settings.textScale} onChange={(e) => setSettings({ textScale: Number(e.target.value) })} /></div>
        <label className="hstack"><input type="checkbox" checked={settings.reduceMotion} onChange={(e) => setSettings({ reduceMotion: e.target.checked })} /> Reducir movimiento (además de la preferencia del sistema)</label>
        <div className="hstack"><span className="lbl" style={{ minWidth: 120 }}>Nivel</span><Segmented label="Nivel" value={settings.level} onChange={set('level')} options={[{ value: 'todos', label: 'Todos' }, { value: 'basico', label: 'Básico' }, { value: 'intermedio', label: 'Intermedio' }, { value: 'universitario', label: 'Universitario' }]} /></div>
      </section>
      <section className="card stack" style={{ marginTop: 12 }}>
        <h2 style={{ margin: 0 }}>Rendimiento</h2>
        <label className="hstack"><input type="checkbox" checked={settings.lite2D} onChange={(e) => setSettings({ lite2D: e.target.checked })} /> Modo ligero 2D (no carga vistas 3D)</label>
        <div className="hstack"><span className="lbl" style={{ minWidth: 120 }}>Calidad 3D</span><Segmented label="Calidad 3D" value={settings.quality3D} onChange={set('quality3D')} options={[{ value: 'alta', label: 'Alta' }, { value: 'media', label: 'Media' }, { value: 'baja', label: 'Baja' }]} /></div>
        <p className="small muted">La calidad ajusta la densidad de píxeles y el suavizado del renderizado 3D. Los módulos 3D se descargan solo cuando se abren.</p>
      </section>
      <section className="card stack" style={{ marginTop: 12 }}>
        <h2 style={{ margin: 0 }}>Instalación y modo sin conexión</h2>
        <dl className="kv small">
          <dt>Versión</dt><dd data-testid="app-version">{APP_VERSION}{sw?.version ? ` · caché ${sw.version}` : ''}</dd>
          <dt>Service Worker</dt><dd>{!sw?.supported ? 'No compatible en este navegador' : sw.registered ? 'Activo' : import.meta.env.DEV ? 'Desactivado en desarrollo' : 'Registrando…'}{sw?.error ? ` · Error: ${sw.error}` : ''}</dd>
          <dt>Recursos sin conexión</dt><dd>{sw?.offlineReady ? 'Descargados: la app funciona sin red.' : 'Pendiente (abre la app con conexión una vez).'}</dd>
          <dt>Modo</dt><dd>{standalone ? 'App instalada' : 'Navegador'}</dd>
        </dl>
        <div className="toolbar">
          {sw?.registered && <button className="btn small" onClick={async () => { const u = await checkForUpdate(); toast(u ? 'Actualización encontrada' : 'Ya tienes la última versión'); }}>Buscar actualización</button>}
          {sw?.waiting && <button className="btn primary small" onClick={applyUpdate}>Aplicar actualización</button>}
          {canInstall && !standalone && <button className="btn primary small" onClick={async () => { await deferred?.prompt(); deferred = null; setCanInstall(false); }}>Instalar MyoLab</button>}
        </div>
        <details><summary className="small">Cómo instalar</summary>
          <ul className="small">
            <li><strong>iPhone / iPad (Safari):</strong> botón Compartir → «Añadir a pantalla de inicio». La primera carga requiere conexión.</li>
            <li><strong>Windows (Edge o Chrome):</strong> icono de instalación en la barra de direcciones o menú → «Instalar MyoLab».</li>
            <li>Cada app instalada desde un origen distinto se instala por separado; MyoLab usa su propio ámbito, manifiesto y caché.</li>
          </ul>
        </details>
      </section>
      <section className="card stack" style={{ marginTop: 12 }}>
        <h2 style={{ margin: 0 }}>Almacenamiento</h2>
        <dl className="kv small">
          <dt>Persistente</dt><dd>{info?.persisted === null ? 'No disponible' : info?.persisted ? 'Sí (el navegador no lo borrará automáticamente)' : 'No (puede liberarse si falta espacio)'}</dd>
          <dt>Uso / cuota</dt><dd>{mb(info?.usage)} / {mb(info?.quota)}</dd>
        </dl>
        <div className="toolbar">
          <button className="btn small" onClick={async () => { const r = await requestPersist(); toast(r ? 'Almacenamiento persistente concedido' : 'El navegador no concedió persistencia'); setInfo(await storageInfo()); }}>Solicitar almacenamiento persistente</button>
          <a className="btn small" href="#/estudio">Exportar respaldo</a>
          <button className="btn small" onClick={async () => {
            if (!confirm('¿Borrar progreso, notas, favoritos, ajustes y modelos importados de este dispositivo? Esta acción no se puede deshacer.')) return;
            for (const s of STORES) await idbClear(s);
            await reload(); setSettings(defaultSettings); toast('Datos locales borrados');
          }}>Borrar datos locales</button>
        </div>
        <Notice>Incluso con almacenamiento persistente, conserva respaldos exportados.</Notice>
      </section>
    </>
  );
}
