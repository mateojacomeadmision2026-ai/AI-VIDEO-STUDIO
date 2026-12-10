import { useSearchParams } from 'react-router-dom';
import { INJURIES } from '@/data/injuries';
import { HealingAnimation } from '@/injuries/HealingAnimation';
import { Badge, Card, ClinicalDisclaimer, LinkCard, PageHeader, RefList, Tabs } from '@/design-system/components';
import { REGION_LABEL } from '@/types/content';
import { useDocumentTitle } from '@/hooks/useVisit';

const TISSUE = { ligamento: 'Ligamento', tendon: 'Tendón', musculo: 'Músculo', hueso: 'Hueso', nervio: 'Nervio', cartilago: 'Cartílago', capsula: 'Cápsula articular', multifactorial: 'Multifactorial' } as const;

export default function InjuriesPage() {
  useDocumentTitle('Simulador de lesiones');
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'reparacion' ? 'reparacion' : 'lesiones';
  return (
    <div>
      <PageHeader eyebrow="Injury Explorer" icon="injury" title="Simulador de lesiones y reparación tisular" subtitle="Anatomía implicada, mecanismos, reparación, consecuencias funcionales, principios de rehabilitación y señales de alarma. Sin cronogramas universales ni promesas de tiempos de curación."
        actions={<Tabs label="Sección" value={tab} onChange={(t) => setParams({ tab: t })} tabs={[{ id: 'lesiones', label: 'Lesiones', icon: 'injury' }, { id: 'reparacion', label: 'Reparación tisular', icon: 'sparkles' }]} />} />
      {tab === 'reparacion' ? (
        <div className="space-y-4">
          <Card><HealingAnimation /></Card>
          <Card>
            <p className="eyebrow mb-2">Adaptación de los tejidos a la carga</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">
              <li><b>Músculo:</b> buena vascularización; se adapta con relativa rapidez al entrenamiento (fuerza, hipertrofia).</li>
              <li><b>Tendón:</b> adaptación más lenta; responde a cargas progresivas y mantenidas en el tiempo.</li>
              <li><b>Ligamento:</b> el tejido reparado puede conservar propiedades mecánicas distintas durante mucho tiempo.</li>
              <li><b>Hueso:</b> se remodela según las cargas y puede regenerarse con una estructura similar a la original.</li>
              <li><b>Cartílago articular:</b> avascular, con capacidad de reparación limitada.</li>
            </ul>
            <div className="mt-3"><RefList ids={['gurtner-wound-2008', 'cook-tendon-continuum']} /></div>
          </Card>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {INJURIES.map((i) => <LinkCard key={i.id} to={`/lesiones/${i.id}`} title={i.name} subtitle={i.summary} icon="injury" accent="#ff6b6b" meta={<><Badge>{TISSUE[i.tissue]}</Badge>{i.regions.map((r) => <Badge key={r}>{REGION_LABEL[r]}</Badge>)}</>} />)}
        </div>
      )}
      <div className="mt-6"><ClinicalDisclaimer /></div>
    </div>
  );
}
