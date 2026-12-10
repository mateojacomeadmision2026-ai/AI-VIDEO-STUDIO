import type { Reference } from '@/engine/types';

/**
 * Bibliografía. Solo se incluyen obras y guías publicadas, citadas por autor, revista y año.
 * No se añaden DOI para evitar errores de transcripción: búsquelas por título en PubMed o en la
 * web de la sociedad científica. Las guías se actualizan: compruebe siempre la versión vigente.
 */
export const REFERENCES: Reference[] = [
  { id: 'harrison21', type: 'libro', citation: 'Loscalzo J, Fauci A, Kasper D, Hauser S, Longo D, Jameson JL (eds.). Harrison. Principios de Medicina Interna, 21.ª ed. McGraw-Hill; 2022.' },
  { id: 'guyton14', type: 'libro', citation: 'Hall JE, Hall ME. Guyton y Hall. Tratado de fisiología médica, 14.ª ed. Elsevier; 2021.' },
  { id: 'robbins10', type: 'libro', citation: 'Kumar V, Abbas AK, Aster JC. Robbins y Cotran. Patología estructural y funcional, 10.ª ed. Elsevier; 2021.' },
  { id: 'bates13', type: 'libro', citation: 'Bickley LS, Szilagyi PG, Hoffman RM, Soriano RP. Bates. Guía de exploración física e historia clínica, 13.ª ed. Wolters Kluwer; 2021.' },
  { id: 'dsm5tr', type: 'libro', citation: 'American Psychiatric Association. Manual diagnóstico y estadístico de los trastornos mentales (DSM-5-TR). 2022.' },
  { id: 'cap-ats-idsa-2019', type: 'guia', citation: 'Metlay JP, Waterer GW, Long AC, et al. Diagnosis and Treatment of Adults with Community-acquired Pneumonia. An Official Clinical Practice Guideline of the ATS and IDSA. Am J Respir Crit Care Med. 2019;200(7):e45–e67.' },
  { id: 'curb65', type: 'criterio', citation: 'Lim WS, van der Eerden MM, Laing R, et al. Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study. Thorax. 2003;58(5):377–382.' },
  { id: 'esc-sca-2023', type: 'guia', citation: 'Byrne RA, Rossello X, Coughlan JJ, et al. 2023 ESC Guidelines for the management of acute coronary syndromes. Eur Heart J. 2023;44(38):3720–3826.' },
  { id: 'udmi4', type: 'guia', citation: 'Thygesen K, Alpert JS, Jaffe AS, et al. Fourth Universal Definition of Myocardial Infarction (2018). Circulation. 2018;138(20):e618–e651.' },
  { id: 'esc-ic-2021', type: 'guia', citation: 'McDonagh TA, Metra M, Adamo M, et al. 2021 ESC Guidelines for the diagnosis and treatment of acute and chronic heart failure. Eur Heart J. 2021;42(36):3599–3726.' },
  { id: 'esc-pericardio-2015', type: 'guia', citation: 'Adler Y, Charron P, Imazio M, et al. 2015 ESC Guidelines for the diagnosis and management of pericardial diseases. Eur Heart J. 2015;36(42):2921–2964.' },
  { id: 'aha-ictus-2019', type: 'guia', citation: 'Powers WJ, Rabinstein AA, Ackerson T, et al. Guidelines for the Early Management of Patients With Acute Ischemic Stroke: 2019 Update. Stroke. 2019;50(12):e344–e418.' },
  { id: 'escmid-meningitis-2016', type: 'guia', citation: 'van de Beek D, Cabellos C, Dzupova O, et al. ESCMID guideline: diagnosis and treatment of acute bacterial meningitis. Clin Microbiol Infect. 2016;22(Suppl 3):S37–S62.' },
  { id: 'gina', type: 'guia', citation: 'Global Initiative for Asthma (GINA). Global Strategy for Asthma Management and Prevention. Informe actualizado anualmente; disponible en ginasthma.org.', url: 'https://ginasthma.org/reports/' },
  { id: 'esc-tep-2019', type: 'guia', citation: 'Konstantinides SV, Meyer G, Becattini C, et al. 2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism. Eur Heart J. 2020;41(4):543–603.' },
  { id: 'wells-tep', type: 'criterio', citation: 'Wells PS, Anderson DR, Rodger M, et al. Derivation of a simple clinical model to categorize patients probability of pulmonary embolism. Thromb Haemost. 2000;83(3):416–420.' },
  { id: 'alvarado', type: 'criterio', citation: 'Alvarado A. A practical score for the early diagnosis of acute appendicitis. Ann Emerg Med. 1986;15(5):557–564.' },
  { id: 'blatchford', type: 'criterio', citation: 'Blatchford O, Murray WR, Blatchford M. A risk score to predict need for treatment for upper-gastrointestinal haemorrhage. Lancet. 2000;356(9238):1318–1321.' },
  { id: 'ada-crisis-2024', type: 'guia', citation: 'Umpierrez GE, Davis GM, ElSayed NA, et al. Hyperglycemic Crises in Adults With Diabetes: A Consensus Report. Diabetes Care. 2024;47(8):1257–1275.' },
  { id: 'ada-standards', type: 'guia', citation: 'American Diabetes Association. Standards of Care in Diabetes. Diabetes Care, suplemento 1 (actualización anual).', url: 'https://diabetesjournals.org/care/issue' },
  { id: 'ata-hipotiroidismo-2014', type: 'guia', citation: 'Jonklaas J, Bianco AC, Bauer AJ, et al. Guidelines for the treatment of hypothyroidism: prepared by the American Thyroid Association task force on thyroid hormone replacement. Thyroid. 2014;24(12):1670–1751.' },
  { id: 'kdigo-lra-2012', type: 'guia', citation: 'Kidney Disease: Improving Global Outcomes (KDIGO) Acute Kidney Injury Work Group. KDIGO Clinical Practice Guideline for Acute Kidney Injury. Kidney Int Suppl. 2012;2(1):1–138.' },
  { id: 'camaschella-2015', type: 'articulo', citation: 'Camaschella C. Iron-deficiency anemia. N Engl J Med. 2015;372(19):1832–1843.' },
  { id: 'eln-2022', type: 'guia', citation: 'Döhner H, Wei AH, Appelbaum FR, et al. Diagnosis and management of AML in adults: 2022 recommendations from an international expert panel on behalf of the ELN. Blood. 2022;140(12):1345–1377.' },
  { id: 'sepsis3', type: 'criterio', citation: 'Singer M, Deutschman CS, Seymour CW, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):801–810.' },
  { id: 'ssc-2021', type: 'guia', citation: 'Evans L, Rhodes A, Alhazzani W, et al. Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021. Intensive Care Med. 2021;47(11):1181–1247.' },
  { id: 'ops-dengue', type: 'guia', citation: 'Organización Panamericana de la Salud. Dengue: guías para la atención de enfermos en la Región de las Américas, 2.ª ed. Washington, D.C.: OPS; 2016.' },
  { id: 'oms-dengue-2009', type: 'guia', citation: 'World Health Organization. Dengue: guidelines for diagnosis, treatment, prevention and control. Ginebra: OMS; 2009.' },
  { id: 'cohen-zoster-2013', type: 'articulo', citation: 'Cohen JI. Clinical practice: Herpes zoster. N Engl J Med. 2013;369(3):255–263.' },
  { id: 'nice-cadera', type: 'guia', citation: 'National Institute for Health and Care Excellence (NICE). Hip fracture: management. Clinical guideline CG124 (actualizada).', url: 'https://www.nice.org.uk/guidance/cg124' },
  { id: 'aap-bronquiolitis-2014', type: 'guia', citation: 'Ralston SL, Lieberthal AS, Meissner HC, et al. Clinical practice guideline: the diagnosis, management, and prevention of bronchiolitis. Pediatrics. 2014;134(5):e1474–e1502.' },
  { id: 'acog-ectopico-2018', type: 'guia', citation: 'American College of Obstetricians and Gynecologists. ACOG Practice Bulletin No. 193: Tubal Ectopic Pregnancy. Obstet Gynecol. 2018;131(3):e91–e103.' },
  { id: 'wao-anafilaxia-2020', type: 'guia', citation: 'Cardona V, Ansotegui IJ, Ebisawa M, et al. World Allergy Organization Anaphylaxis Guidance 2020. World Allergy Organ J. 2020;13(10):100472.' },
  { id: 'sampson-2006', type: 'criterio', citation: 'Sampson HA, Muñoz-Furlong A, Campbell RL, et al. Second symposium on the definition and management of anaphylaxis: summary report. J Allergy Clin Immunol. 2006;117(2):391–397.' },
  { id: 'gcs-1974', type: 'criterio', citation: 'Teasdale G, Jennett B. Assessment of coma and impaired consciousness. A practical scale. Lancet. 1974;2(7872):81–84.' },
  { id: 'cryer-hipoglucemia', type: 'articulo', citation: 'Cryer PE. Hypoglycemia in type 1 diabetes mellitus. Endocrinol Metab Clin North Am. 2010;39(3):641–654.' },
  { id: 'nice-panico', type: 'guia', citation: 'National Institute for Health and Care Excellence (NICE). Generalised anxiety disorder and panic disorder in adults: management. Clinical guideline CG113.', url: 'https://www.nice.org.uk/guidance/cg113' },
  { id: 'acg-ulcera-2021', type: 'guia', citation: 'Laine L, Barkun AN, Saltzman JR, Martel M, Leontiadis GI. ACG Clinical Guideline: Upper Gastrointestinal and Ulcer Bleeding. Am J Gastroenterol. 2021;116(5):899–917.' },
  { id: 'wses-apendicitis-2020', type: 'guia', citation: 'Di Saverio S, Podda M, De Simone B, et al. Diagnosis and treatment of acute appendicitis: 2020 update of the WSES Jerusalem guidelines. World J Emerg Surg. 2020;15(1):27.' },
];

const byId = new Map(REFERENCES.map((r) => [r.id, r]));
export function getReference(id: string): Reference | undefined {
  return byId.get(id);
}
