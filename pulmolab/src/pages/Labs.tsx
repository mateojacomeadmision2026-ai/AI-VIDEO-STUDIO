import { useEffect } from 'react';
import { LAB_LABEL, LECCIONES } from '../content';
import type { LabId } from '../content/types';
import { Icon } from '../components/Icon';
import { useUser } from '../store';
import { VentilationLab } from '../labs/VentilationLab';
import { SpirometryLab } from '../labs/SpirometryLab';
import { DiffusionLab } from '../labs/DiffusionLab';
import { TransportLab } from '../labs/TransportLab';
import { VQLab } from '../labs/VQLab';
import { AcidBaseLab } from '../labs/AcidBaseLab';

const DESC: Record<LabId, string> = {
  ventilacion: 'Diafragma y caja torácica; presiones alveolar, pleural y transpulmonar; distensibilidad y resistencia.',
  espirometria: 'Volúmenes y capacidades, qué mide y qué no mide la espirometría, patrones didácticos.',
  difusion: 'Ley de Fick, espesor y área de la barrera, tiempo de tránsito capilar.',
  transporte: 'Curva de disociación de la hemoglobina, contenido de O2 y transporte de CO2.',
  vq: 'Unidades alveolares, shunt, espacio muerto, gradiente A–a y efecto del O2.',
  acidobase: 'Henderson–Hasselbalch y reglas de compensación.',
};
const COMPONENTS: Partial<Record<string, () => React.ReactElement>> = {
  ventilacion: VentilationLab, espirometria: SpirometryLab, difusion: DiffusionLab, transporte: TransportLab, vq: VQLab, acidobase: AcidBaseLab,
};

export function LabsPage() {
  const { progress } = useUser();
  return (
    <div className="stack">
      <p className="muted">Modelos didácticos con supuestos visibles. No representan a ninguna persona y no sirven para diagnóstico.</p>
      <div className="grid">
        {(Object.keys(LAB_LABEL) as LabId[]).map((id) => (
          <a key={id} className="card tile" href={`#/lab/${id}`}>
            <span className="icon"><Icon name="flask" /></span>
            <strong>{LAB_LABEL[id]}</strong>
            <p>{DESC[id]}</p>
            {progress[`lab:${id}`] && <span className="badge ok" style={{ alignSelf: 'flex-start' }}>Visitado</span>}
          </a>
        ))}
      </div>
    </div>
  );
}

export function LabPage({ id }: { id: string }) {
  const { markLesson, progress, ready } = useUser();
  const lab = id as LabId;
  const Comp = COMPONENTS[lab];
  useEffect(() => {
    if (Comp && ready && !progress[`lab:${lab}`]) void markLesson(`lab:${lab}`, true);
  }, [Comp, ready, lab, progress, markLesson]);
  if (!Comp) return <div className="card"><h2>Laboratorio no encontrado</h2><a href="#/labs">Ver laboratorios</a></div>;
  const lessons = LECCIONES.filter((l) => l.laboratorio === lab);
  return (
    <div className="stack">
      <p className="muted" style={{ margin: 0 }}>{DESC[lab]}</p>
      <Comp />
      {lessons.length > 0 && <p className="small">Lección relacionada: {lessons.map((l) => <a key={l.id} href={`#/leccion/${l.id}`}>{l.titulo} </a>)}</p>}
    </div>
  );
}
