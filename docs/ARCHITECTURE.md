# Arquitectura

```
┌──────────────────────────── Tauri 2 (Rust) ────────────────────────────┐
│  src-tauri/src/lib.rs     comandos: db_query, db_execute, db_batch,     │
│                            db_info, backup_create, backup_list,         │
│                            export_text_file, save_screenshot            │
│  src-tauri/src/store.rs   SQLite (rusqlite, compilado dentro del binario):│
│                            WAL, migraciones por PRAGMA user_version,    │
│                            transacciones, copia con VACUUM INTO         │
│  src-tauri/migrations/     0001_initial.sql                             │
└───────────────▲────────────────────────────────────────────────────────┘
                │ invoke() (IPC local; sin red)
┌───────────────┴──────────── WebView2 (React 19 + TS) ──────────────────┐
│ src/persistence  Repository ── SqliteRepository (escritorio)            │
│                              └ LocalRepository  (navegador/desarrollo)  │
│ src/state        Zustand: appStore (página, ajustes, favoritos),        │
│                  atlasStore (selección, visibilidad, cámara…)           │
│ src/engine       SceneManager (Three.js imperativo) + Viewer (R3F)      │
│ src/core         catálogo, etiquetas, búsqueda local                    │
│ src/content      fichas (datos TS), fuentes, validación                 │
│ src/quiz         generador de preguntas, SM-2                           │
│ src/tutor        tutor por reglas, recorridos, recomendaciones, Ollama  │
│ src/features     páginas: home, atlas, library, study, quiz, progress,  │
│                  settings                                               │
└─────────────────────────────────────────────────────────────────────────┘
public/models/*.glb   12 GLB (uno por sistema), incrustados en el ejecutable
src/data/generated/   catalog.json generado por tools/asset-pipeline
```

## Decisiones principales

| Decisión | Motivo |
|---|---|
| **Tauri 2** en lugar de Electron | Instalador de ~6 MB, usa el WebView2 del sistema y consume mucha menos memoria (importante con 8 GB de RAM). |
| **Recursos incrustados** en el ejecutable | Tauri sirve `dist/` desde el binario: no hay servidor local ni descargas, y los modelos no se pueden «perder». |
| **Un GLB por sistema**, nodos nombrados con el ID FMA | Carga perezosa: al abrir sólo se carga el esqueleto, y cada sistema se carga la primera vez que se muestra. El ID estable une malla, catálogo, fichas y progreso. |
| **Compresión meshopt** (gltfpack) | 5,0 MB para 931 estructuras. El decodificador es WASM, por eso la CSP permite `wasm-unsafe-eval` y nada más. |
| **SceneManager imperativo** suscrito a Zustand | 931 mallas con material propio: actualizar visibilidad, opacidad y resaltado sin rerenderizar React. |
| **Render bajo demanda** (`frameloop="demand"`) | La GPU no trabaja si nada cambia (batería). |
| **BVH** (three-mesh-bvh), construido en tramos con el hilo libre | Selección por rayo instantánea sobre ~1,16 M triángulos sin bloquear la interfaz al cargar. |
| **Calidad baja/media/alta** | Ajusta el DPR, el antialiasing y la iluminación ambiental (RoomEnvironment procedimental, sin HDR externo). |
| **Repository** con dos implementaciones | La interfaz no depende de Tauri: se desarrolla y prueba en el navegador con el mismo contrato. |
| **SQL en el frontend, comandos genéricos en Rust** | Rust queda mínimo y auditable (consultas parametrizadas, transacciones). Las consultas están en `sqliteRepository.ts`. |
| **Fichas como datos TypeScript tipados** | Se validan al compilar (tipos) y en las pruebas (`content.test.ts`: claves, fuentes, campos obligatorios, estado editorial). |
| **Tutor por reglas** | Determinista, sin red y auditable. No se presenta como IA. Ollama es opcional, sólo local y su salida va marcada. |
| **Preguntas sólo de datos locales** | Los distractores son valores reales de otras estructuras. Por defecto sólo se usa contenido validado (catálogo FMA y fichas revisadas). |

## Modelo de datos (SQLite)
`settings(key, value)`, `visits`, `favorites`, `review_flags`, `notes`, `quiz_attempts`, `quiz_answers`, `srs_cards(structure_id, ease, interval_days, reps, lapses, due_at, last_at)`, `study_sessions`, `tour_progress`. Ver `src-tauri/migrations/0001_initial.sql`. Las migraciones nuevas se añaden como `000N_*.sql` y se registran en `store.rs`.

## Seguridad y privacidad
- Capacidades de Tauri mínimas (`core:default`). Sin acceso genérico al sistema de archivos: sólo los comandos propios, que escriben en rutas fijas y limpian los nombres de archivo.
- La CSP sólo permite el propio origen, el IPC de Tauri y `127.0.0.1:11434` / `localhost:11434` para el Ollama opcional.
- La integración con Ollama rechaza cualquier dirección que no sea local.
- Ninguna telemetría ni comprobación de licencia.

## Flujo de un clic en el modelo
`Interaction` (Viewer.tsx) → umbral de arrastre de 5 px → `sceneManager.pick()` (raycast con BVH, ignora capas por debajo del 20 % de opacidad) → si hay `pickHandler` (cuestionario 3D) responde la pregunta; si no, `atlasStore.select(id)` → `SceneManager.sync()` resalta la malla → `InfoPanel` muestra la ficha y registra la visita en SQLite tras 0,9 s.
