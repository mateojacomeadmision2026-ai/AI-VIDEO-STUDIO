import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_STRUCTURES, STRUCTURE_BY_ID } from '@/anatomy/registry';
import { structureBounds } from '@/anatomy/model';
import { BodyViewer, layersFromPreset } from '@/graphics/body/BodyViewer';
import { KIND_LABEL, REGION_LABEL, isMuscle, type StructureInfo } from '@/types/content';
import { uid, useUser } from '@/stores/userStore';
import { Badge, Button, Callout, Card, PageHeader, Segmented } from '@/design-system/components';
import { useDocumentTitle } from '@/hooks/useVisit';

type Level = 'facil' | 'medio' | 'dificil';
const POOLS: Record<Level, (s: StructureInfo) => boolean> = {
  facil: (s) => s.kind === 'hueso' || (s.kind === 'musculo' && s.layer === 'musculos-superficiales'),
  medio: (s) => ['musculo', 'hueso', 'ligamento', 'tendon'].includes(s.kind),
  dificil: (s) => s.id !== 'piel',
};

function pick<T>(arr: T[]) { return arr[Math.floor(Math.random() * arr.length)]!; }

export default function IdentifyPage() {
  useDocumentTitle('Identificación anatómica 3D');
  const [level, setLevel] = useState<Level>('facil');
  const pool = useMemo(() => ALL_STRUCTURES.filter(POOLS[level]).filter((s) => structureBounds(s.id)), [level]);
  const [target, setTarget] = useState<StructureInfo>(() => pick(pool));
  const [options, setOptions] = useState<StructureInfo[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [hints, setHints] = useState(0);
  const [round, setRound] = useState({ right: [] as string[], wrong: [] as string[] });
  const addQuiz = useUser((s) => s.addQuiz);
  const history = useUser((s) => s.data.quizzes.filter((q) => q.mode === 'identificacion'));

  const next = useCallback(() => {
    const t = pick(pool);
    const similar = pool.filter((s) => s.id !== t.id && (level === 'facil' ? true : s.kind === t.kind || s.regions.some((r) => t.regions.includes(r))));
    const opts = [t, ...[...similar].sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
    setTarget(t); setOptions(opts); setChosen(null); setHints(0);
  }, [pool, level]);
  useEffect(() => { next(); }, [next]);

  const b = structureBounds(target.id);
  const layers = useMemo(() => {
    const l = layersFromPreset(level === 'facil' ? 'muscular' : 'profundo');
    l[target.layer] = { visible: true, opacity: 1 };
    return l;
  }, [level, target]);
  const answer = (id: string) => {
    if (chosen) return;
    setChosen(id);
    setRound((r) => (id === target.id ? { ...r, right: [...r.right, target.id] } : { ...r, wrong: [...r.wrong, target.id] }));
  };
  const save = () => {
    const total = round.right.length + round.wrong.length;
    if (!total) return;
    addQuiz({ id: uid('id'), at: Date.now(), mode: 'identificacion', subject: `identificacion-${level}`, score: round.right.length, total, right: [], wrong: [], durationSec: 0 });
    setRound({ right: [], wrong: [] });
  };

  return (
    <div>
      <PageHeader eyebrow="Academia" icon="atlas" title="Identificación anatómica 3D" subtitle="Observa la estructura resaltada y elige su nombre. Usa pistas si las necesitas." actions={<Segmented label="Dificultad" value={level} onChange={(l) => { save(); setLevel(l); }} options={[{ id: 'facil', label: 'Fácil' }, { id: 'medio', label: 'Medio' }, { id: 'dificil', label: 'Difícil' }]} />} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="card relative h-[58vh] min-h-[380px] overflow-hidden p-0">
          <BodyViewer key={target.id} label="Estructura a identificar resaltada en el modelo" pose={{ angles: { 'shoulder_l.abd': 8, 'shoulder_r.abd': 8 } }} focus={b ? { target: b.center, distance: Math.max(0.8, b.radius * 4.5), view: target.regions.includes('columna') ? 'posterior' : 'anterior' } : { target: [0, 1, 0], distance: 3, view: 'anterior' }} layers={layers} highlight={{ [target.id]: '#ffc24b' }} isolate={level === 'facil' ? null : undefined} interactive={false} />
          <div className="absolute bottom-3 left-3"><Badge tone="warn">Estructura resaltada en ámbar</Badge></div>
        </div>
        <div className="space-y-3">
          <Card>
            <p className="font-semibold">¿Qué estructura es?</p>
            <div className="mt-3 grid gap-2">
              {options.map((o) => {
                const cls = chosen ? (o.id === target.id ? 'border-ok bg-ok/10' : o.id === chosen ? 'border-danger bg-danger/10' : 'border-line opacity-60') : 'border-line hover:border-line-strong';
                return <button key={o.id} onClick={() => answer(o.id)} className={`min-h-12 rounded-2xl border px-4 text-left text-sm font-medium ${cls}`}>{o.name}</button>;
              })}
            </div>
            {!chosen && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button size="sm" icon="info" disabled={hints >= 3} onClick={() => setHints(hints + 1)}>Pista ({hints}/3)</Button>
                {hints >= 1 && <Badge>{KIND_LABEL[target.kind]}</Badge>}
                {hints >= 2 && <Badge>{REGION_LABEL[target.regions[0]!]}</Badge>}
                {hints >= 3 && isMuscle(target) && <Badge>Inervación: {target.innervation}</Badge>}
              </div>
            )}
            {chosen && (
              <div className="mt-3 space-y-2">
                <Callout tone={chosen === target.id ? 'ok' : 'warn'} title={chosen === target.id ? 'Correcto' : `Era: ${target.name}`}>{target.description}</Callout>
                <div className="flex gap-2"><Button variant="primary" onClick={next}>Siguiente</Button><Link to={`/atlas/${target.id}`}><Button>Abrir ficha</Button></Link></div>
              </div>
            )}
          </Card>
          <Card>
            <p className="text-sm">Ronda actual: <b className="text-ok">{round.right.length}</b> aciertos · <b className="text-danger">{round.wrong.length}</b> fallos</p>
            <Button className="mt-2" size="sm" icon="check" onClick={save} disabled={!round.right.length && !round.wrong.length}>Guardar ronda en mi historial</Button>
            {history.length > 0 && <ul className="mt-3 space-y-1 text-xs text-fg-3">{history.slice(-5).reverse().map((h) => <li key={h.id}>{new Date(h.at).toLocaleDateString('es-419')} · {h.subject.replace('identificacion-', 'nivel ')} · {h.score}/{h.total}</li>)}</ul>}
            {round.wrong.length > 0 && <p className="mt-2 text-xs text-fg-3">Para repasar: {[...new Set(round.wrong)].map((w) => STRUCTURE_BY_ID[w]?.name).join(', ')}</p>}
          </Card>
        </div>
      </div>
    </div>
  );
}
