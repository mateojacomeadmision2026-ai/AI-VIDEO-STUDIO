# PHYSIOVERSE Ω

**The Ultimate Physiotherapy & Rehabilitation Universe** — plataforma web educativa e interactiva de fisioterapia, anatomía funcional, biomecánica y rehabilitación.

- Gratuita y autónoma: sin cuentas, sin servidor, sin APIs de pago, sin IA externa.
- Funciona sin conexión (PWA) y se puede instalar en iPhone, iPad, Android y escritorio.
- Español latinoamericano (arquitectura preparada para inglés).
- Progreso guardado solo en el dispositivo (IndexedDB), con exportación/importación JSON.

> **Aviso:** PHYSIOVERSE Ω es material de aprendizaje. No diagnostica, no prescribe y no sustituye la valoración de un profesional sanitario. Los casos clínicos son completamente ficticios. El modelo 3D es **procedural y esquemático**: orientado por la anatomía de referencia, pero no es un modelo segmentado de imágenes médicas (ver `docs/ANATOMY_MODEL.md`).

## Módulos

| Módulo | Ruta | Qué hace |
|---|---|---|
| Inicio | `/` | Modelo 3D central con capas, 10 accesos, recorrido guiado de la rodilla, historial, favoritos y progreso |
| Atlas anatómico 3D | `/atlas`, `/atlas/:id` | 117 estructuras (59 músculos, 20 huesos o grupos óseos, 13 ligamentos y tendones, 5 cartílagos/meniscos, 11 nervios, 5 vasos, 3 fascias y piel) en 9 capas; selección por toque, búsqueda, aislar, transparencias, regiones, vistas, cortes sagital/frontal/transversal, origen e inserción, sinergistas/antagonistas, demostración de la acción, lista accesible e importador GLB |
| Especialidades | `/especialidades` | 26 áreas con 12 secciones cada una y nivel de profundidad declarado |
| Centro de rehabilitación | `/rehab` | 8 salas: condiciones guiadas (A), prueba de Fitts con tus movimientos (B), aterrizaje 3D + LSI (C), mecánica respiratoria (D), integración sensorial (E), mano 3D articulada (F), física del agua (G), laboratorio por región (H) |
| Biomecánica | `/biomecanica` | Simulador articular (14 articulaciones, límites AAOS), función muscular, marcha (8 fases, gráficas sincronizadas, patrones didácticos), fuerzas y momentos con ecuaciones, centro de masa y base de sustentación, planos y ejes, comparador |
| Lesiones | `/lesiones` | 14 lesiones en 10 pasos (anatomía → fuentes) con mecanismo animado y animación conceptual de la reparación tisular |
| Evaluación | `/evaluacion` | Goniómetro virtual (esquema y fotografía), dolor 0–10, Borg (sin texto con derechos), TUG, 6MWT con ecuación de referencia, valoración muscular 0–5, apoyo monopodal, observación postural |
| Ejercicios | `/ejercicios` | 42 ejercicios con animación 3D, trayectoria, vistas, cámara lenta, técnica, progresiones, precauciones; filtros por 7 dimensiones; constructor de sesiones (guardar, editar, duplicar, exportar PDF/JSON) |
| Academia | `/academia` | 20 materias, 22 lecciones, 227 preguntas (50 redactadas + 177 generadas de forma determinista a partir de las fichas), modos estudio/examen/repaso, identificación anatómica 3D |
| Casos clínicos | `/casos` | 8 casos ficticios organizados con la CIF, con decisiones y retroalimentación razonada |
| Biblioteca científica | `/evidencia` | 66 referencias reales; 49 artículos verificados contra PubMed (DOI/PMID), 13 libros o documentos institucionales y 4 clásicos marcados como pendientes de verificación, con certeza, tema, resumen original y fecha de revisión |
| Tutor local | `/tutor` | Tutor determinista por reglas (sin modelo de lenguaje) que responde con los datos de las fichas y recomienda temas según tus errores |
| Progreso y ajustes | `/progreso`, `/ajustes` | Estadísticas por materia, historial; tema claro/oscuro, tamaño de texto, movimiento reducido, perfiles gráficos Eficiente/Alto/Ultra, exportar/importar/borrar datos |

Búsqueda universal: botón superior o `⌘K` / `Ctrl+K` / `/`.

## Puesta en marcha

Requisitos: Node.js 20.19+ (probado con 22) y npm.

```bash
cd physioverse
npm install
npm run dev          # http://localhost:5173
npm run build        # producción en dist/ (incluye service worker y manifest)
npm run preview      # sirve dist/
```

### Verificación

```bash
npm run typecheck    # TypeScript estricto
npm run lint         # ESLint
npm run test         # Vitest: integridad del contenido, modelos mecánicos, marcha, tutor, geometría y rendimiento
npm run verify       # las cuatro anteriores + build
npm run test:e2e     # Playwright: flujos principales (escritorio y móvil) + accesibilidad con axe-core
```

Si la versión de Playwright no coincide con el navegador instalado: `PW_CHROMIUM_PATH=/ruta/a/chrome npm run test:e2e`.

## Publicación

Ver `docs/DEPLOY.md` (GitHub Pages, Cloudflare Pages, Netlify, Vercel). El flujo de GitHub Actions del repositorio publica PHYSIOVERSE Ω en `/<repo>/physioverse/` junto a SURGEON X al fusionar en `main`.

## Documentación

- `docs/STATUS.md` — **informe final**: implementado, parcial, limitaciones, pruebas y pendientes.
- `docs/ARCHITECTURE.md` — estructura, estado, motor 3D y flujo de datos.
- `docs/ANATOMY_MODEL.md` — cómo se construye el modelo procedural y qué no representa.
- `docs/SCIENTIFIC_RIGOR.md` — fuentes, verificación de referencias, etiquetas de modelo y datos.
- `docs/ASSETS_AND_LICENSES.md` — recursos 3D, licencias de dependencias e instrumentos.
- `docs/CONTENT_UPDATES.md` — cómo revisar y ampliar contenidos.
- `docs/DEPLOY.md` — despliegue.
- `docs/PROGRESS.md` — registro de progreso del desarrollo.
