/** Bibliografía de referencia usada para redactar las fichas. */
export interface Source {
  id: string;
  citation: string;
}

export const SOURCES: Record<string, Source> = {
  moore: {
    id: "moore",
    citation: "Moore KL, Dalley AF, Agur AMR. Anatomía con orientación clínica. 8.ª ed. Wolters Kluwer; 2018.",
  },
  gray: {
    id: "gray",
    citation: "Standring S (ed.). Gray's Anatomy: The Anatomical Basis of Clinical Practice. 42nd ed. Elsevier; 2020.",
  },
  latarjet: {
    id: "latarjet",
    citation: "Latarjet M, Ruiz Liard A. Anatomía humana. 5.ª ed. Editorial Médica Panamericana; 2019.",
  },
  netter: {
    id: "netter",
    citation: "Netter FH. Atlas de anatomía humana. 7.ª ed. Elsevier; 2019.",
  },
  ta2: {
    id: "ta2",
    citation: "FIPAT. Terminologia Anatomica, 2nd ed. Federative International Programme for Anatomical Terminology; 2019.",
  },
  guyton: {
    id: "guyton",
    citation: "Hall JE, Hall ME. Guyton y Hall. Tratado de fisiología médica. 14.ª ed. Elsevier; 2021.",
  },
  ross: {
    id: "ross",
    citation: "Ross MH, Pawlina W. Histología: texto y atlas. 8.ª ed. Wolters Kluwer; 2020.",
  },
  bp3d: {
    id: "bp3d",
    citation:
      "Mitsuhashi N, et al. BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Res. 2009;37:D782-5. doi:10.1093/nar/gkn613",
  },
};
