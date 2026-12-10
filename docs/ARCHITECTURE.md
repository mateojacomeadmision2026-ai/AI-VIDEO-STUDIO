# Arquitectura

SPA de React 19 + TypeScript estricto, compilada con Vite 8. La parte 3D usa Three.js mediante React Three Fiber y drei. Todo es estático: no hay servidor ni API.

## Capas

```
src/
├── simulations/         Lógica pura, sin React ni Three. Probada con Vitest.
│   ├── geometry/        Vec2 y generador pseudoaleatorio con semilla (mulberry32)
│   ├── collisions/      Proyección sobre segmentos/polilíneas, cruces, círculos, rectángulos
│   ├── suture/          engine.ts (máquina de estados + métricas), rope.ts (cuerda de Verlet)
│   ├── training/        Ejercicios de trayectoria y precisión; grabación y muestreo de replays
│   └── physiology/      Señales y escenarios del monitor educativo
├── educational-content/ Datos: órganos, instrumentos, preguntas, lecciones, desafíos, quirófano, referencias
├── stores/              Zustand: progreso, preferencias, atlas, laboratorio de suturas, logros
├── services/persistence IndexedDB (idb) + validación de importación/exportación
├── scenes/              Componentes R3F por módulo (anatomy, instruments, suture-lab, operating-room)
├── components/          UI (Button, Panel, Icon...), SceneCanvas (WebGL), monitor 2D
├── layouts/ app/ pages/ Rutas cargadas de forma diferida, navegación lateral (escritorio) e inferior (móvil)
└── types/               Tipos del progreso y del archivo de exportación
```

**Regla de dependencias:** `simulations` no importa nada de la app, y las escenas solo leen de las simulaciones y los stores. Gracias a eso, el motor de sutura y las métricas se prueban sin un navegador.

## Flujo del laboratorio de suturas

```
pointer (R3F, plano invisible) → store.pointer(kind, p)
  → sutureReducer(state, action) → nuevo estado + eventos
  → ReplayRecorder.push (≤30 Hz)
  → React re-renderiza: objetivos, almohadilla deformada (gapAt), hilo, panel de métricas
fin → computeSutureMetrics → useProgress.addPracticeSession (IndexedDB)
```

## Persistencia

- La base `surgeon-x` de IndexedDB tiene un almacén `kv` con las claves `progress` y `preferences`.
- Todo dato leído o importado pasa por `validateProgress` y `validatePreferences`. Los campos desconocidos o mal formados se descartan o se rechazan con `ValidationError`.
- La exportación es un JSON `{ app: 'surgeon-x', schemaVersion: 1, exportedAt, progress, preferences }` con un límite de 5 MB al importar.

## Robustez 3D (`components/three/SceneCanvas.tsx`)

- Comprueba WebGL antes de montar el `Canvas`. Si no está disponible, muestra un mensaje y la página conserva su alternativa accesible: listas, fichas y cuestionarios.
- Escucha `webglcontextlost` y `webglcontextrestored`. Muestra un aviso y ofrece reintentar, remontando el lienzo.
- Un *error boundary* aísla los fallos de la escena del resto de la página.
- Hay tres perfiles de calidad (`settingsStore.qualityProfile`) que controlan el DPR, las sombras, los segmentos de geometría y la resolución del entorno. `AdaptiveDpr` reduce la resolución cuando bajan los FPS.
- La iluminación de entorno se compone con `Lightformer`, así que no descarga HDRI.

## PWA

`vite-plugin-pwa` genera el service worker (Workbox, `autoUpdate`). Precachea JS, CSS, HTML, SVG, PNG y JSON, y usa `navigateFallback: /index.html` para que cualquier ruta funcione sin conexión. El manifiesto está en español, con iconos de 192 y 512 px y un `apple-touch-icon`.

## Accesibilidad

- Todos los controles tienen etiquetas en español.
- Cada escena 3D tiene una alternativa: lista de capas y estructuras en el atlas, lista de elementos en el quirófano, lista de instrumentos y fichas de texto.
- Hay atajos de teclado en el laboratorio de suturas.
- Se respeta `prefers-reduced-motion`, que además puede activarse en Configuración.
- Los contrastes están pensados para tema oscuro.

## Ganchos de prueba

`window.__sxProject(x, z)` (laboratorio de suturas) y `window.__sxAtlasProject(id)` (atlas) proyectan puntos 3D a coordenadas del lienzo. Así, las pruebas de Playwright hacen clic sobre la escena con eventos reales. Estos ganchos no exponen datos.
