import { useEffect } from 'react';
import { LABS } from '../lib/labs';
import { LEVEL_LABEL } from '../lib/content';
import { Empty, NoteBox, PageHead } from '../components/common';
import { Icon } from '../components/Icon';
import { put } from '../lib/db';
import { AtlasPage } from './AtlasPage';
import { CsfLab } from '../labs/CsfLab';
import { CranialLab } from '../labs/CranialLab';
import { ReflexLab } from '../labs/ReflexLab';
import { ActionPotentialLab } from '../labs/ActionPotentialLab';
import { SynapseLab } from '../labs/SynapseLab';
import { PathwaysLab } from '../labs/PathwaysLab';
import { LesionLab } from '../labs/LesionLab';

export function LabsPage() {
  return (
    <div>
      <PageHead title="Laboratorios" sub="Simulaciones y esquemas interactivos. Todo funciona sin conexión." />
      <div className="grid">
        {LABS.map((l) => (
          <a key={l.id} className="card tile" href={`#/lab/${l.id}`}>
            <span className="tile-icon"><Icon name="flask" /></span>
            <span className="tile-title">{l.title}</span>
            <span className="tile-sub">{l.summary}</span>
            <span className="chip" style={{ alignSelf: 'flex-start' }}>{LEVEL_LABEL[l.level]}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

const COMPONENTS: Record<string, () => React.ReactElement> = {
  lcr: CsfLab,
  pares: CranialLab,
  reflejo: ReflexLab,
  potencial: ActionPotentialLab,
  sinapsis: SynapseLab,
  vias: PathwaysLab,
  lesiones: LesionLab,
};

export function LabPage({ id }: { id: string }) {
  const meta = LABS.find((l) => l.id === id);
  useEffect(() => {
    if (meta) void put('progress', { id: `lab:${id}`, kind: 'lab', done: true, at: Date.now() });
  }, [id, meta]);
  if (!meta) return <Empty>Laboratorio no encontrado. <a href="#/labs">Ver laboratorios</a></Empty>;
  if (id === 'cortes') return (<><AtlasPage initialView="coronal" lab /><div style={{ marginTop: 16 }}><NoteBox target={`lab:${id}`} targetTitle={meta.title} /></div></>);
  const C = COMPONENTS[id];
  return (
    <div>
      <PageHead title={meta.title} sub={meta.summary} crumb={{ label: 'Laboratorios', to: '#/labs' }} />
      <C />
      <div style={{ marginTop: 16 }}>
        <NoteBox target={`lab:${id}`} targetTitle={meta.title} />
      </div>
    </div>
  );
}
