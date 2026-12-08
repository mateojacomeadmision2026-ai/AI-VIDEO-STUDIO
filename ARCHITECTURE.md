# Arquitectura de TimeAtlas

## Visión general

Aplicación de una sola página (SPA) completamente estática. No hay servidor propio: el contenido histórico es código TypeScript tipado que se compila con la aplicación y se precachea mediante un service worker.

```
src/
├── domain/          Lógica pura, sin React (probada con Vitest)
│   ├── time/        dates.ts (numeración astronómica, formato, rangos, parseo), compare.ts (coexistencia)
│   ├── model/       types.ts (modelos), labels.ts (etiquetas, colores, rutas)
│   ├── quiz/        scoring.ts (puntuación de los 5 tipos de pregunta)
│   └── search/      normalize.ts (búsqueda sin acentos)
├── data/            Contenido histórico + repository.ts (consultas) + integrity.test.ts
├── store/           Zustand: prefs (localStorage), time (localStorage), library (IndexedDB), toast
├── features/
│   ├── timeline/    Máquina del tiempo: scale.ts (escala comprimida/lineal), TimeMachine, reproducción
│   ├── atlas/       layers.ts (GeoJSON por año, compartido 2D/3D), AtlasMap (MapLibre), panel, basemap
│   ├── globe/       Globe (React Three Fiber), geo.ts (proyección esférica, WebGL, bajo consumo)
│   └── learn/       QuestionView (interfaz de los 5 tipos de pregunta)
├── components/      ui/ (primitivas, iconos SVG propios), history/ (fichas, fuentes, grafo…), layout/
└── pages/           Una página por ruta, cargadas con React.lazy
```

## Decisiones clave

### Tiempo
- **Numeración astronómica interna**: 1 a. C. = 0, 2 a. C. = −1… Así las restas y comparaciones son aritmética simple. Solo al **mostrar** se convierte a «a. C./d. C.»; nunca se muestra un «año 0».
- `HDate` admite precisión (año, mes, día) y `approx`; `DateRange` admite final abierto (`ongoing`).
- La máquina del tiempo usa una **escala comprimida por tramos** en «toda la historia» (los milenios prehistóricos ocupan menos espacio que los siglos recientes, donde hay más registros) y escalas **lineales** en los zooms de milenio, siglo y década.

### Mapas
- **Sin teselas externas**: la geografía actual (Natural Earth vía `world-atlas`) va en el paquete. Se usa 1:110 M y, al acercarse (zoom ≥ 3,5), 1:50 M cargado bajo demanda.
- Los anillos que cruzan el antimeridiano (Rusia, Fiyi) se «desenrollan» en `basemap.ts` para evitar polígonos que cubran todo el mapa.
- Sin glifos tipográficos remotos: no se dibujan textos sobre el mapa; las etiquetas van en ventanas emergentes HTML (texto escapado).
- El worker de MapLibre v6 se empaqueta como archivo propio (`?url` + `setWorkerUrl`) para que funcione en producción y sin conexión.
- `buildAtlasData()` genera las mismas colecciones GeoJSON para el atlas 2D y el globo 3D (`useAtlasState` comparte año, filtros y capas).

### Honestidad territorial
- Una civilización tiene un **centro de referencia**, no una frontera.
- Las extensiones son `HistoricalBoundary` de tipo `area-aproximada` (círculo) con periodo de validez, fuentes, certeza y nota. El tipo `poligono-documentado` existe en el modelo, pero no se ha publicado ninguno porque requiere un conjunto de datos citado.
- Las rutas son `reconstruccion-aproximada`: segmentos rectos entre puntos documentados.
- La leyenda y la ficha distinguen siempre «geografía actual» de «reconstrucción».

### Persistencia
- Preferencias y estado del tiempo: `localStorage` (lectura síncrona; el tema se aplica antes de pintar mediante un script en `index.html`).
- Biblioteca (favoritos, colecciones, historial, intentos, sesiones): **IndexedDB** con `idb-keyval`, con alternativa a `localStorage`. Exportación/importación JSON validada (`parseBackup` no confía en el archivo).

### Rendimiento
- Rutas con `React.lazy`; MapLibre, Three.js, los mapas de 50 m y los datos geográficos son *chunks* separados que solo se descargan al usarse.
- Globo: calidad automática según núcleos, memoria y tamaño de pantalla; en modo ahorro menos segmentos, DPR 1 y sin antialiasing; `frameloop="demand"` si se pide reducir el movimiento.
- Detección de WebGL con alternativa textual y enlace al atlas 2D.

### Accesibilidad
- Enlace «Saltar al contenido», navegación por teclado (deslizador, búsqueda ⌘K / Ctrl+K / «/»), `aria-*` en controles, textos alternativos de mapas, foco visible.
- Tema claro/oscuro, alto contraste, escala de texto y reducción de movimiento (también respeta `prefers-reduced-motion`).

### PWA
- `vite-plugin-pwa` (Workbox `generateSW`): precachea HTML, JS, CSS, imágenes y datos; `navigateFallback` a `index.html`; aviso de nueva versión con actualización bajo demanda.
- Manifiesto en español, iconos normales y *maskable*, `apple-touch-icon` y pantalla de arranque en `index.html`.

## Pruebas
- **Vitest** (`src/**/*.test.ts`): dominio (fechas, sin año cero, parseo, coexistencia, puntuación, escala, capas, antimeridiano, geometría del globo), biblioteca (respaldo) e **integridad de datos** (mínimos de contenido, referencias cruzadas, fuentes existentes, fechas y coordenadas válidas, coherencia de preguntas).
- **Playwright** (`e2e/`): todas las rutas, atlas, máquina del tiempo (sin año cero), fechas a. C., comparar, filtros, cuestionario y progreso persistente, favoritos en IndexedDB tras recargar, búsqueda universal, manifiesto y service worker, **modo sin conexión**, globo WebGL y vista móvil sin desbordes.
