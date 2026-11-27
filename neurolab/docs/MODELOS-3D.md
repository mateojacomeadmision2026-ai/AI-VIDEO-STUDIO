# Modelos 3D

## Estado actual: modelo **esquemático** propio

`scripts/build-schematic-glb.mjs` genera con Three.js (en Node) un modelo de **primitivas geométricas** (elipsoides, tubos, cilindros) y lo escribe directamente como **GLB (glTF 2.0 binario)**:

| Archivo | Tamaño | Mallas | Vértices |
|---|---|---|---|
| `public/models/encefalo-esquema-lod0.glb` | ≈340 KB | 31 | ≈12 000 |
| `public/models/encefalo-esquema-lod1.glb` | ≈1,2 MB | 31 | ≈46 000 |

Cada nodo lleva en `extras` su `ficha`, `layer` y `label`, que el visor lee para seleccionar, agrupar por capas y abrir la ficha. `manifest.json` documenta ejes, licencia, hashes SHA-256 y estado (`"status": "esquema"`, `"anatomicallyAccurate": false`).

Este modelo **no es anatomía real**: los lóbulos son particiones de un elipsoide por planos aproximados, los núcleos son elipsoides, etc. Sirve para orientación espacial (relaciones anterior/posterior, medial/lateral, superficial/profundo) y para validar el visor (capas, aislamiento, transparencia, cortes, LOD, carga progresiva y caché offline).

## Pendiente: mallas reales

No se importaron mallas reales porque (a) el entorno de construcción no pudo descargar Z-Anatomy ni BodyParts3D y (b) **Blender no estaba disponible**. Procedimiento previsto (no ejecutado):

1. Descargar Z-Anatomy (`.blend`, CC BY-SA 4.0) y verificar la licencia de cada objeto (excluir los NC si hay uso comercial).
2. En Blender (≥ 3.6): seleccionar las estructuras del SNC; aplicar transformaciones; unificar escala (cm) y ejes (+Y arriba, +Z anterior); renombrar objetos con el ID de ficha (`snc.talamo`…) y añadir *Custom Properties* `ficha`, `layer`, `label` (se exportan como `extras`).
3. Reducir polígonos con *Decimate* para obtener LOD0 (~15 k triángulos totales) y LOD1 (~150 k).
4. Exportar a glTF Binary (`.glb`) con *Custom Properties* activado, sin texturas, con compresión Draco o Meshopt opcional (si se activa, añadir el decodificador **local** al proyecto, nunca desde CDN).
5. Sustituir los archivos en `public/models/`, actualizar `manifest.json` (fuente, licencia, atribución, hash) y `src/data/sources.json` (`imported: true`).
6. Mantener la etiqueta de «esquema» solo donde siga siéndolo, y obtener revisión experta antes de cambiar el estado de revisión.
