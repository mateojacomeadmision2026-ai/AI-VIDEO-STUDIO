import { Icon } from '../components/Icon';
import { PageTitle, Notice } from '../components/ui';

const LABS = [
  { href: '/labs/movimientos', icon: 'lab', t: 'Movimientos por articulación', s: 'Animación esquemática con agonistas, sinergistas, antagonistas y estabilizadores. Respeta los límites articulares de referencia.' },
  { href: '/labs/diseccion', icon: 'layers', t: 'Disección por planos', s: 'Retira capas (piel, fascia, superficial, intermedio, profundo) región por región.' },
  { href: '/labs/sarcomero', icon: 'flask', t: 'Simulador de sarcómero', s: 'Longitud–tensión, ciclo de puentes cruzados, Ca²⁺ y ATP. Vista 2D y 3D esquemática.' },
  { href: '/labs/inervacion', icon: 'nerve', t: 'Mapa de inervación', s: 'Nervios, raíces y simulación educativa de lesiones.' },
  { href: '/labs/contraccion', icon: 'chart', t: 'Contracción y tipos de fibra', s: 'Isométrica, concéntrica y excéntrica; curva fuerza–velocidad; fibras I, IIa, IIx; músculo esquelético, liso y cardíaco.' },
  { href: '/labs/palanca', icon: 'lab', t: 'Modelo de palanca', s: 'Clases 1–3 y cálculo estático del momento con supuestos explícitos.' },
];

export function Labs() {
  return (
    <>
      <PageTitle title="Laboratorios" lead="Simulaciones educativas interactivas. Todas muestran sus supuestos." />
      <div className="grid wide">{LABS.map((l) => <a key={l.href} className="tile" href={`#${l.href}`}><span style={{ color: 'var(--accent)' }}><Icon name={l.icon} size={26} /></span><span className="t">{l.t}</span><span className="s">{l.s}</span></a>)}</div>
      <Notice>Las animaciones y cálculos son modelos didácticos simplificados. No representan mediciones reales de ninguna persona.</Notice>
    </>
  );
}
