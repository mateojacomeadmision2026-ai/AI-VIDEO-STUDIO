import { useSearchParams } from 'react-router-dom';
import { INSTRUMENTS } from '@/data/assessments';
import { Goniometer } from '@/assessments/Goniometer';
import { BalanceTool, BorgInfo, MmtTool, PainScale, PostureTool, SixMinuteWalk, TugTool } from '@/assessments/tools';
import { Badge, Callout, Card, ClinicalDisclaimer, PageHeader, RefList, Tabs } from '@/design-system/components';
import { useDocumentTitle } from '@/hooks/useVisit';

const TABS = [
  { id: 'goniometria', label: 'Goniómetro' }, { id: 'escala-numerica', label: 'Dolor' }, { id: 'borg', label: 'Esfuerzo (Borg)' }, { id: 'tug', label: 'TUG' },
  { id: '6mwt', label: 'Caminata 6 min' }, { id: 'mmt', label: 'Fuerza (0–5)' }, { id: 'equilibrio', label: 'Equilibrio' }, { id: 'postura', label: 'Postura' }, { id: 'funcion-mmss', label: 'Cuestionarios' },
];

export default function AssessmentPage() {
  useDocumentTitle('Evaluación funcional');
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab') === 'goniometro' ? 'goniometria' : params.get('tab');
  const tab = TABS.some((t) => t.id === raw) ? raw! : 'goniometria';
  const inst = INSTRUMENTS.find((i) => i.id === tab)!;
  return (
    <div>
      <PageHeader eyebrow="Functional Assessment Studio" icon="assessment" title="Evaluación funcional" subtitle="Herramientas educativas para practicar goniometría, escalas y pruebas funcionales. No sirven para diagnosticar ni para valorar a pacientes reales." />
      <Tabs label="Instrumentos" value={tab} onChange={(t) => setParams({ tab: t })} tabs={TABS} className="mb-3" />
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm"><Badge tone="accent">{inst.name}</Badge><span className="text-fg-3">{inst.purpose}</span><Badge>{inst.license}</Badge></div>
      {tab === 'goniometria' && <Goniometer />}
      {tab === 'escala-numerica' && <PainScale />}
      {tab === 'borg' && <BorgInfo />}
      {tab === 'tug' && <TugTool />}
      {tab === '6mwt' && <SixMinuteWalk />}
      {tab === 'mmt' && <MmtTool />}
      {tab === 'equilibrio' && <BalanceTool />}
      {tab === 'postura' && <PostureTool />}
      {tab === 'funcion-mmss' && (
        <Card>
          <p className="font-semibold">Cuestionarios de función de miembros superiores e inferiores</p>
          <p className="mt-2 text-sm text-fg-2">Instrumentos como el DASH/QuickDASH (miembro superior) o la LEFS (miembro inferior) se usan para medir la función percibida. La mayoría tienen derechos de autor o condiciones de uso propias, por lo que esta app no reproduce sus preguntas, formularios ni métodos de puntuación. Consulte las fuentes oficiales de cada instrumento antes de usarlo.</p>
          <Callout tone="info">Al elegir un instrumento conviene revisar su validez en la población y el idioma de uso, su fiabilidad y el cambio mínimo clínicamente importante descrito en la literatura.</Callout>
          <div className="mt-3"><RefList ids={inst.refs} /></div>
        </Card>
      )}
      <div className="mt-6"><ClinicalDisclaimer compact /></div>
    </div>
  );
}
