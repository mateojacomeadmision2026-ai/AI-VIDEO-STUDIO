# Fuentes, licencias y atribución

## Principio

PulmoLab **solo redistribuye material de elaboración propia** y software con licencia permisiva. Los recursos externos se evaluaron; ninguno se importó porque no se completó la verificación de licencia, atribución y obligaciones (en particular *share-alike*) ni la preparación técnica de las mallas. No se ha inventado ninguna malla, imagen, dato ni cita: los esquemas están marcados como tales.

## Fuentes consultadas como referencia (no redistribuidas)

| Fuente | Licencia (según información pública; reverificar) | Uso | Estado |
|---|---|---|---|
| OpenStax, *Anatomy and Physiology 2e*, cap. 22 (openstax.org) | CC BY 4.0 | Contraste de conceptos básicos/intermedios. Textos de PulmoLab de redacción original; no se copian textos ni figuras. | Contraste general; verificación pasaje a pasaje pendiente. |
| FIPAT, *Terminologia Anatomica* 2.ª ed. (TA2, 2019) (ifaa.net) | Terminología de libre consulta | Términos latinos y equivalencias | Comprobación término a término pendiente. |
| histologyguide.com | Derechos reservados | Solo enlace externo recomendado | No se redistribuye nada. |
| BlueLink (Universidad de Michigan) | Permisos no verificados | Ninguno | Excluido hasta obtener permisos. |

Las fichas citan estas obras como referencias generales; **no se citan páginas** porque no se verificaron pasajes concretos.

## Recursos 3D evaluados y no importados

| Recurso | Licencia declarada (reverificar) | Motivo de no importación | Para importarlo |
|---|---|---|---|
| BodyParts3D (DBCLS) | CC BY-SA 2.1 JP | Requiere preparación de mallas (unión por lóbulos/segmentos, decimación, GLB) en Blender —no disponible en el entorno de construcción— y aceptar que el modelo derivado se distribuya con la misma licencia. | Descargar OBJ de pulmones, bronquios y vasos; preparar en Blender; exportar GLB (Draco/meshopt opcional); nombrar las mallas con los IDs de ficha; añadir atribución en la app. |
| Z-Anatomy (GitHub Z-Anatomy/Models-of-human-anatomy) | CC BY-SA 4.0 | Igual que el anterior. | Igual; el archivo .blend ya trae jerarquía anatómica. |
| Human Reference Atlas (humanatlas.io) | Mayoritariamente CC BY 4.0, por recurso | Selección y verificación por recurso pendientes. | Revisar el órgano de referencia pulmonar y su ficha de licencia. |
| Open Anatomy Project (openanatomy.org) | Variable por atlas | Revisión atlas por atlas pendiente. | — |

## Material propio incluido

- Diagramas SVG (`src/atlas/diagrams.tsx`): ilustraciones esquemáticas propias.
- Modelo 3D (`public/models/pulmones-esquema-lod*.glb`): generado por `scripts/build-schematic-model.mjs` a partir de `src/data/model-spec.json`. **Esquema procedural**, no anatomía escaneada.
- Iconos (`public/icons/`): propios.
- Textos, preguntas, casos y glosario: redacción propia, en borrador.

## Software de terceros en el paquete

| Paquete | Licencia |
|---|---|
| react, react-dom | MIT |
| three (incluye GLTFLoader, OrbitControls, GLTFExporter en el script de build) | MIT |
| @react-three/fiber | MIT |

Herramientas de desarrollo (no se distribuyen): Vite, TypeScript, Vitest, Playwright, @axe-core/playwright (MPL-2.0), fake-indexeddb.
