export interface Question {
  id: string;
  lesson: string;
  stem: string;
  options: string[];
  answer: number;
  explanation: string;
  /** Concepto erróneo que suele llevar a elegir cada distractor (opcional, por índice). */
  misconceptions?: Partial<Record<number, string>>;
}

type Q = [id: string, lesson: string, stem: string, options: string[], answer: number, explanation: string, misconceptions?: Partial<Record<number, string>>];

const RAW: Q[] = [
  ['rc1', 'razonamiento-clinico', 'Un dímero D negativo en un paciente con probabilidad clínica ALTA de TEP…', ['Descarta el TEP', 'No permite descartar el TEP: hay que hacer imagen', 'Confirma una neumonía', 'Indica trombólisis'], 1, 'Con probabilidad pretest alta, el valor predictivo negativo del dímero D no es suficiente: se pasa directamente a la angio-TC.', { 0: 'Confundir sensibilidad con valor predictivo en cualquier contexto.' }],
  ['rc2', 'razonamiento-clinico', '¿Qué sesgo describe «dejar de buscar en cuanto aparece una explicación plausible»?', ['Anclaje', 'Cierre prematuro', 'Disponibilidad', 'Efecto halo'], 1, 'El cierre prematuro detiene la búsqueda antes de verificar el diagnóstico y es una causa frecuente de error.'],
  ['rc3', 'razonamiento-clinico', 'Ante datos no concluyentes, la actitud más segura es…', ['Elegir el diagnóstico más grave y no reevaluar', 'Declarar una confianza baja/moderada y planificar la reevaluación', 'Pedir todas las pruebas disponibles', 'Dar el alta sin diagnóstico'], 1, 'Reconocer la incertidumbre y planificar la reevaluación protege al paciente sin sobreestudiarlo.'],
  ['ab1', 'abcde', 'En la evaluación ABCDE, ¿en qué letra se incluye la glucemia capilar?', ['A', 'B', 'C', 'D'], 3, 'En D (déficit neurológico) se valora el nivel de conciencia, las pupilas y la glucemia.'],
  ['ab2', 'abcde', 'Encuentras una vía aérea comprometida al iniciar el ABCDE. ¿Qué haces?', ['Sigo con B y vuelvo luego', 'La trato antes de pasar a B', 'Pido una TC', 'Espero al especialista'], 1, 'Cada problema se trata en el momento en que se detecta, siguiendo el orden de amenaza vital.'],
  ['nm1', 'neumonia', '¿Qué componente NO forma parte de CURB-65?', ['Confusión', 'Urea elevada', 'Saturación de oxígeno', 'Edad ≥65 años'], 2, 'CURB-65: Confusión, Urea, frecuencia Respiratoria ≥30, presión arterial Baja (Blood pressure) y edad ≥65. La SpO₂ no está incluida, aunque la hipoxemia por sí sola justifica ingreso.'],
  ['nm2', 'neumonia', 'Soplo tubárico, matidez y aumento de vibraciones vocales sugieren…', ['Neumotórax', 'Derrame pleural', 'Consolidación', 'Broncoespasmo'], 2, 'El tejido consolidado transmite mejor el sonido y es mate a la percusión.', { 1: 'El derrame produce matidez pero DISMINUYE las vibraciones y el murmullo.' }],
  ['as1', 'asma', 'En una crisis asmática grave, una PaCO₂ de 45 mmHg indica…', ['Buena evolución', 'Fatiga muscular y riesgo de fallo respiratorio', 'Alcalosis respiratoria', 'Nada relevante'], 1, 'La hiperventilación debería bajar la PaCO₂; una PaCO₂ normal o alta en plena crisis indica agotamiento.'],
  ['as2', 'asma', '¿Qué fármaco está contraindicado en la crisis asmática?', ['Salbutamol', 'Ipratropio', 'Benzodiacepina', 'Corticoide sistémico'], 2, 'Los sedantes deprimen el impulso respiratorio.'],
  ['gs1', 'gasometria', 'pH 7,25, PaCO₂ 28 mmHg, HCO₃⁻ 12 mEq/L. ¿Trastorno primario?', ['Acidosis respiratoria', 'Acidosis metabólica con compensación respiratoria', 'Alcalosis metabólica', 'Alcalosis respiratoria'], 1, 'pH bajo y HCO₃⁻ bajo: metabólica. La PaCO₂ baja es la compensación (Winter: 1,5 × 12 + 8 = 26 ± 2).'],
  ['gs2', 'gasometria', 'Na 140, Cl 100, HCO₃⁻ 10. El anión gap es…', ['10', '20', '30', '50'], 2, 'AG = Na − (Cl + HCO₃) = 140 − 110 = 30: elevado.'],
  ['gs3', 'gasometria', 'pH 7,52, PaCO₂ 28, HCO₃⁻ 23. Interpretación:', ['Alcalosis respiratoria aguda', 'Alcalosis metabólica', 'Acidosis mixta', 'Normal'], 0, 'pH alto con PaCO₂ baja y bicarbonato normal: alcalosis respiratoria sin compensación renal (aguda).'],
  ['tp1', 'tep', 'Un paciente con TEP e hipotensión mantenida es de…', ['Bajo riesgo', 'Riesgo intermedio-bajo', 'Alto riesgo', 'No se estratifica'], 2, 'La inestabilidad hemodinámica define el TEP de alto riesgo, en el que se considera la reperfusión.'],
  ['tp2', 'tep', 'El hallazgo más frecuente en el ECG del TEP es…', ['Patrón S1Q3T3', 'Taquicardia sinusal', 'Bloqueo de rama izquierda', 'Elevación del ST inferior'], 1, 'El S1Q3T3 es clásico pero poco frecuente y poco sensible.', { 0: 'Es el patrón «de libro», pero aparece en una minoría.' }],
  ['br1', 'bronquiolitis', '¿Cuál de estas medidas SÍ se recomienda en la bronquiolitis?', ['Salbutamol de rutina', 'Corticoides', 'Aspiración nasal y soporte de hidratación', 'Antibiótico empírico'], 2, 'El tratamiento es de soporte.'],
  ['br2', 'bronquiolitis', 'El agente más frecuente de la bronquiolitis es…', ['Rinovirus', 'Virus respiratorio sincitial', 'Streptococcus pneumoniae', 'Bordetella pertussis'], 1, 'El VRS causa la mayoría de los casos en época epidémica.'],
  ['sc1', 'sindrome-coronario', 'Ante un IAMCEST, ¿cuándo se activa la reperfusión?', ['Tras la segunda troponina', 'En cuanto el ECG lo confirma', 'Tras el ecocardiograma', 'A las 24 h'], 1, 'El diagnóstico del IAMCEST es electrocardiográfico; esperar biomarcadores retrasa la reperfusión.'],
  ['sc2', 'sindrome-coronario', '¿Cuándo está indicado el oxígeno en el síndrome coronario agudo?', ['Siempre a alto flujo', 'Si SpO₂ <90 %', 'Nunca', 'Solo en el infarto inferior'], 1, 'El oxígeno rutinario con saturación normal no aporta beneficio.'],
  ['sc3', 'sindrome-coronario', 'Elevación del ST en II, III y aVF sugiere afectación de la cara…', ['Anterior', 'Lateral', 'Inferior', 'Posterior'], 2, 'II, III y aVF exploran la cara inferior, irrigada habitualmente por la coronaria derecha.'],
  ['ec1', 'ecg-basico', 'Con ritmo regular y 4 cuadros grandes entre R y R, la frecuencia es…', ['50 lpm', '75 lpm', '100 lpm', '150 lpm'], 1, '300 / 4 = 75 lpm.'],
  ['ec2', 'ecg-basico', 'Ausencia de ondas P y RR irregularmente irregular sugiere…', ['Flutter auricular', 'Fibrilación auricular', 'Bloqueo AV de primer grado', 'Ritmo sinusal'], 1, 'Son los dos rasgos de la fibrilación auricular.'],
  ['ec3', 'ecg-basico', 'Cada cuadro pequeño del ECG a 25 mm/s equivale a…', ['0,02 s', '0,04 s', '0,20 s', '1 s'], 1, '1 mm = 0,04 s; 5 mm (un cuadro grande) = 0,20 s.'],
  ['ic1', 'insuficiencia-cardiaca', 'El hallazgo más específico de congestión entre estos es…', ['Taquicardia', 'Ingurgitación yugular', 'Fatiga', 'Tos'], 1, 'La presión venosa yugular elevada refleja presiones de llenado altas.'],
  ['ic2', 'insuficiencia-cardiaca', 'Un NT-proBNP <300 pg/mL en disnea aguda…', ['Confirma insuficiencia cardíaca', 'Hace improbable la insuficiencia cardíaca aguda', 'Indica TEP', 'No tiene valor'], 1, 'Su principal utilidad es su alto valor predictivo negativo.'],
  ['pc1', 'pericarditis', 'Primera línea de tratamiento de la pericarditis aguda idiopática:', ['Corticoides', 'AAS/AINE + colchicina', 'Anticoagulación', 'Antibiótico'], 1, 'La colchicina reduce las recurrencias; los corticoides no son de primera elección.'],
  ['pc2', 'pericarditis', '¿Qué hallazgo ECG favorece pericarditis frente a infarto?', ['ST territorial con imagen especular', 'ST difuso cóncavo con descenso del PR', 'Ondas Q nuevas', 'Bloqueo de rama'], 1, 'El patrón difuso sin territorio coronario y el descenso del PR orientan a pericarditis.'],
  ['ic3', 'ictus', '¿Cuál es la primera prueba ante un déficit focal agudo, antes incluso de la TC?', ['Resonancia', 'Glucemia capilar', 'Punción lumbar', 'Ecocardiograma'], 1, 'La hipoglucemia imita al ictus y se descarta en segundos.'],
  ['ic4', 'ictus', 'Para administrar trombólisis, la presión arterial debe estar por debajo de…', ['140/90', '160/100', '185/110', '220/120'], 2, 'Umbral habitual de las guías para la trombólisis intravenosa.'],
  ['ic5', 'ictus', 'La hora de inicio de un ictus que se descubre al despertar se considera…', ['La hora en que se despertó', 'La última vez que se le vio bien', 'La hora de llegada al hospital', 'Desconocida e irrelevante'], 1, 'Se toma la última vez que el paciente estaba asintomático.'],
  ['mn1', 'meningitis', 'LCR turbio, 2000 leucocitos con 90 % neutrófilos, glucosa 20 mg/dL. Sugiere meningitis…', ['Viral', 'Bacteriana', 'Tuberculosa', 'Fúngica'], 1, 'Neutrofilia y glucosa baja son típicas de la meningitis bacteriana.'],
  ['mn2', 'meningitis', 'Si la TC craneal va a retrasar la punción lumbar…', ['Se espera para dar el antibiótico', 'Se administra antibiótico (tras hemocultivos) antes de la TC', 'Se suspende el estudio', 'Se da solo dexametasona'], 1, 'El antibiótico nunca debe retrasarse.'],
  ['sp1', 'sepsis', 'Según Sepsis-3, la sepsis es…', ['Infección con fiebre', 'Infección con disfunción orgánica por respuesta desregulada', 'Bacteriemia', 'SIRS con leucocitosis'], 1, 'La disfunción orgánica (aumento de SOFA ≥2) es el núcleo de la definición.'],
  ['sp2', 'sepsis', 'Vasopresor de primera elección en el shock séptico:', ['Dopamina', 'Noradrenalina', 'Adrenalina', 'Vasopresina'], 1, 'Las guías recomiendan noradrenalina de primera línea.'],
  ['sp3', 'sepsis', '¿Qué valor de lactato forma parte de la definición de shock séptico?', ['>1 mmol/L', '>2 mmol/L', '>4 mmol/L', '>8 mmol/L'], 1, 'Shock séptico: vasopresores para PAM ≥65 y lactato >2 mmol/L pese a volumen adecuado.'],
  ['aa1', 'abdomen-agudo', 'En una mujer de 25 años con dolor en fosa ilíaca derecha, la primera prueba es…', ['TC con contraste', 'β-hCG', 'Colonoscopia', 'Radiografía de abdomen'], 1, 'Descartar embarazo cambia el diagnóstico (ectópico) y la elección de la imagen.'],
  ['aa2', 'abdomen-agudo', '¿Enmascara la analgesia el diagnóstico de abdomen agudo?', ['Sí, siempre', 'No; está recomendada', 'Solo los opioides', 'Solo en niños'], 1, 'Los estudios no muestran que la analgesia empeore la precisión diagnóstica.'],
  ['hd1', 'hemorragia-digestiva', 'Un BUN desproporcionadamente alto respecto a la creatinina en un sangrado sugiere…', ['Origen bajo', 'Origen alto', 'Insuficiencia renal crónica', 'Hemólisis'], 1, 'La digestión y absorción de las proteínas de la sangre en el intestino delgado elevan la urea.'],
  ['hd2', 'hemorragia-digestiva', 'Ante sospecha de varices sangrantes se añade…', ['Solo IBP', 'Vasoactivos y profilaxis antibiótica', 'Transfusión hasta Hb 12', 'Anticoagulación'], 1, 'Son medidas específicas del sangrado varicoso.'],
  ['ch1', 'crisis-hiperglucemicas', 'Antes de iniciar insulina en la cetoacidosis, hay que conocer…', ['La HbA1c', 'El potasio', 'El perfil lipídico', 'La TSH'], 1, 'La insulina introduce potasio en las células y puede causar hipopotasemia grave.'],
  ['ch2', 'crisis-hiperglucemicas', '¿Qué diferencia principalmente el estado hiperosmolar de la cetoacidosis?', ['La glucemia es más baja', 'Poca o ninguna cetosis y mayor osmolaridad', 'Siempre hay fiebre', 'Ocurre solo en niños'], 1, 'El EHH se caracteriza por hiperosmolaridad marcada sin cetoacidosis significativa.'],
  ['hg1', 'hipoglucemia', 'Paciente con GCS 11 y glucemia 35 mg/dL, con vía venosa. Tratamiento:', ['Zumo por boca', 'Glucosa intravenosa', 'Insulina', 'Esperar'], 1, 'Con la conciencia alterada no se da nada por boca.'],
  ['hg2', 'hipoglucemia', '¿Por qué observar varias horas una hipoglucemia por sulfonilurea?', ['Por el riesgo de recurrencia', 'Por alergia', 'Para hacer una TC', 'No hace falta'], 0, 'Su efecto es prolongado, sobre todo con insuficiencia renal.'],
  ['ti1', 'tiroides', 'TSH 25 mUI/L y T4L baja indican…', ['Hipertiroidismo', 'Hipotiroidismo primario', 'Hipotiroidismo central', 'Normalidad'], 1, 'La hipófisis aumenta la TSH ante el déficit de hormona tiroidea.'],
  ['ti2', 'tiroides', 'Tras ajustar la dosis de levotiroxina, la TSH se controla a las…', ['48 h', '1 semana', '6–8 semanas', '1 año'], 2, 'La TSH tarda semanas en alcanzar el nuevo equilibrio.'],
  ['lr1', 'lesion-renal-aguda', 'Orina concentrada con sodio urinario bajo y sedimento anodino sugiere LRA…', ['Prerrenal', 'Por necrosis tubular', 'Glomerular', 'Posrenal'], 0, 'Los túbulos sanos reabsorben ávidamente sodio y agua.'],
  ['lr2', 'lesion-renal-aguda', 'La combinación de IECA + diurético + AINE se asocia a…', ['Hipoglucemia', 'Lesión renal aguda', 'Hipertiroidismo', 'Anemia'], 1, 'Comprometen la autorregulación del filtrado glomerular (el «triple whammy»).'],
  ['an1', 'anemias', 'Anemia con VCM 66 fL y ferritina 5 ng/mL:', ['Talasemia', 'Ferropenia', 'Déficit de B12', 'Hemólisis'], 1, 'La ferritina baja es el marcador más específico de ferropenia.'],
  ['an2', 'anemias', 'Una anemia macrocítica puede deberse a…', ['Ferropenia', 'Déficit de B12', 'Talasemia', 'Sangrado crónico'], 1, 'El déficit de B12 o folato altera la síntesis de ADN y produce macrocitosis.'],
  ['le1', 'leucemias', 'Leucocitos 50 000/µL con 80 % de blastos y fiebre. La defensa frente a infecciones es…', ['Excelente', 'Deficiente: hay pocos neutrófilos maduros', 'Normal', 'No depende de los neutrófilos'], 1, 'Los blastos no son funcionales: se trata como neutropenia febril.'],
  ['le2', 'leucemias', 'Los bastones de Auer son característicos de…', ['LLA', 'LMA', 'Linfoma', 'Anemia ferropénica'], 1, 'Son inclusiones de material granular en blastos mieloides.'],
  ['dg1', 'dengue', '¿Cuándo empieza la fase crítica del dengue?', ['El primer día de fiebre', 'Alrededor de la defervescencia', 'A las 3 semanas', 'Nunca hay fase crítica'], 1, 'Cuando cede la fiebre puede iniciarse la fuga plasmática.'],
  ['dg2', 'dengue', '¿Qué analgésico se recomienda en el dengue?', ['Ibuprofeno', 'Ácido acetilsalicílico', 'Paracetamol', 'Naproxeno'], 2, 'Los AINE y la aspirina aumentan el riesgo de sangrado.'],
  ['dg3', 'dengue', 'Es un signo de alarma del dengue…', ['Exantema', 'Dolor retroocular', 'Vómitos persistentes', 'Mialgias'], 2, 'Los vómitos persistentes están entre los signos de alarma de la OPS/OMS.'],
  ['zs1', 'zoster', 'El antiviral en el herpes zóster se inicia idealmente…', ['En las primeras 72 h del exantema', 'Tras 2 semanas', 'Solo si hay fiebre', 'Nunca'], 0, 'El beneficio es mayor cuanto antes se inicia.'],
  ['fc1', 'fractura-cadera', 'Pierna acortada y en rotación externa tras una caída en una anciana sugiere…', ['Luxación anterior de rodilla', 'Fractura de cadera', 'Esguince de tobillo', 'Ciática'], 1, 'Es la presentación típica de la fractura de cadera.'],
  ['fc2', 'fractura-cadera', 'La cirugía de la fractura de cadera debe realizarse idealmente…', ['En 36–48 h', 'A las 2 semanas', 'Solo si falla el tratamiento conservador', 'Nunca en mayores de 80'], 0, 'La cirugía precoz reduce complicaciones.'],
  ['ee1', 'embarazo-ectopico', 'β-hCG positiva, útero vacío y líquido libre con hipotensión. Conducta:', ['Metotrexato', 'Repetir β-hCG en 48 h', 'Cirugía urgente', 'Alta'], 2, 'Ectópico roto con inestabilidad: quirófano.'],
  ['ee2', 'embarazo-ectopico', 'Un factor de riesgo de embarazo ectópico es…', ['Enfermedad inflamatoria pélvica previa', 'Anemia', 'Hipotiroidismo', 'Asma'], 0, 'El daño tubárico favorece la implantación ectópica.'],
  ['pn1', 'ansiedad-panico', 'Tratamiento de primera línea del trastorno de pánico:', ['Benzodiacepinas a largo plazo', 'TCC e ISRS', 'Betabloqueantes', 'Antipsicóticos'], 1, 'Las benzodiacepinas no se recomiendan como tratamiento del trastorno.'],
  ['pn2', 'ansiedad-panico', 'Una crisis de pánico alcanza su máxima intensidad en…', ['Minutos', 'Horas', 'Días', 'Semanas'], 0, 'Por definición, el pico se alcanza en minutos.'],
  ['af1', 'anafilaxia', 'Primer fármaco en la anafilaxia:', ['Antihistamínico', 'Corticoide', 'Adrenalina IM', 'Salbutamol'], 2, 'La adrenalina intramuscular es la única medida de primera línea que revierte el shock y el edema.'],
  ['af2', 'anafilaxia', 'Paciente con anafilaxia e hipotensión. Posición:', ['Sentado', 'De pie', 'Tumbado con piernas elevadas', 'En prono'], 2, 'Incorporarse puede provocar colapso cardiovascular.'],
  ['il1', 'interpretacion-laboratorio', 'Un intervalo de referencia típico incluye…', ['Al 100 % de los sanos', 'Al 95 % central de una población sana', 'Solo a enfermos', 'Al 50 %'], 1, 'Por eso 1 de cada 20 personas sanas queda fuera del rango en cada prueba.'],
  ['il2', 'interpretacion-laboratorio', 'Al comparar resultados de laboratorio de un mismo paciente es importante…', ['Ignorar el laboratorio de origen', 'Usar los intervalos y métodos del laboratorio que emite el resultado', 'Usar siempre los del libro', 'Ignorar los valores previos'], 1, 'Los intervalos dependen del método y del laboratorio.'],
];

export const QUESTIONS: Question[] = RAW.map(([id, lesson, stem, options, answer, explanation, misconceptions]) => ({
  id,
  lesson,
  stem,
  options,
  answer,
  explanation,
  misconceptions,
}));

export function questionsForLesson(lessonId: string): Question[] {
  return QUESTIONS.filter((q) => q.lesson === lessonId);
}
