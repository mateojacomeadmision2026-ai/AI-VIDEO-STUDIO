# Preparación e incorporación de modelos 3D

## Estado

MyoLab **no distribuye mallas anatómicas** en esta versión. Las fuentes candidatas (BodyParts3D y Z-Anatomy) no eran accesibles desde el entorno donde se construyó la app, y no se inventan ni aproximan mallas. El visor está implementado y probado con un GLB sintético (`tests/fixtures/test-cajas.glb`, cajas nombradas, no anatómico).

## Fuentes candidatas y licencias (verificar antes de usar)

| Fuente | Licencia declarada | Implicaciones |
|---|---|---|
| BodyParts3D (DBCLS) | CC BY-SA 2.1 JP | Atribución; las obras derivadas (mallas simplificadas, GLB) deben mantener la licencia share-alike. |
| Z-Anatomy | CC BY-SA 4.0 (derivado en parte de BodyParts3D) | Atribución y share-alike; comprobar archivo por archivo. |
| Human Reference Atlas | Varía por recurso | Revisar cada dataset. |
| BlueLink (U. Michigan) | Según permisos | No usar sin permiso explícito. |

Si se redistribuye un GLB derivado dentro de MyoLab, la licencia del modelo (no la del código) aplica a ese archivo: documentarla en `public/models/manifest.json` y en *Fuentes y licencias*.

## Flujo recomendado

1. Descargar el modelo fuente y guardar la licencia y la versión.
2. En Blender (≥ 3.6): importar, conservar los nombres latinos de objeto (TA), aplicar transformaciones, unificar escala (metros), eliminar estructuras no musculares si se desea, y **reducir polígonos** (modificador Decimate) creando niveles de detalle si procede. Script de ayuda: `scripts/blender/prepare_mesh.py` (**no ejecutado en esta entrega**: Blender no estaba disponible; revisar antes de usar).
3. Exportar glTF binario (`.glb`) con compresión DRACO o, tras exportar, optimizar con `gltfpack` (meshopt). MyoLab incluye localmente los decodificadores DRACO (`public/draco/`) y meshopt.
4. Nombrado: `Musculus biceps brachii.l` / `.r` (sufijos `.l`, `.r`, `_L`, `_R`, `(left)`, `(right)`). El visor vincula automáticamente con la ficha por nombre latino o español y muestra el lado. Las capas del visor son los nodos de primer nivel (p. ej. «Plano superficial», «Plano profundo»).
5. Registrar en `public/models/manifest.json`:

```json
{ "models": [ { "id": "zanat-ms", "name": "Miembro superior (Z-Anatomy, simplificado)", "file": "miembro-superior.glb", "license": "CC BY-SA 4.0", "attribution": "Z-Anatomy / BodyParts3D (DBCLS)", "source": "https://github.com/Z-Anatomy/Models-of-human-anatomy", "lod": "~150k triángulos" } ] }
```

6. `npm run build`: el SW precarga el nuevo GLB (tenlo en cuenta para el tamaño de la primera instalación; objetivo < 15 MB por región en móvil).

Como alternativa, cualquier usuario puede **importar un GLB local** desde *Atlas 3D* indicando licencia y atribución; se guarda solo en su dispositivo (IndexedDB).
