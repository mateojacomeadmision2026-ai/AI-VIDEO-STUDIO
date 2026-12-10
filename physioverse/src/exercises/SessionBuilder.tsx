import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EXERCISES, EXERCISE_BY_ID } from '@/data/exercises';
import { REGION_LABEL } from '@/types/content';
import { uid, useUser, type SessionPlan } from '@/stores/userStore';
import { Button, Callout, Card, EmptyState, IconButton } from '@/design-system/components';
import { downloadText, formatDate } from '@/utils/text';

function blank(): SessionPlan {
  return { id: uid('ses'), title: 'Nueva sesión educativa', goal: '', region: '', createdAt: Date.now(), updatedAt: Date.now(), items: [], notes: '' };
}

/** Vista imprimible: el navegador permite "Guardar como PDF" sin dependencias externas. */
function PrintView({ s }: { s: SessionPlan }) {
  return (
    <div className="print-only" aria-hidden="true">
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>{s.title}</h1>
      <p>Objetivo: {s.goal || '—'} · Región: {s.region ? REGION_LABEL[s.region as keyof typeof REGION_LABEL] ?? s.region : '—'}</p>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12, fontSize: 12 }}>
        <thead><tr>{['#', 'Ejercicio', 'Series', 'Repeticiones', 'Descanso', 'Observaciones'].map((h) => <th key={h} style={{ border: '1px solid #999', padding: 4, textAlign: 'left' }}>{h}</th>)}</tr></thead>
        <tbody>{s.items.map((it, i) => <tr key={i}>{[i + 1, EXERCISE_BY_ID[it.exerciseId]?.name, it.sets, it.reps, `${it.restSec} s`, it.notes].map((c, j) => <td key={j} style={{ border: '1px solid #999', padding: 4 }}>{c}</td>)}</tr>)}</tbody>
      </table>
      {s.notes && <p style={{ marginTop: 10 }}>Notas: {s.notes}</p>}
      <p style={{ marginTop: 16, fontSize: 10 }}>Documento educativo generado con PHYSIOVERSE Ω. Los parámetros son ejemplos o los define un profesional tras una valoración; no es una prescripción individualizada.</p>
    </div>
  );
}

export function SessionBuilder() {
  const sessions = useUser((s) => s.data.sessions);
  const save = useUser((s) => s.saveSession);
  const del = useUser((s) => s.deleteSession);
  const [editing, setEditing] = useState<SessionPlan | null>(null);
  const [printing, setPrinting] = useState<SessionPlan | null>(null);
  const [add, setAdd] = useState(EXERCISES[0]!.id);

  const print = (s: SessionPlan) => {
    setPrinting(s);
    setTimeout(() => { window.print(); setPrinting(null); }, 50);
  };

  if (editing) {
    const s = editing;
    const upd = (p: Partial<SessionPlan>) => setEditing({ ...s, ...p });
    const updItem = (i: number, p: Partial<SessionPlan['items'][number]>) => upd({ items: s.items.map((it, j) => (j === i ? { ...it, ...p } : it)) });
    const move = (i: number, d: number) => { const items = [...s.items]; const [x] = items.splice(i, 1); items.splice(i + d, 0, x!); upd({ items }); };
    return (
      <div className="space-y-4">
        <Card className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm sm:col-span-3">Título<input className="field mt-1 w-full" value={s.title} onChange={(e) => upd({ title: e.target.value })} /></label>
          <label className="text-sm sm:col-span-2">Objetivo de la sesión<input className="field mt-1 w-full" value={s.goal} onChange={(e) => upd({ goal: e.target.value })} placeholder="Ej.: fuerza de miembros inferiores" /></label>
          <label className="text-sm">Región corporal<select className="field mt-1 w-full" value={s.region} onChange={(e) => upd({ region: e.target.value })}><option value="">—</option>{Object.entries(REGION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </Card>
        <Card>
          <div className="mb-3 flex flex-wrap items-end gap-2">
            <label className="flex-1 text-sm">Añadir ejercicio<select className="field mt-1 w-full" value={add} onChange={(e) => setAdd(e.target.value)}>{EXERCISES.filter((e) => !s.region || e.regions.includes(s.region as never)).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
            <Button icon="plus" onClick={() => upd({ items: [...s.items, { exerciseId: add, sets: 2, reps: '10', restSec: 60, notes: '' }] })}>Añadir</Button>
          </div>
          {!s.items.length && <p className="text-sm text-fg-3">Aún no hay ejercicios.</p>}
          <ol className="space-y-2">
            {s.items.map((it, i) => (
              <li key={i} className="rounded-2xl border border-line p-3">
                <div className="flex items-center gap-2">
                  <span className="tabular text-sm font-bold text-accent">{i + 1}</span>
                  <Link to={`/ejercicios/${it.exerciseId}`} className="flex-1 font-medium hover:underline">{EXERCISE_BY_ID[it.exerciseId]?.name}</Link>
                  <IconButton icon="chevronDown" label="Bajar" disabled={i === s.items.length - 1} onClick={() => move(i, 1)} className="rotate-0" />
                  <IconButton icon="chevronLeft" label="Subir" disabled={i === 0} onClick={() => move(i, -1)} className="rotate-90" />
                  <IconButton icon="trash" label="Quitar" onClick={() => upd({ items: s.items.filter((_, j) => j !== i) })} />
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <label className="text-xs text-fg-3">Series<input type="number" min={1} max={20} className="field mt-1 w-full" value={it.sets} onChange={(e) => updItem(i, { sets: Number(e.target.value) })} /></label>
                  <label className="text-xs text-fg-3">Repeticiones / tiempo<input className="field mt-1 w-full" value={it.reps} onChange={(e) => updItem(i, { reps: e.target.value })} /></label>
                  <label className="text-xs text-fg-3">Descanso (s)<input type="number" min={0} max={900} className="field mt-1 w-full" value={it.restSec} onChange={(e) => updItem(i, { restSec: Number(e.target.value) })} /></label>
                  <label className="text-xs text-fg-3">Observaciones<input className="field mt-1 w-full" value={it.notes} onChange={(e) => updItem(i, { notes: e.target.value })} /></label>
                </div>
              </li>
            ))}
          </ol>
          <label className="mt-3 block text-sm">Notas generales<textarea className="field mt-1 w-full" rows={3} value={s.notes} onChange={(e) => upd({ notes: e.target.value })} /></label>
        </Card>
        <Callout tone="warn">Las series, repeticiones y descansos son ejemplos educativos o parámetros definidos por un profesional. Esta herramienta no genera prescripciones personalizadas.</Callout>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" icon="check" onClick={() => { save(s); setEditing(null); }}>Guardar</Button>
          <Button onClick={() => setEditing(null)}>Cancelar</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {printing && <PrintView s={printing} />}
      <div className="no-print flex flex-wrap gap-2">
        <Button variant="primary" icon="plus" onClick={() => setEditing(blank())}>Nueva sesión</Button>
      </div>
      {!sessions.length && <EmptyState title="No hay sesiones guardadas" body="Crea una sesión de ejemplo con objetivo, región y ejercicios ordenados. Se guarda solo en este dispositivo." />}
      <div className="no-print grid gap-3 md:grid-cols-2">
        {sessions.map((s) => (
          <Card key={s.id}>
            <p className="font-semibold">{s.title}</p>
            <p className="text-xs text-fg-3">{s.items.length} ejercicios · actualizada {formatDate(s.updatedAt)}</p>
            {s.goal && <p className="mt-1 text-sm text-fg-2">Objetivo: {s.goal}</p>}
            <ol className="mt-2 list-decimal pl-5 text-sm text-fg-2">{s.items.slice(0, 5).map((it, i) => <li key={i}>{EXERCISE_BY_ID[it.exerciseId]?.name} — {it.sets}×{it.reps}</li>)}</ol>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Button size="sm" icon="settings" onClick={() => setEditing(s)}>Editar</Button>
              <Button size="sm" icon="copy" onClick={() => save({ ...s, id: uid('ses'), title: `${s.title} (copia)`, createdAt: Date.now() })}>Duplicar</Button>
              <Button size="sm" icon="printer" onClick={() => print(s)}>PDF</Button>
              <Button size="sm" icon="download" onClick={() => downloadText(`${s.title}.json`, JSON.stringify(s, null, 2))}>JSON</Button>
              <Button size="sm" variant="danger" icon="trash" onClick={() => { if (confirm(`¿Eliminar «${s.title}»?`)) del(s.id); }}>Eliminar</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
