/**
 * Referencias reales y verificables. No se reproducen textos de estas obras: el contenido
 * de la app es de redacción original, apoyado en el conocimiento recogido en ellas.
 */
export interface Reference {
  id: string;
  citation: string;
  url?: string;
  note?: string;
}

export const REFERENCES: Record<string, Reference> = {
  openstaxAP: {
    id: 'openstaxAP',
    citation: 'Betts JG, et al. Anatomy and Physiology 2e. OpenStax, Rice University; 2022. Licencia CC BY 4.0.',
    url: 'https://openstax.org/details/books/anatomy-and-physiology-2e',
  },
  ta2: {
    id: 'ta2',
    citation: 'Federative International Programme for Anatomical Terminology (FIPAT). Terminologia Anatomica. 2.ª ed. FIPAT.library.dal.ca; 2019.',
    url: 'https://fipat.library.dal.ca/',
  },
  grayStudents: {
    id: 'grayStudents',
    citation: "Drake RL, Vogl AW, Mitchell AWM. Gray's Anatomy for Students. Elsevier (ediciones recientes).",
  },
  moore: {
    id: 'moore',
    citation: 'Moore KL, Dalley AF, Agur AMR. Clinically Oriented Anatomy. Wolters Kluwer (ediciones recientes).',
  },
  whoSafeSurgery: {
    id: 'whoSafeSurgery',
    citation: 'World Health Organization. WHO Guidelines for Safe Surgery 2009: Safe Surgery Saves Lives. Ginebra: OMS; 2009.',
    url: 'https://www.who.int/publications/i/item/9789241598552',
  },
  whoChecklist: {
    id: 'whoChecklist',
    citation: 'World Health Organization. Surgical Safety Checklist (Lista OMS de verificación de la seguridad de la cirugía). 2009.',
    url: 'https://www.who.int/teams/integrated-health-services/patient-safety/research/safe-surgery',
  },
  haynes2009: {
    id: 'haynes2009',
    citation: 'Haynes AB, Weiser TG, Berry WR, et al. A surgical safety checklist to reduce morbidity and mortality in a global population. N Engl J Med. 2009;360(5):491-499.',
    url: 'https://doi.org/10.1056/NEJMsa0810119',
  },
  whoHandHygiene: {
    id: 'whoHandHygiene',
    citation: 'World Health Organization. WHO Guidelines on Hand Hygiene in Health Care. Ginebra: OMS; 2009.',
    url: 'https://www.who.int/publications/i/item/9789241597906',
  },
  whoSSI: {
    id: 'whoSSI',
    citation: 'World Health Organization. Global guidelines for the prevention of surgical site infection. 2.ª ed. Ginebra: OMS; 2018.',
    url: 'https://www.who.int/publications/i/item/9789241550475',
  },
  whoPatientSafety: {
    id: 'whoPatientSafety',
    citation: 'World Health Organization. Patient Safety Curriculum Guide: Multi-professional Edition. Ginebra: OMS; 2011.',
    url: 'https://www.who.int/publications/i/item/9789241501958',
  },
  reznick2006: {
    id: 'reznick2006',
    citation: 'Reznick RK, MacRae H. Teaching surgical skills—changes in the wind. N Engl J Med. 2006;355(25):2664-2669.',
    url: 'https://doi.org/10.1056/NEJMra054785',
  },
  martin1997: {
    id: 'martin1997',
    citation: 'Martin JA, Regehr G, Reznick R, et al. Objective structured assessment of technical skill (OSATS) for surgical residents. Br J Surg. 1997;84(2):273-278.',
    url: 'https://doi.org/10.1046/j.1365-2168.1997.02502.x',
  },
  acsAse: {
    id: 'acsAse',
    citation: 'American College of Surgeons / Association for Surgical Education. ACS/ASE Medical Student Simulation-Based Surgical Skills Curriculum.',
    url: 'https://www.facs.org/for-medical-professionals/education/programs/acsase-medical-student-simulation-based-surgical-skills-curriculum/',
  },
  sabiston: {
    id: 'sabiston',
    citation: 'Townsend CM Jr, Beauchamp RD, Evers BM, Mattox KL. Sabiston Textbook of Surgery. Elsevier (ediciones recientes).',
  },
  jointCommission: {
    id: 'jointCommission',
    citation: 'The Joint Commission. Universal Protocol for Preventing Wrong Site, Wrong Procedure, and Wrong Person Surgery.',
    url: 'https://www.jointcommission.org/',
  },
  nih3d: {
    id: 'nih3d',
    citation: 'NIH 3D (National Institutes of Health). Repositorio de modelos 3D biomédicos; licencia específica para cada recurso.',
    url: 'https://3d.nih.gov/',
    note: 'Consultado como fuente candidata. Esta versión no redistribuye ningún modelo de NIH 3D (ver docs/ASSETS_AND_LICENSES.md).',
  },
};
