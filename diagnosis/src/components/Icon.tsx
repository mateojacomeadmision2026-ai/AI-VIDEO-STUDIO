import {
  Activity, Award, Baby, BookOpen, Bone, Brain, Bug, Droplet, Droplets, Eye, FlaskConical, Flower2, Gauge, GraduationCap,
  HeartPulse, Library, Medal, MessageCircleHeart, Microscope, RotateCcw, Scale, ScanFace, ShieldCheck, Siren, Soup,
  Stethoscope, Wind, type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  Activity, Award, Baby, BookOpen, Bone, Brain, Bug, Droplet, Droplets, Eye, FlaskConical, Flower2, Gauge, GraduationCap,
  HeartPulse, Library, Medal, MessageCircleHeart, Microscope, RotateCcw, Scale, ScanFace, ShieldCheck, Siren, Soup,
  Stethoscope, Wind,
};

/** Icono por nombre (los datos guardan el nombre como texto para seguir siendo serializables). */
export function Icon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const C = MAP[name] ?? Stethoscope;
  return <C size={size} className={className} aria-hidden="true" />;
}
