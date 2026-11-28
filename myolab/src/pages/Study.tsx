import { useRef, useState } from 'react';
import { lessons, muscles } from '../data';
import { useUser } from '../lib/store';
import { makeBackup, validateBackup, restoreBackup, downloadJSON } from '../lib/backup';
import { Notice, PageTitle, Empty, toast } from '../components/ui';
import { Icon } from '../components/Icon';
import { allCards } from '../lib/cards';
import { isDue } from '../lib/srs';

export const APP_VERSION = __APP_VERSION__;

export function Study() {
  const u = useUser();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [msg, setMsg] = useState<string | null>(null);
  const cards = allCards();
  const started = cards.filter((c) => u.srs[c.id]);
  const due = started.filter((c) => isDue(u.srs[c.id]));
  const done = lessons.filter((l) => u.lessons[l.id]?.done);
  const exportNow = async () => {
    const b = await makeBackup(APP_VERSION);
    downloadJSON(b, `myolab-respaldo-${new Date().toISOString().slice(0, 10)}.json`);
    u.setSettings({ lastBackup: new Date().toISOString() });
    toast('Respaldo exportado');
  };
  const importFile = async (f: File) => {
    try {
      const parsed = JSON.parse(await f.text());
      const v = validateBackup(parsed);
      if (!v.ok) { setMsg(v.error); return; }
      const n = await restoreBackup(v.backup, mode);
      await u.reload();
      setMsg(`Importados ${n} registros (${mode === 'merge' ? 'combinados' : 'reemplazando los actuales'}).`);
    } catch (e) { setMsg(`No se pudo leer el archivo: ${e instanceof Error ? e.message : String(e)}`); }
  };
  return (
    <>
      <PageTitle title="Mi estudio" lead="Progreso, favoritos, notas y respaldo. Todo se guarda solo en este dispositivo (IndexedDB)." />
      <div className="grid">
        <div className="card"><div className="small muted">Lecciones</div><strong style={{ fontSize: 24 }}>{done.length}/{lessons.length}</strong></div>
        <div className="card"><div className="small muted">Tarjetas iniciadas</div><strong style={{ fontSize: 24 }}>{started.length}</strong><div className="small muted">{due.length} pendientes</div></div>
        <div className="card"><div className="small muted">Respuestas en test</div><strong style={{ fontSize: 24 }}>{Object.values(u.quiz).reduce((a, s) => a + s.right + s.wrong, 0)}</strong><div className="small muted">{Object.values(u.quiz).reduce((a, s) => a + s.right, 0)} correctas</div></div>
      </div>
      <section className="no-print">
        <h2>Respaldo</h2>
        <Notice>El navegador puede liberar el almacenamiento (sobre todo en iPhone/iPad si no usas la app durante un tiempo, o con poco espacio). Exporta un respaldo periódicamente. Último respaldo: {u.settings.lastBackup ? new Date(u.settings.lastBackup).toLocaleString('es') : 'nunca'}.</Notice>
        <div className="toolbar">
          <button className="btn primary" onClick={() => void exportNow()}><Icon name="download" size={18} />Exportar respaldo (JSON)</button>
          <button className="btn" onClick={() => fileRef.current?.click()}><Icon name="upload" size={18} />Importar respaldo</button>
          <select aria-label="Modo de importación" value={mode} onChange={(e) => setMode(e.target.value as 'merge' | 'replace')} style={{ maxWidth: 260 }}><option value="merge">Combinar con lo actual</option><option value="replace">Reemplazar lo actual</option></select>
          <button className="btn" onClick={() => window.print()}><Icon name="print" size={18} />Imprimir resumen</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden data-testid="import-input" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ''; }} />
        </div>
        {msg && <p role="status" data-testid="import-msg">{msg}</p>}
      </section>
      <h2>Favoritos</h2>
      {Object.keys(u.favorites).length ? <ul className="list">{Object.entries(u.favorites).map(([id, f]) => <li key={id}><a className="row" href={id.startsWith('m:') ? `#/musculo/${id.slice(2)}` : '#/'}><Icon name="star" size={18} filled /><span className="grow">{f.title}</span></a></li>)}</ul> : <Empty>Aún no tienes favoritos. Usa la estrella en una ficha.</Empty>}
      <h2>Notas</h2>
      {Object.keys(u.notes).length ? <div className="stack">{Object.entries(u.notes).map(([id, n]) => <div key={id} className="card"><div className="hstack"><strong>{n.title}</strong><span className="spacer" /><span className="small muted">{new Date(n.updated).toLocaleDateString('es')}</span>{id.startsWith('m:') && <a className="small no-print" href={`#/musculo/${id.slice(2)}`}>Editar</a>}</div><p style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}>{n.text}</p></div>)}</div> : <Empty>Sin notas. Puedes escribir notas en cada ficha.</Empty>}
      <h2>Progreso por tema</h2>
      {Object.keys(u.quiz).length ? <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabla (desplazable horizontalmente)"><table className="t"><thead><tr><th>Tema</th><th>Correctas</th><th>Incorrectas</th><th>Acierto</th></tr></thead><tbody>{Object.entries(u.quiz).map(([t, s]) => <tr key={t}><td>{t}</td><td>{s.right}</td><td>{s.wrong}</td><td>{Math.round((s.right / Math.max(1, s.right + s.wrong)) * 100)} %</td></tr>)}</tbody></table></div> : <Empty>Haz un test para ver tu progreso.</Empty>}
      <h2>Lecciones completadas</h2>
      {done.length ? <ul>{done.map((l) => <li key={l.id}><a href={`#/lecciones/${l.id}`}>{l.title}</a></li>)}</ul> : <Empty>Ninguna todavía.</Empty>}
      <p className="print-only small">MyoLab {APP_VERSION} · {new Date().toLocaleString('es')} · {muscles.length} fichas en la base de datos.</p>
    </>
  );
}
