# Arquitectura

## Stack
React 19 + TypeScript 6 (estricto) + Vite 8 · React Router 7 · Three.js 0.187 + React Three Fiber 9 + Drei 10 · Zustand 5 · IndexedDB (idb) · Tailwind CSS 4 con tokens propios · vite-plugin-pwa (Workbox) · Vitest 5 · Playwright + axe-core.
Gráficas: componente SVG propio (`src/components/LineChart.tsx`) en lugar de una biblioteca, para sincronizarlo con la animación 3D sin dependencias adicionales.

## Organización (separación estricta de capas)

```
src/
├── app/                 rutas (carga diferida), layout, navegación, búsqueda ⌘K
├── design-system/       tokens CSS (claro/oscuro), iconos SVG, componentes accesibles
├── types/content.ts     esquemas tipados del contenido
├── data/                CONTENIDO (sin lógica de presentación): anatomía, articulaciones, ejercicios,
│                        lesiones, especialidades, casos, academia, salas, instrumentos, referencias
├── anatomy/             registro de estructuras, capas, regiones y MODELO 3D procedural (model/)
├── simulation-engine/   rig esquelético (cinemática directa, grados de libertad y límites), animación,
│                        apoyo en el suelo, pruebas de rendimiento
├── biomechanics/        modelos mecánicos (Winter), marcha didáctica, y componentes del laboratorio
├── graphics/            barrido geométrico, materiales PBR procedurales, escena, cámara, BodyModel/BodyViewer, importador GLB
├── rehabilitation/      herramientas de las salas
├── assessments/         goniómetro y pruebas funcionales
├── exercises/           reproductor 3D y constructor de sesiones
├── academy/             estadísticas y barajado con semilla
├── tutor/               motor determinista del tutor
├── injuries/            animación conceptual de reparación tisular
├── services/            persistencia (IndexedDB) e índice de búsqueda
├── stores/              ajustes y datos de usuario (validación en importación)
├── i18n/                diccionario de interfaz (es, en parcial)
└── pages/               una página por ruta
```

## Motor 3D
1. **Rig** (`simulation-engine/rig.ts`): 58 segmentos (incluidos 15 segmentos digitales por mano), cada uno con origen en su centro articular de reposo. 53 grados de libertad con límites de referencia (AAOS). Ritmo escapulohumeral simplificado (~2:1). Cinemática directa con matrices.
2. **Esqueleto** (`anatomy/model/skeleton.ts`): huesos generados por barrido con perfiles de epífisis/diáfisis, elipsoides compuestos (cóndilos, tuberosidades), parches curvos (ilion, escápula), 24 vértebras con apófisis y discos, 12 pares de costillas con cartílagos, y relieve por ruido. Geometría estática por segmento (se transforma con su matriz).
3. **Tejidos blandos** (`anatomy/model/softTissue.ts`): 312 hebras (músculos, tendones, ligamentos, meniscos, nervios, vasos, fascias y piel) definidas por anclajes en distintos segmentos. Cada fotograma se recalculan sus trayectorias y geometría **en sitio** (sin crear objetos), con normales analíticas: ~9 ms por fotograma para el cuerpo completo en la prueba de rendimiento (Node), y solo se actualizan las hebras visibles.
4. **Materiales** (`graphics/materials.ts`): MeshPhysicalMaterial diferenciado por tejido (hueso, músculo con fibras, tendón/ligamento nacarado, cartílago translúcido, nervio, arteria, vena, piel con sheen, fascia). Mapas normales generados en `<canvas>` (sin descargas). En calidad Eficiente se usa MeshStandardMaterial.
5. **Escena** (`graphics/scene`): renderizado bajo demanda (`frameloop="demand"`), iluminación de estudio generada localmente, sombras PCF y de contacto según el perfil, mapeo tonal ACES, recortes con planos de clipping, recuperación tras pérdida de contexto WebGL y alternativa textual sin WebGL.

## Datos y estado
- Contenido estático en módulos TypeScript tipados, validados por `src/data/content.test.ts` (referencias cruzadas, DOF válidos, referencias bibliográficas existentes, casos ficticios, preguntas bien formadas).
- `useSettings` y `useUser` (Zustand) persisten en IndexedDB; la importación se valida campo por campo.
- Nada se envía a servidores. El índice de búsqueda se carga de forma diferida.

## Rendimiento
- División de código por ruta; Three.js y R3F en fragmentos separados; el paquete inicial es ~42 KB comprimido.
- Los modelos procedurales se generan al abrir la primera escena 3D y se memorizan por perfil de calidad.
- Perfiles gráficos con resolución, sombras, subdivisión y tamaño de texturas ajustables.

## Tutor y futura integración de un modelo local
El tutor (`src/tutor/engine.ts`) expone `answer(pregunta) → TutorAnswer`. Una futura integración opcional con un modelo local (p. ej., WebLLM) puede implementarse como otro proveedor con la misma interfaz, cargado bajo demanda y desactivado por defecto, sin cambiar el resto de la app.
