/** Puente imperativo con el visor (lo rellena el componente Viewer cuando está montado). */
export const viewerApi: {
  capture: (() => string) | null;
  rotate: ((azimuthDeg: number, polarDeg: number) => void) | null;
  zoom: ((factor: number) => void) | null;
} = { capture: null, rotate: null, zoom: null };
