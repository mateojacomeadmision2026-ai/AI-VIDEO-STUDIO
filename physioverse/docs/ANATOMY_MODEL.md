# Modelo anatómico 3D

## Qué es
Un modelo **procedural**: todas las formas se generan por código a partir de coordenadas de reposo escritas a mano para un adulto de ~1,75 m en posición anatómica, usando como guía las descripciones de origen, inserción y relaciones de Moore (2018) y Gray (2020). No es un modelo segmentado de imágenes médicas ni un activo comercial.

## Qué representa bien
- Disposición relativa de huesos, músculos principales, ligamentos de rodilla y tobillo, meniscos, nervios y vasos principales.
- Líneas de acción musculares de origen a inserción, que **se deforman con el movimiento** de las articulaciones (útil para entender qué cruza cada articulación).
- Capas, transparencias, cortes y aislamiento.

## Qué NO representa (limitaciones)
- La forma exacta de cada hueso (cráneo, pelvis, escápula, carpo y tarso están muy simplificados).
- Músculos anchos (glúteo mayor, dorsal ancho, trapecio, pectoral) representados con 2–4 hebras.
- No hay vísceras, ni la mayoría de los músculos pequeños (rotadores profundos de cadera, músculos del pie, intrínsecos completos de la mano, músculos del cuello profundos, pterigoideos…).
- Ejes articulares cardinales simplificados (los reales suelen ser oblicuos); sin rotación automática de la rodilla ni traslación del cóndilo mandibular.
- Sin dispersión subsuperficial real en la piel (se aproxima con *sheen*); la oclusión ambiental se aproxima con sombras de contacto.

## Cómo sustituirlo por activos profesionales
El atlas incluye un importador GLB/GLTF local (pestaña «GLB») que lista mallas y las enlaza con las fichas por nombre. Para integrar un modelo completo:
1. Elegir un activo con licencia compatible (ver `ASSETS_AND_LICENSES.md`).
2. Nombrar las mallas con los identificadores del catálogo (`src/anatomy/registry.ts`).
3. Para que se muevan con el rig, exportar con esqueleto (skinning) cuyos huesos coincidan con los segmentos de `rig.ts`, o asociar cada malla rígida a un segmento.

## Regiones que necesitarían activos adicionales
Cráneo y cara, columna (morfología vertebral real), pelvis, mano y pie (huesos individuales con forma real), musculatura profunda de cadera, pie y cuello, vísceras torácicas y abdominales, plexos nerviosos detallados.
