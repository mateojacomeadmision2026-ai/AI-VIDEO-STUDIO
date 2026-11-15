import React, { createContext, useContext } from "react";
import data from "./timeline.json";

export type TagType =
  | "evidencia"
  | "desarrollo"
  | "hipotesis"
  | "simplificacion"
  | "ilustrativo"
  | "recomendacion";

export type Line = {
  text: string;
  cue: string | null;
  tag: { type: TagType; note?: string } | null;
  from: number;
  to: number;
};

export type SceneData = {
  id: string;
  section: number | null;
  title: string;
  from: number;
  durationInFrames: number;
  lines: Line[];
};

export type Caption = { text: string; from: number; to: number };

export const TIMELINE = data as unknown as {
  fps: number;
  durationInFrames: number;
  scenes: SceneData[];
  captions: Caption[];
};

export const getScene = (id: string): SceneData => {
  const s = TIMELINE.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`Escena desconocida: ${id}`);
  return s;
};

export const SceneContext = createContext<SceneData | null>(null);

export const useScene = (): SceneData => {
  const s = useContext(SceneContext);
  if (!s) throw new Error("useScene fuera de una escena");
  return s;
};

/** Frame (relativo a la escena) en el que empieza la frase con ese cue. */
export const useCue = (cue: string): number => {
  const s = useScene();
  const l = s.lines.find((x) => x.cue === cue);
  if (!l) throw new Error(`Cue "${cue}" no existe en la escena ${s.id}`);
  return l.from;
};

/** Frame en el que termina la frase con ese cue. */
export const useCueEnd = (cue: string): number => {
  const s = useScene();
  const l = s.lines.find((x) => x.cue === cue);
  if (!l) throw new Error(`Cue "${cue}" no existe en la escena ${s.id}`);
  return l.to;
};

/** Mapa con todos los cues de la escena actual. */
export const useCues = (): Record<string, number> => {
  const s = useScene();
  const out: Record<string, number> = {};
  for (const l of s.lines) if (l.cue) out[l.cue] = l.from;
  return out;
};

export const SceneProvider: React.FC<{ scene: SceneData; children: React.ReactNode }> = ({
  scene,
  children,
}) => React.createElement(SceneContext.Provider, { value: scene }, children);
