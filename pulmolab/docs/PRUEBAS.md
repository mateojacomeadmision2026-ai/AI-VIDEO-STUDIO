# Pruebas y resultados

Entorno: Linux (contenedor), Node 22, Chromium headless de Playwright 1.63 (GPU por software). Fecha de ejecución: noviembre de 2026.

## Unitarias (Vitest) — `npm test`

**86 / 86 superadas.**

| Archivo | Cubre |
|---|---|
| `tests/unit/validation.test.ts` | Las 52 comprobaciones de `src/validation/checks.ts`: lóbulos (3/2), cisuras por lado y qué separan, língula, segmentos (S1–S10 derecho; S1+2…S10 izquierdo), bidireccionalidad lóbulo↔segmento, lateralidad, árbol bronquial (padres, raíz en la tráquea, sin ciclos, lateralidad, generaciones, segmentarios en su lóbulo, 3/2 lobares, bronquio derecho más corto/ancho/vertical), relaciones hiliares en el modelo, circulación pulmonar vs bronquial, IDs del GLB ↔ fichas, unidades y sumas de volúmenes, CV ≠ VR y medibilidad, curva de la Hb, espirometría simulada, V/Q, Henderson–Hasselbalch, integridad de lecciones/preguntas/casos/glosario/tutor. |
| `tests/unit/physiology.test.ts` | Mecánica (VT ≈ 500 mL, Ppl −5 → ≈ −7,5 cmH2O, signo de Palv, efecto de la distensibilidad), espirograma entre VR y CPT, FEV1 a 1 s, Fick, equilibrio capilar, desplazamientos de la curva, V/Q (monotonía, shunt que no corrige con O2 vs V/Q baja que sí), gas alveolar, interpretación ácido–base. |
| `tests/unit/learning.test.ts` | SM-2, búsqueda sin acentos (latín, sinónimos, códigos), tutor (respuesta, aviso de seguridad, reglas), mazo, expansión de segmentos, regiones de diagramas ↔ fichas, árbol 2D, cobertura. |
| `tests/unit/storage.test.ts` | IndexedDB (fake-indexeddb), exportación/importación ida y vuelta, rechazo de archivos inválidos sin modificar datos. |

## End-to-end (Playwright) — `npm run build && npm run e2e`

**45 / 45 superadas** (15 pruebas × 3 perfiles: escritorio Windows 1366×768, iPhone 13 emulado, iPad 7.ª gen. emulado; todos en Chromium).

- Navegación por barra lateral (escritorio) y pestañas (móvil); sin errores de consola y **sin peticiones a hosts externos**.
- Sin desplazamiento horizontal en 9 pantallas.
- Búsqueda global (acentos, término latino) y apertura de ficha.
- Selección en el atlas 2D con ratón y con teclado (Enter).
- Atlas 3D: carga del GLB, selección desde la lista accesible, aislamiento y plano de corte.
- Accesibilidad con axe-core en 15 páginas: **0 infracciones *serious*/*critical***. Objetivos de navegación ≥ 44 px.
- Persistencia de favoritos y notas tras recargar.
- Exportación (descarga JSON verificada), borrado, importación y rechazo de archivo inválido.
- Espirometría: aviso «no sirve para diagnosticar», VR y CPT marcados como no medibles, patrón obstructivo con FEV1/FVC < 0,7.
- Preguntas con explicación de la opción elegida y la correcta; flashcards.
- Identificación visual y tutor offline.
- Página de validación sin fallos.
- **Modo avión:** tras instalar el Service Worker, recarga sin red y uso del laboratorio V/Q y del atlas 3D (GLB servido desde caché); la página de instalación indica «listo para usar sin conexión».
- **Actualización de caché:** el servidor de pruebas publica un `sw.js` con versión nueva; aparece el aviso, se aplica, queda una única caché con el nuevo nombre y la nota creada antes sigue existiendo.

## Tamaños (build de producción)

| Recurso | Tamaño |
|---|---|
| Total `dist/` | ≈ 3,2 MB |
| Modelo LOD1 (detallado) | 1 380 KiB |
| three.js + R3F (carga diferida, solo en el atlas 3D) | 922 KiB (≈ 254 KiB gzip) |
| App (contenido + UI) | 373 KiB (≈ 110 KiB gzip) |
| Modelo LOD0 (ligero) | 308 KiB |
| React | 216 KiB (≈ 69 KiB gzip) |

## Rendimiento (`scripts/perf.mjs`, Chromium emulado)

| Perfil | Inicio (load) | Atlas 3D listo | LOD elegido | FPS al rotar* |
|---|---|---|---|---|
| iPhone 13 emulado, CPU ×4 más lenta | 233 ms (FCP 176 ms) | 957 ms | LOD0 | ~43 |
| iPad 7.ª gen. emulado, CPU ×4 más lenta | 231 ms (FCP 180 ms) | 1 307 ms | LOD1 | ~17 |
| Escritorio 1366×768 | 72 ms | 832 ms | LOD1 | ~34 |

\* GPU por software (SwiftShader) en servidor local, sin latencia de red: **no representa** dispositivos reales. En el iPad emulado el LOD alto con GPU por software baja la fluidez; en *Ajustes* puede forzarse el detalle bajo.

## No probado

- Safari/WebKit real en iPhone y iPad (instalación «Añadir a pantalla de inicio», almacenamiento, gestos táctiles, GPU real).
- Windows físico con Edge/Chrome e instalación PWA real.
- Redes lentas reales.
