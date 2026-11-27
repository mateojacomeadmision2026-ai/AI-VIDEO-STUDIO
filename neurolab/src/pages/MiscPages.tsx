import { useEffect, useMemo, useRef, useState } from 'react';
import { allFlashcards, cases, cranialNerves, fichaById, fichas, glossary, lessons, plexuses, quiz, sources, spinalNerves, tracts, tutorEntries } from '../lib/content';
import { LABS } from '../lib/labs';
import { search, type ResultType } from '../lib/search';
import { advise, answer } from '../lib/tutor';
import { useStore } from '../hooks/useStore';
import { del, requestPersistence, storageInfo, usingMemoryFallback, type Favorite, type Note, type ProgressRec } from '../lib/db';
import type { SrsState } from '../lib/srs';
import { downloadJson, exportBackup, importBackup, BackupError } from '../lib/backup';
import { Empty, PageHead, useToast } from '../components/common';
import { Icon } from '../components/Icon';
import { useSettings } from '../lib/settings';
import coverage from '../data/coverage.json';

const TYPE_LABEL: Record<ResultType, string> = { ficha: 'Ficha', leccion: 'Lección', glosario: 'Glosario', laboratorio: 'Laboratorio', tutor: 'Tutor', caso: 'Caso' };

export function HomePage() {
  const { items: progress } = useStore<ProgressRec>('progress');
  const { items: srs } = useStore<SrsState>('srs');
  const due = srs.filter((s) => s.due <= Date.now()).length;
  const advice = advise(progress, due);
  const doneLessons = progress.filter((p) => p.kind === 'lesson' && p.done).length;
  const tiles = [
    { to: '#/atlas', icon: 'atlas', title: 'Atlas 2D', sub: 'Cortes y vistas por capas' },
    { to: '#/atlas3d', icon: 'cube', title: 'Atlas 3D', sub: 'Modelo esquemático rotable' },
    { to: '#/lecciones', icon: 'book', title: 'Lecciones', sub: `${lessons.length} lecciones` },
    { to: '#/labs', icon: 'flask', title: 'Laboratorios', sub: `${LABS.length} simulaciones` },
    { to: '#/fichas', icon: 'list', title: 'Fichas', sub: `${fichas.length} estructuras` },
    { to: '#/flashcards', icon: 'cards', title: 'Flashcards', sub: due ? `${due} pendientes` : 'Repetición espaciada' },
    { to: '#/quiz', icon: 'quiz', title: 'Preguntas', sub: `${quiz.length} con explicación` },
    { to: '#/casos', icon: 'case', title: 'Casos', sub: `${cases.length} casos educativos` },
  ];
  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1>NeuroLab</h1>
        <p className="muted">Neuroanatomía y neurofisiología, de nivel básico a universitario. Funciona sin conexión.</p>
      </div>
      <div className="grid tight" style={{ marginBottom: 16 }}>
        {tiles.map((t) => (
          <a key={t.to} href={t.to} className="card tile">
            <span className="tile-icon"><Icon name={t.icon} /></span>
            <span className="tile-title">{t.title}</span>
            <span className="tile-sub">{t.sub}</span>
          </a>
        ))}
      </div>
      <div className="split">
        <div className="card">
          <h2>Para hoy</h2>
          <ul className="list">
            {advice.map((a) => (
              <li key={a.id}><a href={a.to}><div className="li-main"><div className="li-title">{a.label}</div><div className="li-sub" style={{ whiteSpace: 'normal' }}>{a.text}</div></div><Icon name="chevron" /></a></li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2>Temario</h2>
          <ul className="list">
            <li><a href="#/central">Sistema central</a></li>
            <li><a href="#/periferico">Sistema periférico (12 pares craneales, 31 espinales, plexos)</a></li>
            <li><a href="#/autonomo">Sistema autónomo</a></li>
            <li><a href="#/proteccion">Protección, LCR y vascularización</a></li>
            <li><a href="#/vias">Vías y decusaciones</a></li>
            <li><a href="#/sentidos">Sentidos</a></li>
            <li><a href="#/micro">Microanatomía, fisiología y clínica</a></li>
          </ul>
          <p className="tiny">Lecciones completadas: {doneLessons}/{lessons.length}</p>
        </div>
      </div>
      <p className="tiny" style={{ marginTop: 16 }}>Contenido educativo en borrador, pendiente de revisión experta. No es una herramienta clínica ni diagnóstica.</p>
    </div>
  );
}

export function SearchPage({ q: initial }: { q: string }) {
  const [q, setQ] = useState(initial);
  useEffect(() => setQ(initial), [initial]);
  const results = useMemo(() => search(q, 60), [q]);
  return (
    <div>
      <PageHead title="Buscar" />
      <input type="search" autoFocus aria-label="Buscar en NeuroLab" placeholder="Ej.: nervio facial, decusación, LCR, C6…" value={q} onChange={(e) => { setQ(e.target.value); history.replaceState(null, '', '#/buscar?q=' + encodeURIComponent(e.target.value)); }} style={{ marginBottom: 12 }} />
      <p className="tiny" aria-live="polite">{q ? `${results.length} resultados` : 'Escribe para buscar en fichas, lecciones, glosario, laboratorios, casos y tutor.'}</p>
      {results.length ? (
        <div className="card">
          <ul className="list" data-testid="search-results">
            {results.map((r) => (
              <li key={r.doc.type + r.doc.id}>
                <a href={r.doc.to}>
                  <span className="chip">{TYPE_LABEL[r.doc.type]}</span>
                  <div className="li-main"><div className="li-title">{r.doc.title}</div><div className="li-sub">{r.doc.subtitle}</div></div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function TutorPage({ id }: { id?: string }) {
  const [q, setQ] = useState('');
  const [asked, setAsked] = useState<string | null>(null);
  const { items: progress } = useStore<ProgressRec>('progress');
  const { items: srs } = useStore<SrsState>('srs');
  const preset = id ? tutorEntries.find((e) => e.id === id) : undefined;
  const res = asked ? answer(asked) : null;
  const entry = preset && !asked ? preset : res?.entry;
  const advice = advise(progress, srs.filter((s) => s.due <= Date.now()).length);
  return (
    <div>
      <PageHead title="Tutor offline" sub="Respuestas preescritas, búsqueda local y recomendaciones según tu progreso. No es un chatbot ni usa IA." />
      <form className="row" onSubmit={(e) => { e.preventDefault(); setAsked(q); }} style={{ marginBottom: 12 }}>
        <input type="text" aria-label="Tu pregunta" placeholder="Ej.: ¿por qué la lesión medular da pérdida de dolor contralateral?" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, minWidth: 220 }} />
        <button className="btn primary" type="submit">Preguntar</button>
      </form>
      <div className="split">
        <div className="stack">
          {asked && !entry ? <div className="card"><p>No tengo una respuesta preescrita para «{asked}». Revisa estos contenidos relacionados o reformula con términos clave.</p></div> : null}
          {entry ? (
            <div className="card fade-in" data-testid="tutor-answer">
              <h2>{entry.q}</h2>
              <p>{entry.answer}</p>
              <div className="row">{entry.links?.map((l) => <a key={l.to} className="btn small" href={l.to}>{l.label}</a>)}</div>
            </div>
          ) : null}
          {res?.related.length ? (
            <div className="card">
              <h3>Contenido relacionado</h3>
              <ul className="list">{res.related.map((r) => <li key={r.to}><a href={r.to}><span className="chip">{TYPE_LABEL[r.type as ResultType]}</span> {r.title}</a></li>)}</ul>
            </div>
          ) : null}
          <div className="card">
            <h3>Preguntas frecuentes</h3>
            <ul className="list">
              {tutorEntries.map((e) => <li key={e.id}><a href={`#/tutor?id=${e.id}`} onClick={() => setAsked(null)}>{e.q}</a></li>)}
            </ul>
          </div>
        </div>
        <div className="card sticky">
          <h3>Recomendaciones</h3>
          <ul className="list">{advice.map((a) => <li key={a.id}><a href={a.to}><div className="li-main"><div className="li-title">{a.label}</div><div className="li-sub" style={{ whiteSpace: 'normal' }}>{a.text}</div></div></a></li>)}</ul>
        </div>
      </div>
    </div>
  );
}

export function NotesPage() {
  const { items, loaded } = useStore<Note>('notes');
  const sorted = [...items].sort((a, b) => b.updatedAt - a.updatedAt);
  return (
    <div>
      <PageHead title="Notas" sub="Tus notas se guardan solo en este dispositivo." >
        <a className="btn small" href="#/imprimir">Exportar imprimible</a>
      </PageHead>
      {loaded && !sorted.length ? <Empty>Aún no tienes notas. Escríbelas desde cualquier ficha, lección o laboratorio.</Empty> : null}
      <div className="stack">
        {sorted.map((n) => (
          <div key={n.id} className="card" data-testid="note-item">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>{n.target && fichaById.has(n.target) ? <a href={`#/ficha/${n.target}`}>{n.targetTitle}</a> : n.targetTitle}</h3>
              <button className="btn small danger" onClick={() => del('notes', n.id)}>Eliminar</button>
            </div>
            <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{n.text}</p>
            <span className="tiny">{new Date(n.updatedAt).toLocaleString('es')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FavoritesPage() {
  const { items, loaded } = useStore<Favorite>('favorites');
  return (
    <div>
      <PageHead title="Favoritos" />
      {loaded && !items.length ? <Empty>No tienes favoritos. Usa el botón «Favorito» en fichas y lecciones.</Empty> : null}
      {items.length ? (
        <div className="card">
          <ul className="list" data-testid="favorites">
            {items.map((f) => (
              <li key={f.id} className="row" style={{ flexWrap: 'nowrap' }}>
                <a href={f.to} style={{ flex: 1 }}>{f.title}</a>
                <button className="btn small danger" onClick={() => del('favorites', f.id)} aria-label={`Quitar ${f.title} de favoritos`}>Quitar</button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function ProgressPage() {
  const { items } = useStore<ProgressRec>('progress');
  const { items: srs } = useStore<SrsState>('srs');
  const lessonsDone = items.filter((p) => p.kind === 'lesson' && p.done).length;
  const quizRecs = items.filter((p) => p.kind === 'quiz');
  const correct = quizRecs.reduce((a, p) => a + (p.correct ?? 0), 0);
  const wrong = quizRecs.reduce((a, p) => a + (p.wrong ?? 0), 0);
  const labs = items.filter((p) => p.kind === 'lab').length;
  const casesDone = items.filter((p) => p.kind === 'case' && p.done).length;
  const mature = srs.filter((s) => s.interval >= 21).length;
  const rows: [string, number, number][] = [
    ['Lecciones completadas', lessonsDone, lessons.length],
    ['Preguntas respondidas (distintas)', quizRecs.length, quiz.length],
    ['Laboratorios visitados', labs, LABS.length],
    ['Casos resueltos', casesDone, cases.length],
    ['Flashcards estudiadas', srs.length, allFlashcards.length],
  ];
  return (
    <div>
      <PageHead title="Progreso">
        <a className="btn small" href="#/imprimir">Informe imprimible</a>
        <a className="btn small" href="#/ajustes">Copia de seguridad</a>
      </PageHead>
      <div className="card stack">
        {rows.map(([label, v, max]) => (
          <div key={label}>
            <div className="row" style={{ justifyContent: 'space-between' }}><span>{label}</span><strong>{v}/{max}</strong></div>
            <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={v}><span style={{ width: `${max ? (v / max) * 100 : 0}%` }} /></div>
          </div>
        ))}
        <p>Acierto global en preguntas: <strong>{correct + wrong ? Math.round((correct / (correct + wrong)) * 100) : 0} %</strong> ({correct} aciertos, {wrong} errores). Flashcards maduras (intervalo ≥ 21 días): {mature}.</p>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { settings, update } = useSettings();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [info, setInfo] = useState<{ persisted: boolean | null; usage?: number; quota?: number } | null>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [status, setStatus] = useState<string>('');
  useEffect(() => { void storageInfo().then(setInfo); }, []);
  const doExport = async () => {
    const b = await exportBackup(__APP_VERSION__);
    downloadJson(b, `neurolab-copia-${new Date().toISOString().slice(0, 10)}.json`);
    setStatus('Copia exportada.');
  };
  const doImport = async (file: File) => {
    try {
      const raw = JSON.parse(await file.text());
      const s = await importBackup(raw, mode);
      setStatus(`Importado: ${s.counts.notes} notas, ${s.counts.favorites} favoritos, ${s.counts.progress} registros de progreso, ${s.counts.srs} flashcards.`);
      toast('Copia importada');
    } catch (e) {
      setStatus(e instanceof BackupError ? e.message : 'El archivo no es un JSON válido.');
    }
  };
  const mb = (n?: number) => (n === undefined ? '—' : (n / 1024 / 1024).toFixed(1) + ' MB');
  return (
    <div>
      <PageHead title="Ajustes" sub={`NeuroLab versión ${__APP_VERSION__}`} />
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
        <section className="card stack">
          <h2>Apariencia</h2>
          <label className="field">Tema
            <select value={settings.theme} onChange={(e) => update({ theme: e.target.value as typeof settings.theme })} data-testid="theme-select">
              <option value="sistema">Según el sistema</option><option value="claro">Claro</option><option value="oscuro">Oscuro</option>
            </select>
          </label>
          <label className="field">Tamaño de texto
            <select value={settings.textSize} onChange={(e) => update({ textSize: e.target.value as typeof settings.textSize })}>
              <option value="normal">Normal</option><option value="grande">Grande</option>
            </select>
          </label>
          <label className="field">Animaciones
            <select value={settings.motion} onChange={(e) => update({ motion: e.target.value as typeof settings.motion })}>
              <option value="sistema">Según el sistema</option><option value="reducida">Reducidas</option>
            </select>
          </label>
          <label className="field">Nivel preferido en lecciones
            <select value={settings.level} onChange={(e) => update({ level: e.target.value as typeof settings.level })}>
              <option value="todos">Todos</option><option value="basico">Básico</option><option value="intermedio">Intermedio</option><option value="universitario">Universitario</option>
            </select>
          </label>
        </section>
        <section className="card stack">
          <h2>Rendimiento</h2>
          <label className="switch"><input type="checkbox" checked={settings.lite2d} onChange={(e) => update({ lite2d: e.target.checked })} data-testid="lite2d" /> Modo 2D ligero (no carga el visor 3D)</label>
          <label className="field">Detalle del modelo 3D
            <select value={settings.detail} onChange={(e) => update({ detail: e.target.value as typeof settings.detail })}>
              <option value="auto">Automático según el dispositivo</option><option value="baja">Bajo (rápido)</option><option value="alta">Alto</option>
            </select>
          </label>
        </section>
        <section className="card stack">
          <h2>Copia de seguridad</h2>
          <p className="tiny">El navegador puede borrar los datos locales si falta espacio o si no usas la app en mucho tiempo (especialmente en iPhone/iPad). Exporta una copia periódicamente.</p>
          <button className="btn primary" onClick={doExport}><Icon name="download" size={18} /> Exportar progreso y notas</button>
          <div className="seg" role="group" aria-label="Modo de importación">
            <button aria-pressed={mode === 'merge'} onClick={() => setMode('merge')}>Combinar</button>
            <button aria-pressed={mode === 'replace'} onClick={() => setMode('replace')}>Reemplazar</button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" className="visually-hidden" aria-label="Archivo de copia de seguridad" data-testid="import-file" onChange={(e) => { const f = e.target.files?.[0]; if (f) void doImport(f); e.target.value = ''; }} />
          <button className="btn" onClick={() => fileRef.current?.click()}><Icon name="upload" size={18} /> Importar copia</button>
          {status ? <p aria-live="polite" data-testid="backup-status">{status}</p> : null}
        </section>
        <section className="card stack">
          <h2>Almacenamiento y sin conexión</h2>
          {usingMemoryFallback ? <div className="notice bad"><span>IndexedDB no está disponible: los datos solo duran mientras la pestaña esté abierta.</span></div> : null}
          <p>Almacenamiento persistente: <strong>{info?.persisted === null || info === null ? 'desconocido' : info.persisted ? 'concedido' : 'no concedido'}</strong></p>
          <p className="tiny">Uso: {mb(info?.usage)} de {mb(info?.quota)} disponibles.</p>
          <button className="btn" onClick={async () => { const r = await requestPersistence(); setInfo(await storageInfo()); toast(r ? 'Almacenamiento persistente concedido' : 'El navegador no concedió persistencia'); }}>Solicitar almacenamiento persistente</button>
          <h3>Instalar</h3>
          <p className="tiny"><strong>iPhone/iPad (Safari):</strong> Compartir → «Añadir a pantalla de inicio». <strong>Windows (Edge/Chrome):</strong> icono «Instalar aplicación» en la barra de direcciones. La primera carga requiere conexión; después funciona en modo avión.</p>
        </section>
      </div>
    </div>
  );
}

export function SourcesPage() {
  return (
    <div>
      <PageHead title="Fuentes y licencias" sub="Estado de cada recurso consultado o previsto. No se ha importado contenido de terceros." />
      <div className="stack">
        {sources.map((s) => (
          <div key={s.id} className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>{s.title}</h3>
              <span className={`chip ${s.licenseStatus === 'verificada' ? 'ok' : s.licenseStatus === 'restringida' ? 'bad' : 'warn'}`}>{s.licenseStatus}</span>
            </div>
            <p className="tiny">{s.author}{s.url ? <> · <span>{s.url}</span></> : null}</p>
            <p><strong>Licencia:</strong> {s.license}</p>
            <p><strong>Uso en NeuroLab:</strong> {s.use} {s.imported ? '' : <span className="chip">No importado</span>}</p>
            <p className="tiny">{s.notes}</p>
          </div>
        ))}
        <div className="card">
          <h3>Software de terceros incluido</h3>
          <p className="tiny">React y React DOM (MIT), Three.js (MIT), @react-three/fiber (MIT), idb (ISC), Workbox (MIT). Se sirven desde la propia app, sin CDN.</p>
        </div>
      </div>
    </div>
  );
}

interface CovItem { area: string; item: string; expected: number | string; implemented: number | string; verified: string; pending: string }

export function CoveragePage() {
  const live: Record<string, number> = {
    fichas: fichas.length, pares: cranialNerves.length, espinales: spinalNerves.length, plexos: plexuses.length, vias: tracts.length,
    lecciones: lessons.length, preguntas: quiz.length, flashcards: allFlashcards.length, casos: cases.length, glosario: glossary.length, laboratorios: LABS.length, tutor: tutorEntries.length,
  };
  return (
    <div>
      <PageHead title="Inventario de cobertura" sub="Esperado · implementado · verificado (por pruebas automáticas) · pendiente." />
      <div className="row" style={{ marginBottom: 12 }}>{Object.entries(live).map(([k, v]) => <span key={k} className="chip accent">{k}: {v}</span>)}</div>
      <div className="card table-wrap">
        <table className="data">
          <thead><tr><th>Área</th><th>Elemento</th><th>Esperado</th><th>Implementado</th><th>Verificado</th><th>Pendiente</th></tr></thead>
          <tbody>
            {(coverage as CovItem[]).map((c, i) => (
              <tr key={i}><td>{c.area}</td><td>{c.item}</td><td>{c.expected}</td><td>{c.implemented}</td><td>{c.verified}</td><td>{c.pending}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PrintPage() {
  const { items: notes } = useStore<Note>('notes');
  const { items: favs } = useStore<Favorite>('favorites');
  const { items: progress } = useStore<ProgressRec>('progress');
  const [withFichas, setWithFichas] = useState(true);
  const favFichas = favs.map((f) => fichaById.get(f.id)).filter(Boolean);
  return (
    <div>
      <PageHead title="Exportación imprimible" sub={`Generado el ${new Date().toLocaleString('es')}`}>
        <label className="switch"><input type="checkbox" checked={withFichas} onChange={(e) => setWithFichas(e.target.checked)} /> Incluir fichas favoritas</label>
        <button className="btn primary" onClick={() => window.print()}><Icon name="print" size={18} /> Imprimir / Guardar PDF</button>
      </PageHead>
      <section className="card">
        <h2>Progreso</h2>
        <p>Lecciones completadas: {progress.filter((p) => p.kind === 'lesson' && p.done).length}/{lessons.length}. Preguntas respondidas: {progress.filter((p) => p.kind === 'quiz').length}. Casos resueltos: {progress.filter((p) => p.kind === 'case').length}.</p>
      </section>
      <section className="card">
        <h2>Notas ({notes.length})</h2>
        {notes.map((n) => <div key={n.id} style={{ marginBottom: 10 }}><strong>{n.targetTitle}</strong><p style={{ whiteSpace: 'pre-wrap' }}>{n.text}</p></div>)}
      </section>
      <section className="card">
        <h2>Favoritos ({favs.length})</h2>
        <ul>{favs.map((f) => <li key={f.id}>{f.title}</li>)}</ul>
      </section>
      {withFichas
        ? favFichas.map((f) => (
            <section key={f!.id} className="card">
              <h2>{f!.nameEs}</h2>
              {f!.nameLa ? <p><em>{f!.nameLa}</em></p> : null}
              <p>{f!.description}</p>
              {f!.function ? <p><strong>Función:</strong> {f!.function}</p> : null}
              {f!.clinical ? <p><strong>Clínica:</strong> {f!.clinical}</p> : null}
            </section>
          ))
        : null}
      <p className="tiny">NeuroLab · contenido educativo en borrador, sin validación clínica.</p>
    </div>
  );
}
