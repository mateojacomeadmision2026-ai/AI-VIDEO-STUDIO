import { useEffect, useRef, useState } from 'react';
import { useUser } from '../store';
import { LECCIONES, PREGUNTAS, getFicha, GLOSARIO, TEMA_LABEL } from '../content';
import { createBackup, restoreBackup, downloadJSON, BackupError } from '../lib/backup';
import { storageEstimate, requestPersistence } from '../lib/db';
import { buildDeck } from '../lib/deck';
import { topicStats, dueCount } from '../lib/tutor';
import { Icon } from '../components/Icon';
import { Progress } from '../components/Common';

function itemLabel(key: string): { label: string; href: string } {
  const [k, id] = key.split(':');
  if (k === 'ficha') return { label: getFicha(id)?.nombre ?? id, href: `#/ficha/${id}` };
  if (k === 'leccion') return { label: LECCIONES.find((l) => l.id === id)?.titulo ?? id, href: `#/leccion/${id}` };
  if (k === 'glosario') return { label: GLOSARIO.find((g) => g.id === id)?.termino ?? id, href: `#/glosario?t=${id}` };
  return { label: key, href: '#/' };
}

export function ProgressPage() {
  const user = useUser();
  const { favorites, notes, progress, srs, attempts, settings, setSettings, reload, toast, resetAll } = user;
  const fileRef = useRef<HTMLInputElement>(null);
  const [est, setEst] = useState<Awaited<ReturnType<typeof storageEstimate>>>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  useEffect(() => { void storageEstimate().then(setEst); }, []);

  const lessonsDone = LECCIONES.filter((l) => progress[l.id]?.done).length;
  const deck = buildDeck();
  const learned = deck.filter((c) => srs[c.id]?.reps > 0).length;
  const answered = PREGUNTAS.filter((q) => attempts[q.id]).length;
  const stats = topicStats(attempts);

  const doExport = async () => {
    const b = await createBackup(__APP_VERSION__);
    downloadJSON(b, `pulmolab-copia-${new Date().toISOString().slice(0, 10)}.json`);
    await setSettings({ lastBackup: Date.now() });
    toast('Copia de seguridad exportada');
  };
  const doImport = async (file: File) => {
    setImportMsg(null);
    try {
      const text = await file.text();
      const r = await restoreBackup(JSON.parse(text));
      await reload();
      setImportMsg(`Importación completada: ${r.counts.notes} notas, ${r.counts.favorites} favoritos, ${r.counts.progress} registros de progreso, ${r.counts.srs} tarjetas.`);
    } catch (e) {
      setImportMsg(`No se pudo importar: ${e instanceof BackupError || e instanceof SyntaxError ? e.message : 'archivo no válido'}. No se ha modificado ningún dato.`);
    }
  };

  return (
    <div className="stack">
      <div className="grid">
        <div className="card"><div className="kpi">{lessonsDone}/{LECCIONES.length}</div><div className="muted small">Lecciones completadas</div></div>
        <div className="card"><div className="kpi">{learned}/{deck.length}</div><div className="muted small">Flashcards aprendidas · {dueCount(srs)} pendientes</div></div>
        <div className="card"><div className="kpi">{answered}/{PREGUNTAS.length}</div><div className="muted small">Preguntas respondidas</div></div>
        <div className="card"><div className="kpi">{Object.keys(notes).length}</div><div className="muted small">Notas · {Object.keys(favorites).length} favoritos</div></div>
      </div>
      <div className="card stack">
        <h2>Aciertos por tema</h2>
        {(Object.keys(stats) as (keyof typeof stats)[]).map((t) => {
          const s = stats[t]; const tot = s.correct + s.wrong;
          return <Progress key={t} value={tot ? s.correct / tot : 0} label={`${TEMA_LABEL[t]} (${tot} respuestas)`} />;
        })}
      </div>
      <div className="grid-2">
        <div className="card">
          <h2>Favoritos</h2>
          {Object.keys(favorites).length === 0 ? <p className="muted">Aún no tienes favoritos. Usa la estrella en fichas, lecciones o el glosario.</p> : (
            <ul className="list">{Object.keys(favorites).sort((a, b) => favorites[b] - favorites[a]).map((k) => { const x = itemLabel(k); return <li key={k}><a className="list-link" href={x.href}><span className="t">{x.label}</span><span className="chev"><Icon name="chevron" /></span></a></li>; })}</ul>
          )}
        </div>
        <div className="card">
          <h2>Notas</h2>
          {Object.keys(notes).length === 0 ? <p className="muted">Aún no tienes notas.</p> : (
            <ul className="list">{Object.entries(notes).map(([k, v]) => { const x = itemLabel(k); return <li key={k}><a className="list-link" href={x.href}><div><div className="t">{x.label}</div><div className="s">{v.slice(0, 90)}{v.length > 90 ? '…' : ''}</div></div></a></li>; })}</ul>
          )}
        </div>
      </div>
      <div className="card stack">
        <h2>Copia de seguridad</h2>
        <p className="small">Tus datos están solo en este navegador. Safari (iPhone/iPad) y otros navegadores pueden borrar el almacenamiento de webs poco usadas o si falta espacio. Exporta una copia periódicamente y guárdala en Archivos, iCloud Drive, OneDrive, etc.</p>
        <p className="small muted">Última copia: {settings.lastBackup ? new Date(settings.lastBackup).toLocaleString('es') : 'nunca'}.{' '}
          {est && <>Uso de almacenamiento: {(est.usage / 1024 / 1024).toFixed(1)} MB de {(est.quota / 1024 / 1024).toFixed(0)} MB disponibles. Almacenamiento persistente: {est.persisted === null ? 'desconocido' : est.persisted ? 'concedido' : 'no concedido'}.</>}</p>
        <div className="row">
          <button className="btn" onClick={doExport}><Icon name="download" /> Exportar progreso y notas</button>
          <button className="btn secondary" onClick={() => fileRef.current?.click()}><Icon name="upload" /> Importar copia</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" data-testid="import-input" aria-label="Archivo de copia de seguridad"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void doImport(f); e.target.value = ''; }} />
          <a className="btn secondary" href="#/imprimir"><Icon name="print" /> Informe imprimible</a>
          <button className="btn ghost" onClick={async () => { const r = await requestPersistence(); toast(r ? 'Almacenamiento persistente concedido' : 'El navegador no concedió almacenamiento persistente'); setEst(await storageEstimate()); }}>Solicitar almacenamiento persistente</button>
        </div>
        {importMsg && <p role="status" className="notice info">{importMsg}</p>}
        <p className="small muted">La importación sustituye todos los datos actuales por los del archivo tras validarlo.</p>
      </div>
      <div className="card">
        <h2>Borrar datos</h2>
        <p className="small">Elimina progreso, notas, favoritos, tarjetas y ajustes de este dispositivo. Exporta antes una copia si quieres conservarlos.</p>
        <button className="btn danger" onClick={async () => { if (confirm('¿Borrar todos tus datos de PulmoLab en este dispositivo?')) { await resetAll(); toast('Datos borrados'); } }}>Borrar todos mis datos</button>
      </div>
    </div>
  );
}

export function PrintPage() {
  const { favorites, notes, progress, attempts } = useUser();
  const stats = topicStats(attempts);
  return (
    <div className="stack">
      <div className="row no-print"><button className="btn" onClick={() => window.print()}><Icon name="print" /> Imprimir o guardar como PDF</button><a className="btn secondary" href="#/progreso">Volver</a></div>
      <div className="card">
        <h2>PulmoLab — informe de estudio</h2>
        <p className="small muted">Generado el {new Date().toLocaleString('es')} · versión {__APP_VERSION__}. Documento educativo; no es un informe clínico.</p>
        <h3>Lecciones</h3>
        <ul>{LECCIONES.map((l) => <li key={l.id}>{progress[l.id]?.done ? '☑' : '☐'} {l.titulo}</li>)}</ul>
        <h3>Aciertos por tema</h3>
        <ul>{(Object.keys(stats) as (keyof typeof stats)[]).map((t) => <li key={t}>{TEMA_LABEL[t]}: {stats[t].correct} aciertos, {stats[t].wrong} fallos</li>)}</ul>
        <h3>Favoritos</h3>
        <ul>{Object.keys(favorites).map((k) => <li key={k}>{itemLabel(k).label}</li>)}{!Object.keys(favorites).length && <li>—</li>}</ul>
        <h3>Notas</h3>
        {Object.entries(notes).map(([k, v]) => <div key={k} style={{ marginBottom: 12 }}><strong>{itemLabel(k).label}</strong><p style={{ whiteSpace: 'pre-wrap' }}>{v}</p></div>)}
        {!Object.keys(notes).length && <p>—</p>}
      </div>
    </div>
  );
}
