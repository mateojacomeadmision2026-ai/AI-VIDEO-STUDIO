import { Link, useNavigate } from 'react-router';
import { db, filterEvents } from '@/data/repository';
import { formatRange } from '@/domain/time/dates';
import { PageHeader, SectionHeader } from '@/components/ui/primitives';
import { CivilizationCard, EventRow, PersonCard } from '@/components/history/Cards';
import { WorldMiniMap } from '@/components/history/WorldMiniMap';

const STAGES: { title: string; from: number; to: number; text: string }[] = [
  { title: 'Sociedades prehispánicas', from: -10000, to: 1459, text: 'Del Formativo (Valdivia, Mayo-Chinchipe) al Desarrollo Regional (La Tolita) y la Integración (caranquis, cañaris y otros señoríos).' },
  { title: 'Expansión incaica', from: 1460, to: 1531, text: 'Incorporación del norte andino al Tawantinsuyu tras una prolongada resistencia.' },
  { title: 'Conquista y periodo colonial', from: 1532, to: 1808, text: 'Captura de Atahualpa, fundación de Quito española y Real Audiencia de Quito.' },
  { title: 'Independencias', from: 1809, to: 1829, text: 'Del Primer Grito (1809) a Pichincha (1822) y la integración en la República de Colombia.' },
  { title: 'Formación republicana', from: 1830, to: 1940, text: 'Nacimiento del Estado ecuatoriano y Revolución Liberal.' },
  { title: 'Transformaciones sociales e historia contemporánea', from: 1941, to: 2026, text: 'Organización indígena, reformas y Constitución de 2008.' },
];

export default function LatamPage() {
  const navigate = useNavigate();
  const latamEvents = filterEvents(db.events, { latamOnly: true });
  const ecuadorCivs = db.civilizations.filter((c) => c.latam);
  const otherCivs = db.civilizations.filter((c) => !c.latam && c.regions.some((r) => ['america-sur', 'mesoamerica', 'caribe'].includes(r)));
  const people = db.people.filter((p) => p.latam);
  const places = db.places.filter((p) => p.latam);
  const ecPeriods = db.periods.filter((p) => p.id.startsWith('ec-'));
  return (
    <div className="space-y-12">
      <PageHeader eyebrow="Sección especial" title="Historia de Ecuador y América Latina"
        subtitle="Desde las primeras aldeas cerámicas de la costa hasta la Constitución de 2008. Los nombres actuales (Ecuador, Perú, Colombia) se usan como referencia geográfica: no equivalen a las unidades políticas de cada época." />

      <section aria-labelledby="mapa-ec" className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 id="mapa-ec" className="sr-only">Mapa de lugares del actual Ecuador</h2>
          <WorldMiniMap points={places.map((p) => ({ id: p.id, lat: p.location.lat, lng: p.location.lng, label: p.title }))} focus={{ lat: -1.6, lng: -78.6, zoom: 14 }} onPick={(id) => navigate(`/lugares/${id}`)} ariaLabel="Lugares históricos del actual Ecuador" />
          <p className="mt-2 text-xs text-muted">Pulsa un punto para abrir la ficha del lugar. Coordenadas aproximadas cuando así se indica en cada ficha.</p>
        </div>
        <div className="card p-5">
          <h3 className="mb-3 font-display text-lg font-semibold text-ink">Periodización arqueológica del Ecuador</h3>
          <ol className="space-y-3">
            {ecPeriods.map((p) => (
              <li key={p.id}>
                <div className="text-xs font-semibold text-gold">{formatRange(p.range)}</div>
                <div className="font-medium text-ink">{p.title.replace(' (Ecuador)', '')}</div>
                <p className="text-sm text-muted">{p.description}</p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-faint">Fechas aproximadas: los límites varían entre autores y regiones.</p>
        </div>
      </section>

      <section aria-labelledby="etapas">
        <SectionHeader id="etapas" eyebrow="Recorrido" title="Grandes etapas" />
        <div className="space-y-8">
          {STAGES.map((s) => {
            const evs = latamEvents.filter((e) => e.date.start.y >= s.from && e.date.start.y <= s.to);
            return (
              <div key={s.title}>
                <h3 className="font-display text-xl font-semibold text-ink">{s.title}</h3>
                <p className="mb-3 text-sm text-muted">{s.text}</p>
                {evs.length === 0 ? <p className="text-sm text-faint">Contenido en preparación para esta etapa.</p> : <div className="space-y-2">{evs.map((e) => <EventRow key={e.id} e={e} />)}</div>}
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="soc-ec">
        <SectionHeader id="soc-ec" eyebrow="Ecuador" title="Sociedades y unidades políticas" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{ecuadorCivs.map((c) => <CivilizationCard key={c.id} c={c} />)}</div>
      </section>

      <section aria-labelledby="soc-am">
        <SectionHeader id="soc-am" eyebrow="América" title="Otras sociedades americanas" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{otherCivs.map((c) => <CivilizationCard key={c.id} c={c} />)}</div>
      </section>

      <section aria-labelledby="pers-ec">
        <SectionHeader id="pers-ec" eyebrow="Protagonistas" title="Personajes" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{people.map((p) => <PersonCard key={p.id} p={p} />)}</div>
      </section>

      <section className="card p-6 text-sm leading-relaxed text-muted">
        <h2 className="mb-2 font-display text-lg font-semibold text-ink">Sobre los pueblos indígenas</h2>
        <p>Las fuentes coloniales nombran y agrupan a los pueblos según categorías administrativas españolas, que no siempre coinciden con identidades prehispánicas. TimeAtlas evita generalizar: cada sociedad tiene su ficha, sus fechas aproximadas y sus fuentes. Los pueblos y nacionalidades indígenas del Ecuador son sociedades vivas, no solo parte del pasado.</p>
        <p className="mt-2"><Link to="/fuentes" className="text-accent">Consulta las fuentes historiográficas y arqueológicas</Link>.</p>
      </section>
    </div>
  );
}
