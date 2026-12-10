/**
 * Atlas anatómico didáctico. Los modelos son representaciones geométricas simplificadas
 * (esferas, cápsulas, cilindros): orientan sobre la posición relativa de los órganos, no
 * reproducen su forma ni su tamaño exactos.
 */

export type BodySystem = 'cardiovascular' | 'respiratorio' | 'nervioso' | 'digestivo' | 'musculoesqueletico' | 'otros';

export const SYSTEMS: { id: BodySystem; name: string; color: string; description: string }[] = [
  { id: 'cardiovascular', name: 'Cardiovascular', color: '#e5484d', description: 'Corazón y grandes vasos: bombean y distribuyen la sangre.' },
  { id: 'respiratorio', name: 'Respiratorio', color: '#4cc3ff', description: 'Vía aérea y pulmones: intercambio de oxígeno y dióxido de carbono.' },
  { id: 'nervioso', name: 'Nervioso', color: '#b392f0', description: 'Encéfalo y médula espinal: integran información y controlan el organismo.' },
  { id: 'digestivo', name: 'Digestivo', color: '#f5a524', description: 'Tubo digestivo y glándulas anejas: digestión, absorción y metabolismo.' },
  { id: 'musculoesqueletico', name: 'Musculoesquelético', color: '#d8d2c4', description: 'Huesos y articulaciones: soporte, movimiento y hematopoyesis.' },
  { id: 'otros', name: 'Endocrino, renal, reproductor y piel', color: '#3ecf8e', description: 'Glándulas, vía urinaria, aparato reproductor femenino y tegumento.' },
];

export type Shape = 'sphere' | 'capsule' | 'cylinder' | 'box' | 'torus';

export interface Organ {
  id: string;
  name: string;
  system: BodySystem;
  /** Geometría 3D simplificada. Unidades arbitrarias; el cuerpo mide ~1,8 de alto. */
  shape: Shape;
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
  /** Copias especulares (órganos pares) en el eje X. */
  mirrored?: boolean;
  /** Elipse 2D para la vista sin WebGL (viewBox 0 0 200 420). */
  flat: { cx: number; cy: number; rx: number; ry: number };
  /** Animación didáctica opcional. */
  animation?: 'latido' | 'respiracion';
  description: string;
  function: string;
  clinical: string;
  lessons: string[];
}

export const ORGANS: Organ[] = [
  {
    id: 'corazon', name: 'Corazón', system: 'cardiovascular', shape: 'sphere', position: [0.04, 1.2, 0.05], scale: [0.09, 0.11, 0.08], rotation: [0, 0, -0.5],
    flat: { cx: 106, cy: 128, rx: 16, ry: 18 }, animation: 'latido',
    description: 'Órgano muscular de cuatro cavidades situado en el mediastino medio, con la punta dirigida hacia abajo, adelante y a la izquierda.',
    function: 'Bomba doble: el corazón derecho impulsa sangre hacia los pulmones y el izquierdo hacia la circulación sistémica. Su propio tejido se irriga por las arterias coronarias.',
    clinical: 'La oclusión de una coronaria produce un infarto; la cara inferior suele depender de la coronaria derecha. La insuficiencia cardíaca y la pericarditis afectan a su función o a su envoltura.',
    lessons: ['sindrome-coronario', 'insuficiencia-cardiaca', 'pericarditis', 'ecg-basico'],
  },
  {
    id: 'aorta', name: 'Aorta', system: 'cardiovascular', shape: 'cylinder', position: [-0.02, 1.0, -0.04], scale: [0.025, 0.42, 0.025],
    flat: { cx: 97, cy: 170, rx: 4, ry: 60 },
    description: 'Arteria principal del organismo: nace del ventrículo izquierdo, forma un cayado y desciende delante de la columna.',
    function: 'Conduce la sangre oxigenada hacia todo el cuerpo; su elasticidad amortigua la presión de cada latido.',
    clinical: 'La disección aórtica es un diagnóstico diferencial que no debe olvidarse en el dolor torácico intenso; contraindica los antitrombóticos.',
    lessons: ['sindrome-coronario'],
  },
  {
    id: 'traquea', name: 'Tráquea', system: 'respiratorio', shape: 'cylinder', position: [0, 1.4, 0.02], scale: [0.025, 0.12, 0.025],
    flat: { cx: 100, cy: 92, rx: 5, ry: 16 },
    description: 'Tubo cartilaginoso que une la laringe con los bronquios principales.',
    function: 'Conducción del aire; su epitelio ciliado y el moco atrapan partículas.',
    clinical: 'El estridor sugiere obstrucción de la vía aérea superior (p. ej. angioedema en la anafilaxia).',
    lessons: ['anafilaxia', 'abcde'],
  },
  {
    id: 'pulmones', name: 'Pulmones', system: 'respiratorio', shape: 'capsule', position: [0.12, 1.2, 0], scale: [0.08, 0.13, 0.08], mirrored: true,
    flat: { cx: 78, cy: 130, rx: 20, ry: 38 }, animation: 'respiracion',
    description: 'Órganos pares del intercambio gaseoso; el derecho tiene tres lóbulos y el izquierdo dos.',
    function: 'En los alvéolos el oxígeno pasa a la sangre y el CO₂ sale. La ventilación controla la PaCO₂.',
    clinical: 'Neumonía (consolidación), asma (obstrucción reversible), TEP (alteración de la perfusión) y edema pulmonar (insuficiencia cardíaca).',
    lessons: ['neumonia', 'asma', 'tep', 'bronquiolitis', 'gasometria'],
  },
  {
    id: 'cerebro', name: 'Encéfalo', system: 'nervioso', shape: 'sphere', position: [0, 1.68, 0], scale: [0.09, 0.08, 0.1],
    flat: { cx: 100, cy: 38, rx: 26, ry: 24 },
    description: 'Cerebro, cerebelo y tronco del encéfalo, protegidos por el cráneo y las meninges.',
    function: 'Integra la información sensorial, controla el movimiento, el lenguaje, la conciencia y las funciones vitales.',
    clinical: 'El territorio de la arteria cerebral media izquierda controla el lenguaje y el hemicuerpo derecho. La meningitis inflama sus envolturas.',
    lessons: ['ictus', 'meningitis', 'hipoglucemia'],
  },
  {
    id: 'medula-espinal', name: 'Médula espinal', system: 'nervioso', shape: 'cylinder', position: [0, 1.15, -0.09], scale: [0.012, 0.45, 0.012],
    flat: { cx: 100, cy: 160, rx: 3, ry: 80 },
    description: 'Cordón nervioso dentro del canal vertebral, del que salen los nervios raquídeos.',
    function: 'Conduce información motora y sensitiva y media reflejos.',
    clinical: 'Los ganglios de las raíces dorsales albergan el virus varicela-zóster latente; su reactivación sigue un dermatoma.',
    lessons: ['zoster'],
  },
  {
    id: 'estomago', name: 'Estómago', system: 'digestivo', shape: 'capsule', position: [0.07, 0.98, 0.05], scale: [0.06, 0.08, 0.05], rotation: [0, 0, 0.9],
    flat: { cx: 115, cy: 180, rx: 18, ry: 12 },
    description: 'Porción dilatada del tubo digestivo en el hipocondrio y epigastrio izquierdos.',
    function: 'Almacena y mezcla el alimento; secreta ácido y pepsina.',
    clinical: 'La úlcera péptica es causa frecuente de hemorragia digestiva alta (hematemesis, melenas).',
    lessons: ['hemorragia-digestiva'],
  },
  {
    id: 'higado', name: 'Hígado', system: 'digestivo', shape: 'sphere', position: [-0.09, 1.0, 0.03], scale: [0.13, 0.07, 0.08],
    flat: { cx: 82, cy: 178, rx: 26, ry: 14 },
    description: 'Glándula más grande del cuerpo, en el hipocondrio derecho.',
    function: 'Metabolismo de nutrientes y fármacos, síntesis de proteínas (albúmina, factores de coagulación) y producción de bilis.',
    clinical: 'La cirrosis produce hipertensión portal y varices esofágicas, que pueden sangrar.',
    lessons: ['hemorragia-digestiva', 'interpretacion-laboratorio'],
  },
  {
    id: 'pancreas', name: 'Páncreas', system: 'digestivo', shape: 'capsule', position: [0.02, 0.93, -0.03], scale: [0.025, 0.08, 0.025], rotation: [0, 0, 1.4],
    flat: { cx: 104, cy: 196, rx: 18, ry: 5 },
    description: 'Glándula retroperitoneal mixta, detrás del estómago.',
    function: 'Exocrina (enzimas digestivas) y endocrina (insulina y glucagón en los islotes).',
    clinical: 'El déficit de insulina conduce a hiperglucemia y, si es absoluto, a cetoacidosis.',
    lessons: ['crisis-hiperglucemicas', 'hipoglucemia'],
  },
  {
    id: 'intestino-delgado', name: 'Intestino delgado', system: 'digestivo', shape: 'torus', position: [0, 0.83, 0.04], scale: [0.08, 0.08, 0.05],
    flat: { cx: 100, cy: 218, rx: 22, ry: 18 },
    description: 'Duodeno, yeyuno e íleon: varios metros plegados en el centro del abdomen.',
    function: 'Digestión final y absorción de nutrientes; el hierro se absorbe sobre todo en el duodeno.',
    clinical: 'La sangre digerida en el intestino delgado eleva la urea en las hemorragias altas.',
    lessons: ['hemorragia-digestiva', 'anemias'],
  },
  {
    id: 'colon', name: 'Colon', system: 'digestivo', shape: 'torus', position: [0, 0.85, 0.02], scale: [0.13, 0.12, 0.04],
    flat: { cx: 100, cy: 215, rx: 36, ry: 30 },
    description: 'Intestino grueso que enmarca el abdomen: ciego, colon ascendente, transverso, descendente y sigma.',
    function: 'Absorción de agua y electrolitos y almacenamiento de heces.',
    clinical: 'El sangrado oculto de una neoplasia de colon puede causar anemia ferropénica en adultos.',
    lessons: ['anemias', 'abdomen-agudo'],
  },
  {
    id: 'apendice', name: 'Apéndice', system: 'digestivo', shape: 'capsule', position: [-0.1, 0.74, 0.05], scale: [0.012, 0.035, 0.012],
    flat: { cx: 72, cy: 246, rx: 4, ry: 8 },
    description: 'Divertículo ciego del ciego, en la fosa ilíaca derecha (posición variable).',
    function: 'Contiene tejido linfoide; su función exacta es discutida.',
    clinical: 'La apendicitis produce dolor que migra de la región periumbilical a la fosa ilíaca derecha (punto de McBurney).',
    lessons: ['abdomen-agudo'],
  },
  {
    id: 'pelvis', name: 'Pelvis ósea', system: 'musculoesqueletico', shape: 'torus', position: [0, 0.72, -0.02], scale: [0.15, 0.1, 0.08], rotation: [1.3, 0, 0],
    flat: { cx: 100, cy: 255, rx: 42, ry: 18 },
    description: 'Anillo óseo formado por los coxales y el sacro.',
    function: 'Transmite el peso al miembro inferior y protege las vísceras pélvicas.',
    clinical: 'Contiene médula ósea activa en el adulto (cresta ilíaca: lugar habitual del aspirado medular).',
    lessons: ['fractura-cadera', 'leucemias'],
  },
  {
    id: 'femur', name: 'Fémur', system: 'musculoesqueletico', shape: 'cylinder', position: [0.1, 0.42, 0], scale: [0.025, 0.42, 0.025], mirrored: true,
    flat: { cx: 82, cy: 330, rx: 7, ry: 60 },
    description: 'Hueso más largo del cuerpo; su cabeza articula con el acetábulo formando la cadera.',
    function: 'Soporte del peso y palanca para la marcha.',
    clinical: 'La fractura del cuello femoral en personas mayores tras una caída produce acortamiento y rotación externa.',
    lessons: ['fractura-cadera'],
  },
  {
    id: 'medula-osea', name: 'Médula ósea', system: 'musculoesqueletico', shape: 'cylinder', position: [-0.1, 0.42, 0], scale: [0.012, 0.36, 0.012],
    flat: { cx: 118, cy: 330, rx: 3, ry: 50 },
    description: 'Tejido del interior de los huesos; en el adulto la médula activa está en el esqueleto axial y la parte proximal de los huesos largos.',
    function: 'Hematopoyesis: producción de hematíes, leucocitos y plaquetas.',
    clinical: 'En la leucemia aguda los blastos la infiltran y desplazan la hematopoyesis normal: anemia, infecciones y sangrado.',
    lessons: ['leucemias', 'anemias'],
  },
  {
    id: 'tiroides', name: 'Tiroides', system: 'otros', shape: 'torus', position: [0, 1.44, 0.05], scale: [0.035, 0.025, 0.02],
    flat: { cx: 100, cy: 86, rx: 12, ry: 6 },
    description: 'Glándula en forma de mariposa en la cara anterior del cuello.',
    function: 'Produce T4 y T3, que regulan el metabolismo; está controlada por la TSH hipofisaria.',
    clinical: 'La tiroiditis autoinmune es la causa más frecuente de hipotiroidismo en zonas con yodo suficiente.',
    lessons: ['tiroides'],
  },
  {
    id: 'riñones', name: 'Riñones', system: 'otros', shape: 'capsule', position: [0.09, 0.95, -0.07], scale: [0.03, 0.05, 0.025], mirrored: true,
    flat: { cx: 80, cy: 195, rx: 8, ry: 14 },
    description: 'Órganos pares retroperitoneales a ambos lados de la columna lumbar.',
    function: 'Filtran la sangre, regulan agua, electrolitos y equilibrio ácido-base, y producen eritropoyetina.',
    clinical: 'La lesión renal aguda puede ser prerrenal, renal o posrenal; la pielonefritis puede originar sepsis.',
    lessons: ['lesion-renal-aguda', 'sepsis'],
  },
  {
    id: 'vejiga', name: 'Vejiga urinaria', system: 'otros', shape: 'sphere', position: [0, 0.68, 0.05], scale: [0.04, 0.035, 0.035],
    flat: { cx: 100, cy: 262, rx: 10, ry: 8 },
    description: 'Reservorio muscular de la orina detrás de la sínfisis del pubis.',
    function: 'Almacenamiento y vaciado de la orina.',
    clinical: 'La retención urinaria es una causa de lesión renal posrenal; las infecciones ascienden desde aquí al riñón.',
    lessons: ['lesion-renal-aguda', 'sepsis'],
  },
  {
    id: 'utero', name: 'Útero y anejos', system: 'otros', shape: 'sphere', position: [0, 0.72, 0], scale: [0.035, 0.045, 0.03],
    flat: { cx: 100, cy: 248, rx: 9, ry: 10 },
    description: 'Órgano muscular pélvico; las trompas y los ovarios forman los anejos.',
    function: 'Alberga la gestación; la fecundación ocurre normalmente en la trompa.',
    clinical: 'La implantación fuera de la cavidad uterina (generalmente en la trompa) es un embarazo ectópico.',
    lessons: ['embarazo-ectopico'],
  },
  {
    id: 'piel', name: 'Piel', system: 'otros', shape: 'capsule', position: [0, 1.0, 0], scale: [0.2, 0.55, 0.13],
    flat: { cx: 100, cy: 210, rx: 60, ry: 200 },
    description: 'Órgano más extenso: epidermis, dermis e hipodermis.',
    function: 'Barrera, termorregulación, sensibilidad.',
    clinical: 'La distribución de una lesión orienta el diagnóstico: un dermatoma unilateral sugiere herpes zóster; la urticaria generalizada con hipotensión, anafilaxia.',
    lessons: ['zoster', 'anafilaxia', 'dengue'],
  },
];

export function getOrgan(id: string): Organ | undefined {
  return ORGANS.find((o) => o.id === id);
}

export function organsBySystem(system: BodySystem): Organ[] {
  return ORGANS.filter((o) => o.system === system);
}
