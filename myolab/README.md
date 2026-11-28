# MyoLab — Sistema muscular: miología y movimiento

Aplicación educativa independiente (PWA) en español, de nivel básico a universitario: atlas regional y fichas musculares, laboratorios interactivos, lecciones, repaso con repetición espaciada, casos educativos y tutor offline basado en reglas. Funciona **sin conexión** tras la primera carga y **no usa CDN, API, cuentas, analítica ni IA externa** en ejecución.

> Estado del contenido: **borrador sin revisión experta**. No es una herramienta clínica. Ver [docs/INFORME.md](docs/INFORME.md).

## Puesta en marcha

Requisitos: Node.js 20+ (probado con 22).

```bash
npm install
```

```bash
npm run dev
```

Build de producción (TypeScript + Vite + Service Worker versionado en `dist/`):

```bash
npm run build
```

```bash
npm run preview
```

## Instalación como app

`dist/` es un sitio estático: puede servirse desde cualquier servidor HTTPS (o `localhost`) y en cualquier subruta (rutas relativas, `scope: "./"`). La primera visita debe hacerse con conexión; el Service Worker descarga entonces todos los recursos (≈2,5 MB, incluidos los módulos 3D y el decodificador DRACO).

- **iPhone / iPad (Safari):** Compartir → «Añadir a pantalla de inicio».
- **Windows (Edge / Chrome):** icono «Instalar» en la barra de direcciones, o menú → «Aplicaciones» → «Instalar MyoLab». En Ajustes de la app aparece también un botón «Instalar» cuando el navegador lo ofrece.
- MyoLab tiene manifiesto, iconos, ámbito, caché (`myolab-<versión>`) e IndexedDB (`myolab`) propios; no depende de ninguna otra app y se instala por separado.
- Actualizaciones: al publicar un nuevo build cambia la versión del SW; la app muestra «Hay una nueva versión» y el usuario decide cuándo aplicarla. Solo se borran cachés `myolab-*` antiguas.

## Respaldo de datos

Progreso, notas, favoritos, tarjetas y ajustes se guardan en IndexedDB del navegador, que **puede liberar ese espacio** (especialmente iOS). En *Mi estudio* → «Exportar respaldo (JSON)» / «Importar respaldo» (combinar o reemplazar). En *Ajustes* se puede solicitar almacenamiento persistente. Los modelos 3D importados no se incluyen en el respaldo (conserva el GLB original).

## Pruebas

```bash
npm test
```

```bash
npm run build && npx playwright test --trace off
```

- Vitest (40 pruebas): validación de datos (origen/inserción, lado, nervio, acciones por articulación, antagonistas/sinergistas), límites articulares, modelos físicos, SM-2, generador de preguntas, tutor, búsqueda, nombres de malla 3D, IndexedDB y respaldo, renderizado de interfaz.
- Playwright (70 pruebas, Chromium): navegación, búsqueda, selección en atlas y en 3D, persistencia, exportación/importación, laboratorios, accesibilidad con axe-core (claro y oscuro), viewport iPhone/iPad/escritorio, rendimiento de carga inicial, instalación del SW, **recarga en modo avión** y **actualización de caché**.

## Arquitectura

| Capa | Tecnología |
|---|---|
| UI | React 19 + TypeScript + Vite 6; enrutado por hash propio (funciona offline y en cualquier subruta) |
| 3D | three.js + React Three Fiber + drei (OrbitControls, Html); GLTFLoader con DRACO/meshopt locales; carga diferida |
| Diagramas | SVG propios (mapa corporal, sarcómero, articulaciones, palancas, UNM) |
| Datos | JSON locales en `src/data/` (130 músculos, 44 nervios, 18 articulaciones/funciones, 17 lecciones, 64 términos, 9 casos) |
| Persistencia | IndexedDB (envoltorio propio en `src/lib/db.ts`) |
| PWA | `public/manifest.webmanifest` + Service Worker propio (`src/sw-template.js`, lista de precarga y versión = hash del build inyectados por `vite.config.ts`) |

Estructura: `src/data` (contenido y tipos), `src/lib` (validación, cinemática, física, SRS, quiz, tutor, búsqueda, respaldo, SW), `src/components`, `src/pages`, `src/labs`, `src/three`, `tests/unit`, `tests/e2e`, `scripts`.

## Editar contenido

Las fichas están en `src/data/muscles/*.json`. Tras cualquier cambio ejecuta `npm test`: el validador (`src/lib/validate.ts`) rechaza fichas con origen = inserción, nervios o movimientos inexistentes, antagonistas sin movimiento opuesto en la misma articulación o sinergistas sin movimiento compartido. La misma validación se muestra en la app (*Cobertura y validación* y al pie de cada ficha). Cambia `review` a `revisado-experto` solo con registro de revisión.

## Modelos 3D

No se incluyen mallas anatómicas (ver informe). Procedimiento para añadirlas con licencia válida: [docs/MODELOS.md](docs/MODELOS.md).
