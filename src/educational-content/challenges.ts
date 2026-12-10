/**
 * Escenarios FICTICIOS centrados en seguridad, comunicación y funciones del equipo.
 * No simulan decisiones terapéuticas ni ofrecen recomendaciones para pacientes reales.
 */
export interface ChallengeOption {
  id: string;
  text: string;
  points: number;
  consequence: string;
}

export interface ChallengeStep {
  id: string;
  situation: string;
  question: string;
  options: ChallengeOption[];
  explanation: string;
}

export interface Challenge {
  id: string;
  title: string;
  focus: string;
  intro: string;
  objective: string;
  steps: ChallengeStep[];
  references: string[];
  minutes: number;
}

export const CHALLENGES: Challenge[] = [
  {
    id: 'pausa-quirurgica',
    title: 'La pausa quirúrgica',
    focus: 'Lista de verificación',
    minutes: 4,
    intro: 'Eres estudiante observador en un quirófano ficticio. El equipo está a punto de comenzar una intervención programada en un paciente ficticio, "Paciente A".',
    objective: 'Reconocer los elementos de la pausa quirúrgica (time-out) y el papel de cada miembro del equipo.',
    references: ['whoChecklist', 'haynes2009', 'jointCommission'],
    steps: [
      {
        id: 's1',
        situation: 'La persona responsable anuncia que va a iniciar la incisión. Nadie ha mencionado todavía la pausa quirúrgica.',
        question: '¿Qué momento de la lista de verificación de la OMS corresponde justo antes de la incisión?',
        options: [
          { id: 'a', text: 'La entrada (sign in)', points: 0, consequence: 'La entrada se realiza antes de la inducción anestésica, no antes de la incisión.' },
          { id: 'b', text: 'La pausa quirúrgica (time out)', points: 10, consequence: 'Correcto: es el momento de confirmar en voz alta identidad, procedimiento y sitio con todo el equipo.' },
          { id: 'c', text: 'La salida (sign out)', points: 0, consequence: 'La salida se realiza antes de que el paciente abandone el quirófano.' },
        ],
        explanation: 'La lista de la OMS tiene tres momentos: entrada (antes de la inducción), pausa (antes de la incisión) y salida (antes de abandonar el quirófano).',
      },
      {
        id: 's2',
        situation: 'Durante la pausa, el equipo confirma el procedimiento. Tú notas que el lado mencionado no coincide con lo que leíste en la pizarra de la sala.',
        question: '¿Qué haces como estudiante?',
        options: [
          { id: 'a', text: 'Nada: no es tu función y seguramente lo saben.', points: 0, consequence: 'Callar una duda de seguridad elimina una barrera que la pausa busca crear.' },
          { id: 'b', text: 'Expresar tu duda con respeto y claridad a la persona responsable: "Disculpe, en la pizarra figura el lado contrario, ¿podemos verificarlo?"', points: 10, consequence: 'El equipo se detiene, revisa la documentación y aclara la discrepancia. Tu intervención no decide nada clínico: solo activa la verificación.' },
          { id: 'c', text: 'Comentarlo en voz baja con otro estudiante al terminar.', points: 2, consequence: 'Comentarlo después no evita el riesgo en el momento en que importa.' },
        ],
        explanation: 'La cultura de seguridad promueve que cualquier persona pueda expresar una preocupación. La resolución corresponde al equipo responsable siguiendo sus protocolos.',
      },
      {
        id: 's3',
        situation: 'La discrepancia se aclara: la pizarra tenía un error de transcripción. El equipo corrige la pizarra.',
        question: '¿Qué aprendizaje refleja mejor esta situación?',
        options: [
          { id: 'a', text: 'Las pausas son un trámite innecesario.', points: 0, consequence: 'El caso muestra lo contrario: la pausa detectó una discrepancia.' },
          { id: 'b', text: 'Las verificaciones redundantes y la comunicación abierta ayudan a detectar errores antes de que causen daño.', points: 10, consequence: 'Exacto: varias barreras independientes reducen la probabilidad de que un error llegue al paciente.' },
          { id: 'c', text: 'Siempre hay que fiarse de la pizarra.', points: 0, consequence: 'Ninguna fuente única es infalible; por eso se contrastan varias.' },
        ],
        explanation: 'La seguridad se apoya en barreras múltiples: documentación, verificación verbal, marcado del sitio y participación del equipo.',
      },
    ],
  },
  {
    id: 'recuento',
    title: 'El recuento que no cuadra',
    focus: 'Recuentos y comunicación',
    minutes: 3,
    intro: 'Al final de un procedimiento ficticio, la persona circulante y la instrumentista realizan el recuento de gasas.',
    objective: 'Comprender por qué una discrepancia en el recuento se comunica y gestiona de inmediato.',
    references: ['whoSafeSurgery', 'whoChecklist'],
    steps: [
      {
        id: 's1',
        situation: 'El recuento final indica una gasa menos que el inicial.',
        question: '¿Cuál es la conducta adecuada del equipo?',
        options: [
          { id: 'a', text: 'Anotar el número correcto en el registro para que cuadre.', points: 0, consequence: 'Modificar un registro para ocultar una discrepancia es una conducta inaceptable y peligrosa.' },
          { id: 'b', text: 'Comunicarlo de inmediato al equipo, en voz alta, y seguir el protocolo del centro para localizarla y verificar.', points: 10, consequence: 'El equipo detiene el cierre, busca de forma sistemática y aplica las medidas que el protocolo indique.' },
          { id: 'c', text: 'Esperar a terminar y comentarlo después.', points: 0, consequence: 'El momento de actuar es antes de finalizar, mientras todavía es posible verificar.' },
        ],
        explanation: 'La salida de la lista de la OMS incluye confirmar que los recuentos de instrumental, gasas y agujas son correctos.',
      },
      {
        id: 's2',
        situation: 'Una persona del equipo dice: "Revisa la mesa de Mayo". La otra no contesta y sigue con otra tarea.',
        question: '¿Qué técnica de comunicación habría ayudado?',
        options: [
          { id: 'a', text: 'Comunicación en circuito cerrado: confirmar "Reviso la mesa de Mayo" y, después, informar del resultado.', points: 10, consequence: 'Con la confirmación, ambas personas saben que la tarea está asignada y cuándo está hecha.' },
          { id: 'b', text: 'Repetir la orden más alto.', points: 2, consequence: 'Puede ayudar a que se oiga, pero sin confirmación no se garantiza que se haya entendido.' },
          { id: 'c', text: 'No hace falta comunicar nada.', points: 0, consequence: 'Las tareas no confirmadas son una fuente conocida de errores.' },
        ],
        explanation: 'En el circuito cerrado, quien recibe la indicación la repite y quien la emitió confirma.',
      },
    ],
  },
  {
    id: 'esterilidad',
    title: 'Rotura de la esterilidad',
    focus: 'Asepsia',
    minutes: 3,
    intro: 'Un estudiante vestido de forma estéril, invitado a observar de cerca, roza con el guante la parte posterior de una lámpara no estéril.',
    objective: 'Aplicar el principio "ante la duda, contaminado" y la comunicación inmediata.',
    references: ['whoSSI', 'whoHandHygiene'],
    steps: [
      {
        id: 's1',
        situation: 'Nadie parece haberlo visto.',
        question: '¿Qué debe hacer el estudiante?',
        options: [
          { id: 'a', text: 'Continuar sin decir nada.', points: 0, consequence: 'Ocultar una contaminación pone en riesgo al paciente y a la confianza del equipo.' },
          { id: 'b', text: 'Comunicarlo de inmediato, apartarse del campo y seguir las indicaciones del equipo para corregirlo (p. ej., cambio de guante).', points: 10, consequence: 'El equipo agradece la comunicación y resuelve la situación rápidamente.' },
          { id: 'c', text: 'Limpiar el guante con una gasa del campo.', points: 0, consequence: 'Eso no restablece la esterilidad y además puede contaminar más material.' },
        ],
        explanation: 'Lo estéril solo toca lo estéril; ante una duda se considera contaminado. Comunicarlo es lo que permite corregirlo.',
      },
      {
        id: 's2',
        situation: 'Ya con guantes nuevos, el estudiante quiere acercar una pinza que ha caído al suelo.',
        question: '¿Qué ocurre con un instrumento que cae al suelo?',
        options: [
          { id: 'a', text: 'Se considera contaminado y no se devuelve al campo; se informa para su gestión según el protocolo.', points: 10, consequence: 'Correcto.' },
          { id: 'b', text: 'Se puede usar si se limpia con suero.', points: 0, consequence: 'Lavarlo no lo esteriliza.' },
          { id: 'c', text: 'Se puede usar si cayó sobre una alfombrilla.', points: 0, consequence: 'El suelo no es estéril, independientemente de la superficie.' },
        ],
        explanation: 'Un instrumento caído fuera del campo estéril deja de ser estéril. El recuento también debe reflejarlo.',
      },
    ],
  },
  {
    id: 'funciones',
    title: '¿Quién hace qué?',
    focus: 'Funciones profesionales',
    minutes: 3,
    intro: 'Primer día de rotación en un bloque quirúrgico ficticio. Debes identificar funciones del equipo.',
    objective: 'Diferenciar funciones del equipo quirúrgico y reconocer los límites del rol de estudiante.',
    references: ['whoSafeSurgery', 'whoPatientSafety'],
    steps: [
      {
        id: 's1',
        situation: 'Necesitas un paquete adicional de gasas que está en un armario fuera del campo.',
        question: '¿Quién suele encargarse de abrir y entregar ese material al campo estéril?',
        options: [
          { id: 'a', text: 'La persona circulante', points: 10, consequence: 'Correcto: trabaja fuera del campo estéril y lo abastece.' },
          { id: 'b', text: 'El cirujano principal', points: 0, consequence: 'Está vestido de forma estéril y centrado en el procedimiento.' },
          { id: 'c', text: 'El propio paciente', points: 0, consequence: 'No.' },
        ],
        explanation: 'La circulante actúa fuera del campo: aporta material, documenta y coordina recuentos.',
      },
      {
        id: 's2',
        situation: 'Te ofrecen sostener un separador bajo supervisión directa.',
        question: '¿Qué actitud es adecuada?',
        options: [
          { id: 'a', text: 'Aceptar si estás vestido de forma estéril y seguir exactamente las indicaciones de quien supervisa, avisando si te cansas.', points: 10, consequence: 'Comunicar el cansancio permite reorganizar la tarea antes de que la tracción se vuelva irregular.' },
          { id: 'b', text: 'Aceptar y modificar la posición cuando creas conveniente para ver mejor.', points: 0, consequence: 'Cambiar la tracción sin indicación puede comprometer la exposición o los tejidos.' },
          { id: 'c', text: 'Aceptar aunque no estés vestido de forma estéril.', points: 0, consequence: 'Solo el personal estéril interviene en el campo.' },
        ],
        explanation: 'El estudiante participa siempre bajo supervisión y dentro de lo que se le indica.',
      },
    ],
  },
  {
    id: 'supervision',
    title: 'Saber cuándo pedir ayuda',
    focus: 'Supervisión',
    minutes: 3,
    intro: 'En una sala de recuperación ficticia observas el monitor de "Paciente B" mientras la enfermera responsable atiende a otra persona.',
    objective: 'Reconocer situaciones que requieren avisar a un profesional, sin tomar decisiones clínicas propias.',
    references: ['whoPatientSafety'],
    steps: [
      {
        id: 's1',
        situation: 'La lectura de SpO₂ del monitor desciende de forma progresiva y suena una alarma.',
        question: '¿Cuál es tu actuación como estudiante?',
        options: [
          { id: 'a', text: 'Silenciar la alarma para que no moleste.', points: 0, consequence: 'Silenciar una alarma sin valoración profesional oculta información potencialmente crítica.' },
          { id: 'b', text: 'Avisar de inmediato y con claridad a la profesional responsable, describiendo lo observado.', points: 10, consequence: 'La profesional acude, valora al paciente y decide. Tu aviso fue claro y oportuno.' },
          { id: 'c', text: 'Ajustar tú mismo el oxígeno según lo que recuerdas de clase.', points: 0, consequence: 'Las decisiones terapéuticas corresponden al personal cualificado responsable.' },
        ],
        explanation: 'Un estudiante observa, comunica y aprende; la valoración y las decisiones clínicas corresponden a profesionales cualificados.',
      },
      {
        id: 's2',
        situation: 'Al avisar, ¿qué información es más útil transmitir?',
        question: 'Elige el mensaje más claro:',
        options: [
          { id: 'a', text: '"Algo va mal con el paciente."', points: 3, consequence: 'Transmite urgencia, pero sin datos concretos.' },
          { id: 'b', text: '"Paciente B, cama 2: la SpO₂ ha bajado de 97 a 89 en los últimos minutos y suena la alarma."', points: 10, consequence: 'Identifica a la persona, describe el hallazgo con datos y su evolución.' },
          { id: 'c', text: 'No decir nada hasta estar seguro.', points: 0, consequence: 'Esperar la certeza retrasa la valoración.' },
        ],
        explanation: 'Mensajes estructurados (quién, qué se observa, desde cuándo) facilitan la respuesta del equipo.',
      },
    ],
  },
];
