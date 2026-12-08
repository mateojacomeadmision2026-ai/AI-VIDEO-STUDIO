# TIMEATLAS — El atlas vivo de la historia

> **Explora el pasado. Comprende el presente.**

TimeAtlas es una aplicación web educativa e interactiva, en español y gratuita, para explorar la historia de la humanidad en el espacio y en el tiempo: un atlas temporal 2D, un globo 3D, una máquina del tiempo desde el 10 000 a. C. hasta hoy, fichas de civilizaciones, personajes, acontecimientos y lugares, un modo comparación, una sección dedicada a Ecuador y América Latina y un modo aprendizaje con cuestionarios.

- **Sin cuentas, sin suscripciones, sin APIs de IA, sin backend de pago.** Todo el contenido viaja con la aplicación.
- **Funciona sin conexión** (PWA instalable) tras la primera visita.
- **Rigor histórico:** cada registro cita fuentes reales, indica su nivel de certeza y no dibuja fronteras inventadas.

## Funcionalidades

| Módulo | Ruta | Qué ofrece |
|---|---|---|
| Inicio | `/` | Búsqueda universal, «Explora una época» (mini mapa + máquina del tiempo + titular del año), sociedades contemporáneas, descubrimiento del día, continuar exploración, civilizaciones destacadas |
| Atlas 2D | `/atlas` | MapLibre con geografía actual empaquetada (Natural Earth), marcadores de acontecimientos y civilizaciones, áreas aproximadas, rutas reconstruidas, filtros por categoría y región, capas, búsqueda geográfica, ventana temporal, enlaces profundos (`?anio=`, `?sel=event:id`, `?ruta=`, `?lugar=`) |
| Globo 3D | `/globo` | Three.js / React Three Fiber con los mismos datos y filtros; calidad automática/alta/ahorro, aviso de diferencias con el 2D, alternativa si no hay WebGL |
| Máquina del tiempo | en atlas, globo, inicio y comparar | Deslizador 10 000 a. C. – hoy, año manual («2500 a. C.», «117 d. C.»), ±1/±100/±1000, saltar al acontecimiento anterior/siguiente, reproducir con velocidad, zoom temporal (toda la historia, milenio, siglo, década), sin año cero |
| Cronología | `/cronologia` | Carriles por región y lista agrupada por siglos |
| Comparar | `/comparar` | Dos civilizaciones, regiones, periodos o acontecimientos con cronologías paralelas a escala común y cálculo de coexistencia/distancia temporal, sin forzar equivalencias |
| Biblioteca histórica | `/civilizaciones`, `/personajes`, `/acontecimientos`, `/lugares` | Fichas completas con fuentes, certeza, debates, ubicación, grafo de conexiones navegable |
| Ecuador y América Latina | `/america-latina` | Periodización arqueológica, etapas, sociedades, personajes y mapa de lugares |
| Aprender | `/aprender` | Opción múltiple, verdadero/falso, ordenar cronológicamente, responder en el mapa, asociar personajes; niveles; explicación y fuentes; estadísticas locales |
| Mi biblioteca | `/biblioteca` | Favoritos, colecciones, historial, exportar/importar JSON, borrar datos |
| Fuentes | `/fuentes` | Bibliografía completa con número de registros que la citan, niveles de certeza y metodología |
| Ajustes | `/ajustes` | Tema claro/oscuro/sistema, tamaño de texto, reducir movimiento, alto contraste, calidad del globo |

Contenido actual: **72 acontecimientos, 32 civilizaciones y unidades políticas, 37 personajes, 45 lugares, 9 periodos, 7 áreas aproximadas, 4 rutas, 38 preguntas y 77 fuentes bibliográficas.**

## Requisitos

- Node.js 20 o superior (probado con Node 22) y npm.

## Instalación y ejecución

```bash
npm install
npm run dev          # servidor de desarrollo en http://localhost:5173
npm run build        # comprobación de tipos + compilación de producción en dist/
npm run preview      # sirve dist/ en http://localhost:4173
```

## Pruebas

```bash
npm run typecheck    # TypeScript estricto
npm test             # Vitest: fechas, puntuación, integridad de datos, escala temporal, capas, biblioteca…
npm run validate:data  # solo las pruebas de integridad del contenido histórico
npm run test:e2e     # Playwright: rutas, atlas, máquina del tiempo, comparar, filtros, cuestionario,
                     # favoritos persistentes, búsqueda, PWA, modo sin conexión, móvil
```

Las pruebas E2E compilan y levantan `vite preview` automáticamente. Si es la primera vez en tu equipo, instala el navegador con `npx playwright install chromium`.

## Cómo añadir contenido

Todo el contenido está en `src/data/` como TypeScript tipado; las pruebas de integridad (`src/data/integrity.test.ts`) impiden publicar referencias rotas, fuentes inexistentes, fechas incoherentes o coordenadas inválidas. Esquema completo en [DATA_SCHEMA.md](DATA_SCHEMA.md).

### Añadir una fuente
1. Abre `src/data/sources.ts` y añade un objeto con `id`, `kind`, `title`, `authors`, `year`, `publisher` (y `doi`/`url` solo si existen de verdad).
2. Nunca inventes autores, DOI ni enlaces. Si una obra no se puede verificar, no se añade.

### Añadir un acontecimiento
1. Elige el archivo de su época en `src/data/events/` (`ancient.ts`, `medieval.ts`, `modern.ts`).
2. Usa el ayudante `ev({...})` con fechas creadas mediante `bc(año)` o `ad(año)`; marca `approx: true` en fechas aproximadas.
3. Indica `categories`, `regions`, `location` (con `precision`), `civilizations`, `people`, `relevance`, `certainty` y `sources`.
4. Ejecuta `npm run validate:data`.

### Añadir una civilización
1. Añade un `civ({...})` en el archivo adecuado de `src/data/civilizations/` con `period`, `center` (centro de referencia, no frontera), textos de política, economía, sociedad, cultura, religión, ciencia y transformaciones, `relations` y `sources`.
2. Si quieres representar su extensión, añade un **área aproximada** en `src/data/boundaries.ts` (círculo con `boundaryNotes`). Solo usa `poligono-documentado` si dispones de un conjunto de datos citado.

### Añadir preguntas
En `src/data/quiz.ts`. Las preguntas de ordenación calculan la respuesta correcta a partir de las fechas de los acontecimientos, así que nunca contradicen la base de datos.

## Publicación (sin publicar nada sin tu autorización)

La aplicación es estática: basta con publicar la carpeta `dist/`. Ya incluye `public/_redirects` y `public/_headers` (Cloudflare Pages) y `vercel.json` (Vercel) para que las rutas de la SPA funcionen al recargar.

### Cloudflare Pages
1. Sube el repositorio a GitHub.
2. En Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** y elige el repositorio.
3. Configuración de compilación: *Framework preset* **Vite** (o ninguno), *Build command* `npm run build`, *Build output directory* `dist`. Variable de entorno opcional `NODE_VERSION=22`.
4. **Save and Deploy**. Cada `git push` a la rama de producción vuelve a publicar.

Alternativa por CLI: `npm run build && npx wrangler pages deploy dist --project-name timeatlas`.

### Vercel
1. En Vercel: **Add New → Project → Import** el repositorio.
2. Vercel detecta Vite; confirma *Build Command* `npm run build` y *Output Directory* `dist` (ya definidos en `vercel.json`).
3. **Deploy**.

Alternativa por CLI: `npx vercel` (vista previa) y `npx vercel --prod`.

Tras publicar, comprueba en Chrome DevTools → *Application* que el manifiesto y el service worker estén activos y que la app sea instalable.

## Limitaciones conocidas

- **Fronteras:** TimeAtlas no incluye polígonos de fronteras históricas. Las extensiones se muestran como áreas circulares aproximadas, etiquetadas como no-fronteras. Integrar conjuntos de datos académicos con licencia abierta queda en la hoja de ruta.
- **Geografía base actual:** costas y fronteras son las de hoy (Natural Earth 1:110 M y 1:50 M). No se modelan cambios de costa, cursos fluviales ni niveles del mar del pasado.
- **Mapa sin etiquetas de texto:** para funcionar sin servicios externos (fuentes tipográficas de mapa) los nombres aparecen en ventanas emergentes y en el panel, no sobre el mapa.
- **Globo 3D:** no tiene ventanas emergentes al pasar el cursor; las áreas se dibujan solo como contorno.
- **Cobertura:** el contenido es una selección curada; hay regiones y épocas con menos registros (por ejemplo, Oceanía, Asia Central o el Pacífico). Las fichas indican la certeza y las notas de incertidumbre.
- **Calendario:** fechas en calendario gregoriano proléptico con numeración astronómica interna; no se convierten fechas julianas a gregorianas día a día.
- **Datos locales:** favoritos y progreso se guardan en el navegador (IndexedDB); borrar los datos del sitio los elimina. Usa «Exportar JSON» para respaldarlos.
- **Tamaño:** el atlas (MapLibre) y el globo (Three.js) son módulos pesados; se cargan solo al visitarlos.

## Documentación

- [ARCHITECTURE.md](ARCHITECTURE.md) — arquitectura y decisiones técnicas
- [DATA_SCHEMA.md](DATA_SCHEMA.md) — modelos de datos y reglas de validación
- [HISTORICAL_SOURCES.md](HISTORICAL_SOURCES.md) — política editorial y bibliografía
- [ROADMAP.md](ROADMAP.md) — próximos pasos

## Créditos y licencias de datos

- Geografía: [Natural Earth](https://www.naturalearthdata.com/) (dominio público) vía el paquete `world-atlas`.
- Contenido histórico: redactado para TimeAtlas a partir de las obras citadas en `/fuentes`.
