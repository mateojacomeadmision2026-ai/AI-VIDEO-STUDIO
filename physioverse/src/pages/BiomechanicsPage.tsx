import { useSearchParams } from 'react-router-dom';
import { PageHeader, Tabs } from '@/design-system/components';
import { JointSimulator } from '@/biomechanics/JointSimulator';
import { MuscleSimulator } from '@/biomechanics/MuscleSimulator';
import { GaitLab } from '@/biomechanics/GaitLab';
import { ForceSimulator } from '@/biomechanics/ForceSimulator';
import { StabilityLab } from '@/biomechanics/StabilityLab';
import { PlanesAxes } from '@/biomechanics/PlanesAxes';
import { Comparator } from '@/biomechanics/Comparator';
import { useDocumentTitle } from '@/hooks/useVisit';

const TABS = [
  { id: 'articular', label: 'Simulador articular', icon: 'biomech' },
  { id: 'muscular', label: 'Función muscular', icon: 'atlas' },
  { id: 'marcha', label: 'Marcha', icon: 'run' },
  { id: 'fuerzas', label: 'Fuerzas y momentos', icon: 'target' },
  { id: 'estabilidad', label: 'Centro de masa', icon: 'balance' },
  { id: 'planos', label: 'Planos y ejes', icon: 'grid' },
  { id: 'comparador', label: 'Comparador', icon: 'compare' },
] as const;
type TabId = (typeof TABS)[number]['id'];

export default function BiomechanicsPage() {
  const [params, setParams] = useSearchParams();
  const tab = (TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'articular') as TabId;
  useDocumentTitle('Laboratorio de biomecánica');
  return (
    <div>
      <PageHeader eyebrow="Biomechanics Lab" icon="biomech" title="Laboratorio de biomecánica" subtitle="Cinemática, cinética, planos y ejes, palancas, momentos, centro de masa y marcha. Cada resultado indica si procede de un modelo, de una simulación didáctica o de un valor de referencia publicado." />
      <Tabs label="Herramientas del laboratorio" value={tab} onChange={(t) => setParams({ tab: t })} tabs={[...TABS]} className="mb-5" />
      {tab === 'articular' && <JointSimulator />}
      {tab === 'muscular' && <MuscleSimulator />}
      {tab === 'marcha' && <GaitLab />}
      {tab === 'fuerzas' && <ForceSimulator />}
      {tab === 'estabilidad' && <StabilityLab />}
      {tab === 'planos' && <PlanesAxes />}
      {tab === 'comparador' && <Comparator />}
    </div>
  );
}
