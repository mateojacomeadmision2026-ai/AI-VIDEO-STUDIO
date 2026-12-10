export function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

/** En automático: 3D en pantallas medianas/grandes con WebGL; 2D ligero en móviles pequeños. */
export function autoPrefers3D(): boolean {
  return webglAvailable() && Math.min(screen.width, screen.height) >= 600;
}
