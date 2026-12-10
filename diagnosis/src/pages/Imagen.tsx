import { PageHeader } from '@/components/ui';
import { Eco, RxCadera, RxTorax, TcCraneo } from '@/components/visuals/Schematics';

const ITEMS = [
  { title: 'Radiografía de tórax normal', el: <RxTorax findings={['normal']} />, text: 'Ángulos costofrénicos libres, silueta cardíaca menor de la mitad del diámetro torácico en proyección PA.' },
  { title: 'Consolidación lobar', el: <RxTorax findings={['consolidacion-lid']} />, text: 'Opacidad alveolar que puede mostrar broncograma aéreo. Típica de la neumonía bacteriana.' },
  { title: 'Insuficiencia cardíaca', el: <RxTorax findings={['cardiomegalia', 'edema-intersticial', 'derrame-bilateral']} />, text: 'Cardiomegalia, redistribución vascular, edema intersticial y derrame pleural.' },
  { title: 'Hiperinsuflación', el: <RxTorax findings={['hiperinsuflacion']} />, text: 'Diafragmas aplanados y campos pulmonares hiperclaros, por ejemplo en crisis asmática o EPOC.' },
  { title: 'TC craneal: ictus isquémico establecido', el: <TcCraneo findings={['hipodensidad-acm-izq']} />, text: 'En las primeras horas la TC suele ser normal; su función inicial es descartar hemorragia.' },
  { title: 'TC craneal: hemorragia', el: <TcCraneo findings={['hemorragia']} />, text: 'La sangre aguda es hiperdensa (blanca). Contraindica la trombólisis.' },
  { title: 'Ecografía: líquido libre pélvico', el: <Eco findings={['utero-vacio', 'liquido-libre-pelvis']} />, text: 'Con β-hCG positiva y útero vacío, el líquido libre sugiere un ectópico complicado.' },
  { title: 'Ecografía: apendicitis', el: <Eco findings={['apendice-engrosado']} />, text: 'Estructura tubular no compresible con imagen en diana.' },
  { title: 'Fractura del cuello femoral', el: <RxCadera findings={['fractura-cuello-izq']} />, text: 'Interrupción de la cortical del cuello con desplazamiento.' },
];

export default function Imagen() {
  return (
    <div>
      <PageHeader title="Imagenología" subtitle="Galería de esquemas didácticos. Son dibujos simplificados creados para esta aplicación, no imágenes de pacientes reales: sirven para aprender patrones, no para interpretar estudios reales." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((it) => (
          <li key={it.title} className="card p-3">
            {it.el}
            <h2 className="mt-2 font-semibold">{it.title}</h2>
            <p className="text-sm text-muted">{it.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
