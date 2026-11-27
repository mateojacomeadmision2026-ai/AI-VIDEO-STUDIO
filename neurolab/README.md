# NeuroLab — Sistema nervioso

Aplicación educativa **independiente**, en español y **offline**, de neuroanatomía y neurofisiología, de nivel básico a universitario. PWA instalable (iPhone/iPad con Safari, Windows con Edge/Chrome). Sin CDN, sin API, sin cuentas y sin IA en ejecución: todo (código, datos, modelo 3D, iconos) se sirve desde la propia app.

> ⚠️ Contenido educativo en **borrador**, pendiente de revisión experta. **No** es una herramienta clínica ni diagnóstica. Los diagramas y el modelo 3D son **esquemas funcionales simplificados**, no neuroimagen ni mallas anatómicas reales.

## Inicio rápido

```bash
npm install
npm run dev          # desarrollo en http://localhost:5173
npm run build        # build de producción en dist/
npm run serve        # sirve dist/ en http://localhost:4173
npm test             # Vitest (66 pruebas)
npm run test:e2e     # build + build "next" + Playwright (38 pruebas)
```

Regenerar recursos propios: `npm run gen:models` (GLB esquemático) y `npm run gen:icons` (PNG de iconos con el Chromium local).

## Qué incluye

| Módulo | Contenido |
|---|---|
| Fichas | 142 fichas (83 de regiones/núcleos/conceptos + 12 pares craneales + 31 pares espinales + 4 plexos + 12 vías) con ID, nombre es/la, sinónimos, región, descripción, relaciones, función, irrigación, drenaje, histología, embriología, variantes, clínica, origen real/aparente, trayecto, ramas, modalidad, territorio, fuentes y estado de revisión |
| Atlas 2D | Esquemas SVG lateral, mediosagital, coronal, axial y médula, con capas, selección por clic/teclado, aislamiento y etiquetas |
| Atlas 3D | Three.js + React Three Fiber, GLB propio en 2 niveles de detalle, rotar/zoom, selección, aislamiento, transparencia, capas, etiquetas, cortes sagital/axial/coronal; carga diferida y modo 2D ligero |
| Laboratorios (8) | Cortes · LCR con obstrucciones · pares craneales (explorar/identificar) · arco reflejo · potencial de acción (Hodgkin-Huxley + Nernst/Goldman) · sinapsis y sumación · vías con decusaciones · localizador educativo de lesiones (directo e inverso) |
| Aprendizaje | 19 lecciones, 232 flashcards con repetición espaciada (SM-2), 60 preguntas con explicación de cada error, identificación visual, 8 casos, glosario (70), tutor offline basado en reglas |
| Mi estudio | Notas, favoritos, progreso, exportación imprimible, copia de seguridad JSON (exportar/importar), almacenamiento persistente |

## Arquitectura

- **React 19 + TypeScript + Vite 7**; enrutado por hash (funciona en cualquier subcarpeta y offline).
- **Datos**: JSON locales en `src/data/` (validados por pruebas). Motores en `src/lib/` (búsqueda, SRS, lesiones, HH, LCR, reflejo, sinapsis, tutor).
- **Persistencia**: IndexedDB propia (`neurolab`) mediante `idb`; copia de seguridad JSON.
- **PWA**: `vite-plugin-pwa` en modo `injectManifest` con SW propio (`src/sw.ts`), caché `neurolab-precache-<versión>`, limpieza de cachés antiguas, actualización con aviso.
- **3D**: `scripts/build-schematic-glb.mjs` genera `public/models/*.glb` + `manifest.json`; `src/atlas3d/Viewer3D.tsx` se carga solo al abrir el atlas 3D.

## Documentación

- [docs/INSTALACION.md](docs/INSTALACION.md) — despliegue e instalación en iPhone/iPad/Windows.
- [docs/INFORME.md](docs/INFORME.md) — pruebas, dispositivos, rendimiento, tamaños y **limitaciones**.
- [docs/FUENTES-Y-LICENCIAS.md](docs/FUENTES-Y-LICENCIAS.md) — estado de cada fuente y licencia.
- [docs/MODELOS-3D.md](docs/MODELOS-3D.md) — modelo esquemático actual y procedimiento para importar mallas reales.
- Inventario de cobertura: dentro de la app en **Cobertura** (`#/cobertura`), datos en `src/data/coverage.json`.
