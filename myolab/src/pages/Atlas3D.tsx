import { useEffect, useState } from 'react';
import { ModelViewer } from '../three/ModelViewer';
import { idbAll, idbSet, idbDel } from '../lib/db';
import { useUser } from '../lib/store';
import { Notice, PageTitle, toast } from '../components/ui';
import { Icon } from '../components/Icon';

interface StoredModel { id: string; name: string; license: string; attribution: string; source: string; added: string; size: number; blob: Blob }
interface BundledModel { id: string; name: string; file: string; license: string; attribution: string; source: string; lod?: string }

export default function Atlas3D() {
  const { settings, setSettings } = useUser();
  const [bundled, setBundled] = useState<BundledModel[]>([]);
  const [bundledNote, setBundledNote] = useState('');
  const [stored, setStored] = useState<StoredModel[]>([]);
  const [active, setActive] = useState<{ id: string; url: string; meta: { name: string; license: string; attribution: string; source: string } } | null>(null);
  const [form, setForm] = useState({ license: '', attribution: '', source: '' });
  const [file, setFile] = useState<File | null>(null);
  const [inputKey, setInputKey] = useState(0);

  const refresh = async () => setStored(Object.values(await idbAll<StoredModel>('models')).sort((a, b) => a.added.localeCompare(b.added)));
  useEffect(() => {
    fetch('./models/manifest.json').then((r) => r.json()).then((j) => { setBundled(j.models ?? []); setBundledNote(j.note ?? ''); }).catch(() => setBundledNote('No se pudo leer el manifiesto de modelos.'));
    void refresh();
  }, []);
  useEffect(() => () => { if (active?.url.startsWith('blob:')) URL.revokeObjectURL(active.url); }, [active]);

  if (settings.lite2D) {
    return (
      <>
        <PageTitle title="Atlas 3D" lead="El modo ligero 2D está activado: las vistas 3D no se cargan para ahorrar batería, memoria y datos." />
        <button className="btn primary" onClick={() => setSettings({ lite2D: false })}>Desactivar modo ligero 2D</button>
        <p><a href="#/atlas">Ir al atlas 2D</a></p>
      </>
    );
  }

  const openStored = (m: StoredModel) => setActive({ id: m.id, url: URL.createObjectURL(m.blob), meta: m });
  const importModel = async () => {
    if (!file) return;
    if (!/\.glb$/i.test(file.name)) { toast('Formato no admitido: usa un archivo .glb'); return; }
    if (!form.license.trim() || !form.attribution.trim()) { toast('Indica la licencia y la atribución antes de importar'); return; }
    const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    if (String.fromCharCode(...head) !== 'glTF') { toast('El archivo no parece un GLB válido'); return; }
    const m: StoredModel = { id: `u-${Date.now()}`, name: file.name, license: form.license.trim(), attribution: form.attribution.trim(), source: form.source.trim(), added: new Date().toISOString(), size: file.size, blob: file };
    await idbSet('models', m.id, m);
    await refresh(); openStored(m); setFile(null); setInputKey((k) => k + 1); setForm({ license: '', attribution: '', source: '' });
    toast('Modelo guardado en este dispositivo');
  };

  return (
    <>
      <PageTitle title="Atlas 3D" lead="Visor de modelos GLB/glTF optimizados, servido y almacenado localmente. Rotar, zoom, seleccionar, aislar, transparencia, capas, etiquetas y cortes." />
      <Notice>Esta versión <strong>no incluye mallas anatómicas</strong>: las fuentes candidatas con licencia abierta (BodyParts3D, Z-Anatomy) no fueron accesibles durante la construcción y no se inventan mallas. Puedes importar un GLB propio cuya licencia lo permita; queda guardado solo en este dispositivo. Mientras tanto, usa el <a href="#/atlas">atlas 2D</a> y el <a href="#/labs/sarcomero">sarcómero 3D esquemático</a>.</Notice>
      <div className="split">
        <div className="stack">
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Modelos incluidos</h2>
            {bundled.length ? <ul className="list">{bundled.map((b) => <li key={b.id}><button className="row" onClick={() => setActive({ id: b.id, url: `./models/${b.file}`, meta: b })}><span className="grow">{b.name}<div className="sub">{b.license}</div></span></button></li>)}</ul>
              : <p className="muted small" data-testid="no-bundled">Ninguno. {bundledNote}</p>}
          </section>
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Importar modelo local (.glb)</h2>
            <div className="field"><label htmlFor="glb">Archivo GLB</label><input key={inputKey} id="glb" type="file" accept=".glb,model/gltf-binary" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
            <div className="field"><label htmlFor="lic">Licencia (obligatoria)</label><input id="lic" type="text" placeholder="p. ej. CC BY-SA 4.0" value={form.license} onChange={(e) => setForm({ ...form, license: e.target.value })} /></div>
            <div className="field"><label htmlFor="att">Atribución (obligatoria)</label><input id="att" type="text" placeholder="Autor / proyecto de origen" value={form.attribution} onChange={(e) => setForm({ ...form, attribution: e.target.value })} /></div>
            <div className="field"><label htmlFor="srcu">Origen (URL o referencia)</label><input id="srcu" type="text" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} /></div>
            <button className="btn primary small" disabled={!file} onClick={() => void importModel()}><Icon name="upload" size={16} />Importar y abrir</button>
            <p className="small muted">Comprueba que la licencia permite modificación y uso educativo. Los nombres de malla en latín (p. ej. «Musculus biceps brachii.l») se vinculan automáticamente con las fichas y el lado.</p>
          </section>
          {stored.length > 0 && (
            <section className="card">
              <h2 style={{ marginTop: 0 }}>Importados en este dispositivo</h2>
              <ul className="list">{stored.map((m) => <li key={m.id} className="row" style={{ cursor: 'default' }}>
                <button className="row" style={{ padding: 0 }} onClick={() => openStored(m)}><span className="grow">{m.name}<div className="sub">{m.license} · {(m.size / 1048576).toFixed(1)} MB</div></span></button>
                <button className="iconbtn" aria-label={`Eliminar ${m.name}`} onClick={async () => { await idbDel('models', m.id); if (active?.id === m.id) setActive(null); await refresh(); }}><Icon name="trash" size={18} /></button>
              </li>)}</ul>
            </section>
          )}
        </div>
        <div>
          {active ? (
            <>
              <ModelViewer url={active.url} />
              <p className="small muted">Modelo: {active.meta.name} · Licencia: {active.meta.license} · Atribución: {active.meta.attribution}{active.meta.source ? ` · Origen: ${active.meta.source}` : ''}</p>
            </>
          ) : <div className="card muted" style={{ minHeight: 280, display: 'grid', placeItems: 'center', textAlign: 'center' }}>Selecciona o importa un modelo para verlo en 3D.</div>}
        </div>
      </div>
    </>
  );
}
