/**
 * Biblioteca médica: artículos introductorios por disciplina. Texto original de nivel básico,
 * pendiente de revisión médica independiente. No sustituye a los libros de texto citados.
 */
export interface Article {
  id: string;
  discipline: string;
  title: string;
  summary: string;
  sections: { heading: string; body: string }[];
  related: string[];
  references: string[];
}

export const ARTICLES: Article[] = [
  {
    id: 'anatomia', discipline: 'Anatomía', title: 'Orientación anatómica y regiones del cuerpo',
    summary: 'Vocabulario de posición y regiones que se usa en toda la exploración clínica.',
    sections: [
      { heading: 'Posición anatómica', body: 'Cuerpo erguido, mirada al frente, brazos a los lados con las palmas hacia delante. Derecha e izquierda se refieren siempre al paciente, no al observador.' },
      { heading: 'Planos y términos', body: 'Sagital (divide en derecha/izquierda), coronal (anterior/posterior) y axial o transversal (superior/inferior). Proximal y distal describen la cercanía a la raíz de un miembro; medial y lateral, la cercanía a la línea media.' },
      { heading: 'Regiones abdominales', body: 'Dos líneas verticales y dos horizontales dividen el abdomen en nueve regiones: hipocondrios, epigastrio, flancos, mesogastrio, fosas ilíacas e hipogastrio. El dolor de la apendicitis termina localizándose en la fosa ilíaca derecha.' },
    ],
    related: ['abdomen-agudo'], references: ['bates13'],
  },
  {
    id: 'fisiologia', discipline: 'Fisiología', title: 'Homeostasis y transporte de oxígeno',
    summary: 'Cómo el organismo mantiene estable su medio interno y lleva oxígeno a los tejidos.',
    sections: [
      { heading: 'Homeostasis', body: 'Mecanismos de retroalimentación negativa mantienen variables (temperatura, glucemia, pH, presión arterial) dentro de márgenes estrechos. La enfermedad aparece cuando la compensación se agota.' },
      { heading: 'Aporte de oxígeno', body: 'El aporte depende del gasto cardíaco y del contenido arterial de oxígeno, determinado sobre todo por la hemoglobina y su saturación. Por eso la anemia, la hipoxemia o el bajo gasto pueden causar hipoxia tisular.' },
      { heading: 'Shock', body: 'Situación de hipoperfusión tisular. Puede ser hipovolémico, cardiogénico, distributivo (sepsis, anafilaxia) u obstructivo (TEP masivo, taponamiento). El lactato elevado refleja metabolismo anaerobio, entre otras causas.' },
    ],
    related: ['sepsis', 'anemias', 'gasometria'], references: ['guyton14'],
  },
  {
    id: 'histologia', discipline: 'Histología', title: 'Los cuatro tejidos básicos',
    summary: 'Epitelial, conectivo, muscular y nervioso: la arquitectura microscópica de los órganos.',
    sections: [
      { heading: 'Epitelio', body: 'Recubre superficies y forma glándulas. El epitelio respiratorio es cilíndrico pseudoestratificado ciliado; la epidermis es plano estratificado queratinizado.' },
      { heading: 'Tejido conectivo', body: 'Incluye el tejido conjuntivo, el cartílago, el hueso y la sangre. La médula ósea es un tejido conectivo especializado en la hematopoyesis.' },
      { heading: 'Músculo y nervio', body: 'El músculo puede ser esquelético, cardíaco o liso. El tejido nervioso está formado por neuronas y glía.' },
    ],
    related: ['leucemias'], references: ['robbins10'],
  },
  {
    id: 'bioquimica', discipline: 'Bioquímica', title: 'Metabolismo de la glucosa y los cuerpos cetónicos',
    summary: 'Por qué la falta de insulina produce hiperglucemia y acidosis.',
    sections: [
      { heading: 'Insulina y glucagón', body: 'La insulina favorece la captación de glucosa y el almacenamiento de energía; el glucagón y otras hormonas contrarreguladoras movilizan reservas.' },
      { heading: 'Cetogénesis', body: 'Con déficit de insulina, la lipólisis libera ácidos grasos que el hígado convierte en cuerpos cetónicos (β-hidroxibutirato, acetoacetato). Son ácidos: consumen bicarbonato y elevan el anión gap.' },
      { heading: 'Potasio', body: 'La insulina introduce potasio en las células. En la cetoacidosis el potasio sérico puede ser normal o alto pese a un déficit corporal total.' },
    ],
    related: ['crisis-hiperglucemicas', 'gasometria'], references: ['guyton14', 'ada-crisis-2024'],
  },
  {
    id: 'microbiologia', discipline: 'Microbiología', title: 'Tinción de Gram y cultivos',
    summary: 'Una tinción rápida que orienta el tratamiento antes de que llegue el cultivo.',
    sections: [
      { heading: 'Fundamento', body: 'Las bacterias grampositivas retienen el cristal violeta por su pared gruesa de peptidoglucano (se ven violetas); las gramnegativas se decoloran y toman la safranina (rosadas).' },
      { heading: 'Morfologías orientativas', body: 'Diplococos grampositivos: neumococo. Cocos grampositivos en racimos: estafilococos; en cadenas: estreptococos. Bacilos gramnegativos: enterobacterias como E. coli. Diplococos gramnegativos: meningococo o gonococo.' },
      { heading: 'Cultivo y antibiograma', body: 'El cultivo identifica el microorganismo y su sensibilidad. Las muestras deben tomarse antes del antibiótico siempre que no lo retrasen.' },
    ],
    related: ['meningitis', 'neumonia', 'sepsis'], references: ['harrison21'],
  },
  {
    id: 'patologia', discipline: 'Patología', title: 'Inflamación aguda y crónica',
    summary: 'La respuesta del tejido vivo a la lesión, base de muchos signos clínicos.',
    sections: [
      { heading: 'Signos clásicos', body: 'Rubor, calor, tumor, dolor y pérdida de función. Se deben a la vasodilatación, al aumento de la permeabilidad y a la llegada de leucocitos.' },
      { heading: 'Mediadores', body: 'Histamina, prostaglandinas, citoquinas. La PCR es un reactante de fase aguda hepático inducido por la IL-6: indica inflamación, pero no su causa.' },
      { heading: 'Evolución', body: 'Resolución, absceso, fibrosis o cronificación. En la inflamación crónica predominan linfocitos y macrófagos.' },
    ],
    related: ['interpretacion-laboratorio', 'pericarditis'], references: ['robbins10'],
  },
  {
    id: 'farmacologia', discipline: 'Farmacología básica', title: 'Principios de farmacología para el razonamiento clínico',
    summary: 'Ventana terapéutica, interacciones y fármacos que causan enfermedad.',
    sections: [
      { heading: 'Farmacocinética', body: 'Absorción, distribución, metabolismo y eliminación. La insuficiencia renal prolonga el efecto de fármacos de eliminación renal, como algunas sulfonilureas.' },
      { heading: 'Iatrogenia', body: 'Revisar la medicación es parte del diagnóstico: AINE + IECA + diurético dañan el riñón; los anticoagulantes y AINE favorecen el sangrado.' },
      { heading: 'Nota de seguridad', body: 'Esta aplicación no indica dosis para uso real. Las pautas cambian y dependen de cada paciente: consulte siempre fuentes oficiales actualizadas.' },
    ],
    related: ['lesion-renal-aguda', 'hipoglucemia', 'hemorragia-digestiva'], references: ['harrison21'],
  },
  {
    id: 'semiologia', discipline: 'Semiología', title: 'Síntomas, signos y síndromes',
    summary: 'La gramática de la medicina clínica.',
    sections: [
      { heading: 'Síntoma y signo', body: 'El síntoma es lo que refiere el paciente (dolor, disnea); el signo es lo que se observa o mide (crepitantes, fiebre). Un síndrome es un conjunto que aparece junto y orienta a varias causas.' },
      { heading: 'Anamnesis', body: 'Para el dolor: inicio, localización, irradiación, carácter, intensidad, factores que lo modifican, síntomas acompañantes y evolución.' },
      { heading: 'Exploración', body: 'Inspección, palpación, percusión y auscultación, de forma sistemática y comparando lados.' },
    ],
    related: ['razonamiento-clinico'], references: ['bates13'],
  },
  {
    id: 'diagnostico-clinico', discipline: 'Diagnóstico clínico', title: 'Del problema al diagnóstico',
    summary: 'Representación del problema, diferencial y verificación.',
    sections: [
      { heading: 'Representación del problema', body: 'Resumir el caso en una frase con términos semiológicos («mujer joven con dolor pélvico agudo, prueba de embarazo positiva e inestabilidad») activa los esquemas diagnósticos correctos.' },
      { heading: 'Diferencial ordenado', body: 'Ordenar por probabilidad, pero no perder de vista lo grave y tratable aunque sea menos probable.' },
      { heading: 'Verificación', body: 'Comprobar que el diagnóstico explica todos los datos relevantes; si algo no encaja, reconsiderar.' },
    ],
    related: ['razonamiento-clinico'], references: ['harrison21'],
  },
  {
    id: 'laboratorio', discipline: 'Interpretación de laboratorio', title: 'Intervalos de referencia y variabilidad',
    summary: 'Cómo leer un resultado sin sobre ni infrainterpretarlo.',
    sections: [
      { heading: 'Intervalos de referencia', body: 'Suelen abarcar el 95 % central de una población sana. Dependen del método, del laboratorio, de la edad, del sexo y de situaciones como el embarazo. Los valores de esta aplicación son orientativos.' },
      { heading: 'Variabilidad', body: 'Hay variabilidad biológica (intraindividual) y analítica. Un cambio pequeño entre dos determinaciones puede no ser significativo.' },
      { heading: 'Contexto', body: 'Un resultado se interpreta con la probabilidad pretest. Las pruebas sin indicación generan hallazgos incidentales y falsos positivos.' },
    ],
    related: ['interpretacion-laboratorio', 'gasometria'], references: ['harrison21'],
  },
];

export function getArticle(id: string): Article | undefined {
  return ARTICLES.find((a) => a.id === id);
}
