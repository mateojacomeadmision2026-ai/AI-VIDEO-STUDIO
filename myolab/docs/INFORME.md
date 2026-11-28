# Informe de entrega — MyoLab 1.0.0

Fecha: noviembre de 2026. Ámbito: solo MyoLab (no se ha desarrollado ninguna otra aplicación).

## 1. Qué se entrega

- Código completo (React 19 + TypeScript + Vite 6, three.js + React Three Fiber), en `myolab/`.
- Build de producción reproducible (`npm run build` → `dist/`, ≈2,5 MB, 18 recursos en precarga del Service Worker).
- Contenido local en JSON: 130 fichas musculares, 44 nervios, 18 articulaciones/funciones con 68 movimientos y rangos de referencia, 17 lecciones (básico → universitario), 64 términos de glosario, 9 casos educativos, 10 fuentes catalogadas.
- PWA instalable: manifiesto propio, iconos (192, 512, maskable, apple-touch), ámbito `./`, Service Worker propio con caché versionada `myolab-<versión-hash>`, IndexedDB `myolab`.
- Pruebas: 40 Vitest + 70 Playwright, todas en verde (dos ejecuciones completas consecutivas sin fallos).
- Documentación: `README.md` (instalación y uso), `docs/MODELOS.md` (pipeline 3D y licencias), este informe.

## 2. Inventario de cobertura

«Validación automática OK» = supera las comprobaciones de coherencia (origen ≠ inserción, nervio existente, acción válida por articulación, antagonista con movimiento opuesto en la misma articulación, sinergista con movimiento compartido, lado definido, porciones con O/I y nervio coherente). **No equivale a revisión experta.**

| Región | Esperado | Implementado | Validación automática OK | Revisión experta | Pendiente |
|---|---|---|---|---|---|
| Cabeza | 34 | 20 | 20 | 0 | 14 |
| Cuello | 18 | 12 | 12 | 0 | 6 |
| Espalda | 16 | 8 | 8 | 0 | 8 |
| Tórax | 8 | 4 | 4 | 0 | 4 |
| Abdomen | 7 | 5 | 5 | 0 | 2 |
| Pelvis | 3 | 3 | 3 | 0 | 0 |
| Periné | 8 | 5 | 5 | 0 | 3 |
| Cintura escapular y hombro | 9 | 9 | 9 | 0 | 0 |
| Miembro superior | 35 | 30 | 30 | 0 | 5 |
| Miembro inferior | 50 | 34 | 34 | 0 | 16 |
| **Total** | **188** | **130** | **130** | **0** | **58** |

«Esperado» es una lista curada (implementados + 58 pendientes nombrados en `src/data/expected.json`), no la totalidad de TA2. Los avisos no bloqueantes (relaciones de músculos faciales/perineales sin acción articular; movimientos sin agonista principal registrado como retrusión mandibular o rotación interna de cadera) se listan en la app, en *Cobertura y validación*.

### Funcionalidades

| Requisito | Estado | Evidencia |
|---|---|---|
| Atlas 2D regional, planos superficial/intermedio/profundo, compartimentos | Implementado y probado | E2E (mapa corporal → región → ficha; filtro por plano) |
| Ficha por músculo y porción (ID, latín, sinónimos, O/I, acciones, nervio y raíces, irrigación, drenaje, relaciones, fascias/tendones, embriología, histología, variantes, clínica, fuentes, estado, faltantes) | Implementado y probado | Vitest UI + E2E |
| Movimientos animados por articulación con agonistas/sinergistas/antagonistas/estabilizadores | Implementado y probado | Unit (límites articulares), E2E (ángulo ≤ límite) |
| Disección por planos | Implementado | Esquema por capas; sin prueba E2E específica |
| Simulador de sarcómero (2D y 3D esquemático, longitud–tensión, Ca²⁺, ATP, rigor) | Implementado y probado | Unit + E2E |
| Mapa de inervación por nervio y por raíz, simulación de lesión | Implementado y probado | Unit + E2E |
| Contracciones y fibras; modelo de palanca con supuestos | Implementado y probado | Unit + E2E |
| Visor 3D GLB: rotar, zoom, selección, aislamiento, transparencia, capas, etiquetas, cortes, lado | Implementado y probado con GLB **sintético** | E2E con `tests/fixtures/test-cajas.glb` |
| Mallas anatómicas incluidas | **Pendiente** | Ver §4 |
| Lecciones, histología, fisiología, clínica, glosario | Implementado | E2E de lección |
| Flashcards SM-2, test con explicación de errores, identificación visual, casos | Implementado y probado | Unit + E2E |
| Tutor offline por reglas (no generativo), modo socrático | Implementado y probado | Unit + E2E |
| Notas, favoritos, progreso, exportación/importación JSON, impresión | Implementado y probado | Unit (IndexedDB) + E2E (exportar → borrar → importar) |
| Búsqueda (español, latín, sinónimos, sin tildes) | Implementado y probado | Unit + E2E |
| Modo claro/oscuro, tamaño de texto, reducir movimiento, modo ligero 2D, calidad 3D | Implementado; oscuro y 2D probados | E2E |
| Accesibilidad | Probado con axe-core: 0 violaciones graves/críticas en 10 rutas (claro) y 4 (oscuro), en 3 viewports | E2E |
| PWA: precarga, recarga sin red, módulos 3D sin red, manifiesto, actualización de caché sin borrar cachés ajenas ni datos | Probado | E2E `pwa.spec.ts` |

## 3. Fuentes y licencias

Durante la construcción **no hubo acceso de red** a openstax.org, ifaa.net, dbarchive.biosciencedbc.jp, github.com/Z-Anatomy, humanatlas.io, openanatomy.org ni histologyguide.com. En consecuencia:

- Todo el texto es redacción propia basada en conocimiento anatómico estándar. **No se copió texto, imagen ni malla de terceros.**
- El contraste con cada fuente figura como **pendiente** en la app (*Fuentes y licencias*) y en cada ficha.
- Nombres latinos con forma TA habitual, **no cotejados término a término con TA2**.
- Raíces nerviosas: descripción habitual de los textos, marcadas «no verificadas contra fuente primaria».
- Parámetros físicos (Gordon et al., 1966; Hill, 1938) citados de memoria, con valores marcados como ilustrativos y editables.
- BlueLink: no utilizado (requiere permisos).
- Software: React, three.js, R3F, drei (MIT), servidos localmente; DRACO y meshopt locales; fuentes del sistema; iconos SVG propios.

## 4. Limitaciones conocidas

1. **Sin revisión experta**: todas las fichas están en estado «borrador». No se afirma validación clínica.
2. **Sin mallas anatómicas 3D**: no se inventan; el visor funciona con GLB importados por el usuario (con licencia y atribución obligatorias) o registrados en `public/models/manifest.json`. El script de Blender (`scripts/blender/prepare_mesh.py`) **no se ejecutó** (Blender no disponible).
3. Cobertura muscular parcial (130 de 188 esperados; 58 pendientes nombrados).
4. Las animaciones articulares son esquemas 2D de un solo segmento; movimientos no planares (pulgar, escápula salvo rotación, ojo) se muestran de forma cualitativa. Los ROM son de referencia aproximada.
5. La disección por planos es un esquema por capas, no imágenes de disección.
6. El drenaje venoso se muestra como regla general salvo que la ficha lo especifique; variantes e histología específicas faltan en la mayoría de fichas (marcado en cada ficha).
7. Los modelos 3D importados no se incluyen en el respaldo JSON.
8. El navegador puede liberar IndexedDB; se ofrece petición de almacenamiento persistente y recordatorio de respaldo.

## 5. Dispositivos y rendimiento

| Entorno | Estado |
|---|---|
| Chromium escritorio 1366×860 (Linux, headless) | Probado (todas las pruebas) |
| Viewport iPhone 13 y iPad (gen 7) **emulados en Chromium** | Probado: navegación por pestañas/paneles, sin desbordamiento horizontal, objetivos táctiles ≥ 44 px, accesibilidad |
| Safari/WebKit en iPhone/iPad reales | **No probado** (instalación «Añadir a pantalla de inicio», cuotas de almacenamiento y WebGL en iOS sin verificar) |
| Windows (Edge/Chrome) real | **No probado** |
| Firefox | **No probado** |

Tamaños del build: carga inicial ≈167 KB gzip de JS + 4 KB de CSS; el módulo 3D (≈239 KB gzip) y el visor (≈30 KB gzip) se descargan solo al abrirlos (verificado en E2E: no se solicitan en la portada), aunque el SW los precarga para uso sin conexión. Carga inicial en servidor local < 5 s (umbral de la prueba; valor real del orden de cientos de ms en este entorno, sin red móvil real).

## 6. Próximos pasos recomendados

1. Revisión experta de las 130 fichas y registro de la revisión.
2. Contraste con OpenStax y TA2 cuando haya acceso; completar 58 músculos pendientes.
3. Obtener y optimizar mallas BodyParts3D/Z-Anatomy respetando CC BY-SA; añadir LOD por región.
4. Probar en iPhone, iPad y Windows reales (y WebKit en CI).
