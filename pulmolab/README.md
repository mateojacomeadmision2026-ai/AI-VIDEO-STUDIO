# PulmoLab

Aplicación educativa **independiente y offline** de anatomía pulmonar, vías respiratorias y fisiología de la ventilación, en español, de nivel básico a universitario.

- **Stack:** React 19 + TypeScript + Vite 8, Three.js + React Three Fiber (atlas 3D), SVG (atlas 2D y diagramas), JSON local (contenido), IndexedDB (datos del usuario), PWA con Service Worker propio y caché versionada.
- **Sin dependencias en ejecución:** no hay CDN, API, cuentas, analítica ni IA externa. Fuentes del sistema, iconos SVG propios, modelos GLB servidos localmente.
- **Estado del contenido:** borrador pendiente de revisión experta (marcado en cada ficha). No es una herramienta clínica.

## Funcionalidades

| Área | Qué incluye |
|---|---|
| Atlas 3D | Modelo GLB esquemático con 2 niveles de detalle (carga progresiva LOD0 → LOD1), rotación/zoom, selección por segmento/lóbulo/pulmón, aislamiento, transparencia del parénquima, capas (pulmones, cisuras, vía aérea, vasos, diafragma), etiquetas proyectadas, cortes coronal/axial/sagital, vistas predefinidas, lista accesible de estructuras. |
| Atlas 2D (modo ligero) | 12 diagramas SVG interactivos (vista anterior, vías superiores, laringe, árbol bronquial generado desde los datos, segmentos, hilios, pleuras, músculos, acino, barrera alveolocapilar, circulaciones, control). Regiones navegables con teclado. |
| Fichas | 103 fichas (vías, pulmones, lóbulos, cisuras, 18 segmentos, 30 vías bronquiales, pleuras, músculos, vasos, linfáticos, nervios, microanatomía y control) con ID, nombre español/latín, sinónimos, región, descripción, relaciones, función, irrigación, drenaje, inervación, histología, embriología, variantes, clínica, fuentes y estado de revisión. |
| Lecciones | 15 lecciones (básico → universitario) en 4 bloques: vías, pulmones y tórax, microanatomía y fisiología, desarrollo y clínica. |
| Laboratorios | Ventilación (diafragma y caja torácica), espirometría didáctica, difusión alveolar, transporte de gases y curva de la Hb, modelo V/Q, ácido–base. Cada uno lista sus supuestos. |
| Estudio | Flashcards con repetición espaciada (SM-2), 56 preguntas de opción múltiple con explicación de cada opción, identificación visual, 5 casos educativos, glosario (74 términos), notas, favoritos, progreso, informe imprimible. |
| Tutor offline | Respuestas preescritas + búsqueda + reglas pedagógicas (progresión por niveles, repaso pendiente, temas débiles, laboratorios no visitados, recordatorio de copia). Aviso de seguridad ante consultas personales. No es un chatbot generativo. |
| Validación | 52 comprobaciones automáticas (lóbulos, cisuras, segmentos, árbol bronquial, lateralidad, relaciones hiliares, modelo 3D, unidades de volúmenes, curvas, integridad del contenido), visibles en la app y ejecutadas en Vitest. |

## Desarrollo

```bash
npm install
```

```bash
npm run dev
```

Scripts:

- `npm run model` — regenera `public/models/*.glb` y `model-manifest.json` desde `src/data/model-spec.json`.
- `npm run icons` — regenera los iconos PNG desde `public/icons/favicon.svg` (usa Chromium de Playwright).
- `npm run build` — comprobación de tipos y build de producción en `dist/` (genera `sw.js` con la lista de precaché y el nombre de caché versionado).
- `npm test` — pruebas unitarias (Vitest).
- `npm run e2e` — pruebas end-to-end (Playwright; requiere `npm run build` antes).

## Despliegue

`dist/` es un sitio estático. Sirve la carpeta por **HTTPS** (requisito de los Service Workers, salvo `localhost`) desde cualquier subruta: `base`, `scope` y `start_url` son relativos (`./`). Ver [docs/INSTALACION.md](docs/INSTALACION.md).

## Documentación

- [docs/INSTALACION.md](docs/INSTALACION.md) — instalación en iPhone/iPad y Windows, uso offline, actualizaciones y respaldo.
- [docs/COBERTURA.md](docs/COBERTURA.md) — inventario esperado / implementado / verificado / pendiente.
- [docs/FUENTES_Y_LICENCIAS.md](docs/FUENTES_Y_LICENCIAS.md) — fuentes, licencias, atribuciones y recursos no importados.
- [docs/PRUEBAS.md](docs/PRUEBAS.md) — pruebas ejecutadas, resultados, tamaños y rendimiento.
- [docs/LIMITACIONES.md](docs/LIMITACIONES.md) — limitaciones conocidas y dispositivos no probados.

## Estructura

```
src/
  data/          JSON de contenido (fichas, segmentos, lecciones, preguntas, casos, glosario, tutor, fuentes, especificación del modelo)
  content/       carga, tipos, expansión de segmentos, inventario de cobertura
  validation/    comprobaciones automáticas
  lib/           fisiología, búsqueda, SRS, IndexedDB, copia de seguridad, tutor
  atlas/         diagramas SVG y visor 3D
  labs/          laboratorios
  pages/         pantallas
  sw/            Service Worker (plantilla) y registro
scripts/         generación del modelo GLB y de los iconos
tests/unit       Vitest
tests/e2e        Playwright (+ servidor estático de pruebas)
```
