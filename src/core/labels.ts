import type { RegionId, Side, SystemId } from "./types";

export interface SystemMeta {
  id: SystemId;
  label: string;
  /** Color base del material (sRGB). */
  color: string;
  /** Archivo GLB en /public/models. */
  file: string;
  description: string;
  /** Visible al abrir el atlas por primera vez. */
  defaultVisible: boolean;
}

/** Orden de presentación de los sistemas corporales. */
export const SYSTEMS: SystemMeta[] = [
  { id: "skeletal", label: "Esquelético", color: "#e8dfcc", file: "skeletal.glb", defaultVisible: true,
    description: "Huesos, cartílagos costales y discos intervertebrales." },
  { id: "muscular", label: "Muscular", color: "#b5473f", file: "muscular.glb", defaultVisible: false,
    description: "Músculos esqueléticos, tendones y aponeurosis." },
  { id: "nervous", label: "Nervioso", color: "#e2c25a", file: "nervous.glb", defaultVisible: false,
    description: "Encéfalo, tronco del encéfalo, cerebelo y vías ópticas." },
  { id: "cardiovascular", label: "Cardiovascular", color: "#c2363b", file: "cardiovascular.glb", defaultVisible: false,
    description: "Corazón, grandes arterias y venas." },
  { id: "respiratory", label: "Respiratorio", color: "#d99aa0", file: "respiratory.glb", defaultVisible: false,
    description: "Cartílagos nasales, cartílago tiroides, tráquea, bronquios y pulmones." },
  { id: "digestive", label: "Digestivo", color: "#c98b62", file: "digestive.glb", defaultVisible: false,
    description: "Labios, dientes, encías, tubo digestivo, hígado, vesícula y páncreas." },
  { id: "urinary", label: "Urinario", color: "#d1b056", file: "urinary.glb", defaultVisible: false,
    description: "Riñones, uréteres, vejiga y uretra." },
  { id: "reproductive", label: "Reproductor", color: "#c77fa0", file: "reproductive.glb", defaultVisible: false,
    description: "Órganos genitales (modelo masculino de BodyParts3D)." },
  { id: "endocrine", label: "Endocrino", color: "#8fbf6a", file: "endocrine.glb", defaultVisible: false,
    description: "Glándulas suprarrenales, hipófisis y glándula pineal." },
  { id: "lymphatic", label: "Linfático", color: "#7aa8c9", file: "lymphatic.glb", defaultVisible: false,
    description: "Bazo y timo." },
  { id: "sense", label: "Órganos de los sentidos", color: "#d9a7b8", file: "sense.glb", defaultVisible: false,
    description: "Globos oculares y oreja (pabellón auricular)." },
  { id: "integumentary", label: "Tegumentario (piel)", color: "#d7b49e", file: "integumentary.glb", defaultVisible: false,
    description: "Piel completa como capa superficial semitransparente." },
];

export const SYSTEM_BY_ID: Record<SystemId, SystemMeta> = Object.fromEntries(
  SYSTEMS.map((s) => [s.id, s]),
) as Record<SystemId, SystemMeta>;

export const REGIONS: { id: RegionId; label: string }[] = [
  { id: "head", label: "Cabeza" },
  { id: "neck", label: "Cuello" },
  { id: "thorax", label: "Tórax" },
  { id: "abdomen", label: "Abdomen" },
  { id: "pelvis", label: "Pelvis y periné" },
  { id: "back", label: "Espalda" },
  { id: "upper_limb", label: "Miembro superior" },
  { id: "lower_limb", label: "Miembro inferior" },
  { id: "multiple", label: "Varias regiones" },
];

export const REGION_LABEL: Record<RegionId, string> = Object.fromEntries(
  REGIONS.map((r) => [r.id, r.label]),
) as Record<RegionId, string>;

export const SIDE_LABEL: Record<Side, string> = {
  right: "Derecho",
  left: "Izquierdo",
  midline: "Impar / línea media",
};

/** Venas en azul dentro del sistema cardiovascular, por convención didáctica. */
export function structureColor(system: SystemId, nameEn: string): string {
  if (system === "cardiovascular") {
    if (/\bvein|vena cava|venous|sinus\b/.test(nameEn)) return "#3f66b8";
    if (/valve/.test(nameEn)) return "#e7d8c4";
    if (/wall of heart|papillary/.test(nameEn)) return "#a8423e";
  }
  if (system === "skeletal") {
    if (/costal cartilage|intervertebral disk|thyroid cartilage/.test(nameEn)) return "#b9d1d6";
    if (/tooth/.test(nameEn)) return "#f5f1e6";
  }
  if (system === "muscular" && /tendon|aponeurosis|ligament|linea alba|retinaculum|tract|membrane|arch/.test(nameEn)) {
    return "#d8d0bd";
  }
  if (system === "nervous") {
    if (/white matter|corpus callosum|capsule|fornix|commissure|optic/.test(nameEn)) return "#efe6cf";
    if (/ventricle|aqueduct|canal|foramen/.test(nameEn)) return "#6fb4d6";
    if (/eyeball/.test(nameEn)) return "#f0f0ea";
  }
  if (system === "digestive" && /gingiva|labial/.test(nameEn)) return "#d98c8c";
  return SYSTEM_BY_ID[system].color;
}
