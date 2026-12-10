import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, ClipboardList, FlaskConical, ShieldCheck, Stethoscope } from 'lucide-react';
import { TUTORIAL_CASE_ID } from '@/data/cases';
import { usePrefs } from '@/store/prefs';
import { Disclaimer } from '@/components/Disclaimer';

const STEPS = [
  { icon: ClipboardList, title: 'Recibes a un paciente', text: 'Lees el motivo de consulta y las constantes. En urgencias, el reloj simulado avanza con cada decisión.' },
  { icon: Stethoscope, title: 'Entrevistas y exploras', text: 'Cada pregunta y cada maniobra revela pistas. Algunas exploraciones incluyen sonidos sintetizados de auscultación.' },
  { icon: FlaskConical, title: 'Pides pruebas con criterio', text: 'Las pruebas tardan y consumen recursos. Pide solo lo que pueda cambiar tu decisión; el informe valorará cada petición.' },
  { icon: Brain, title: 'Razonas en la pizarra', text: 'Añade hipótesis y marca qué pistas las apoyan o contradicen. Después eliges diagnóstico, diferencial y tu nivel de confianza.' },
  { icon: ShieldCheck, title: 'Tratas con seguridad', text: 'Decide tratamiento y destino. Una acción perjudicial limita la nota aunque aciertes el diagnóstico: la seguridad pesa más que la rapidez.' },
];

export default function Bienvenida() {
  const [i, setI] = useState(0);
  const setPrefs = usePrefs((s) => s.set);
  const navigate = useNavigate();
  const step = STEPS[i]!;
  const last = i === STEPS.length - 1;
  return (
    <div className="mx-auto max-w-xl">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">Bienvenida · {i + 1}/{STEPS.length}</p>
      <div className="card mt-3 p-6" aria-live="polite">
        <step.icon size={36} className="mb-3 text-accent" aria-hidden="true" />
        <h1 className="text-2xl font-bold">{step.title}</h1>
        <p className="mt-2 text-muted">{step.text}</p>
      </div>
      <div className="mt-4 flex gap-2" role="group" aria-label="Navegación del tutorial">
        <button type="button" className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>Anterior</button>
        {last ? (
          <button
            type="button"
            className="btn btn-primary flex-1"
            onClick={() => {
              setPrefs({ tutorialDone: true });
              navigate(`/caso/${TUTORIAL_CASE_ID}?modo=aprendizaje`);
            }}
          >
            Empezar el caso de enseñanza
          </button>
        ) : (
          <button type="button" className="btn btn-primary flex-1" onClick={() => setI(i + 1)}>Siguiente</button>
        )}
      </div>
      <button type="button" className="mt-3 text-sm text-muted underline" onClick={() => { setPrefs({ tutorialDone: true }); navigate('/'); }}>
        Saltar el tutorial
      </button>
      <div className="mt-6"><Disclaimer /></div>
    </div>
  );
}
