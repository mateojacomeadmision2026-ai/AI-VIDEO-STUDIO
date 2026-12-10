# Informe de estado — PHYSIOVERSE Ω 0.1.0

## Funciones completamente implementadas (y verificadas)
- **Atlas 3D**: carga del modelo, rotación 360°, zoom y desplazamiento táctil/ratón, selección por toque (prueba E2E), ficha completa (origen, inserción, inervación con raíces, irrigación, acciones, sinergistas, antagonistas, articulaciones, ejercicios, lesiones, especialidades, relevancia clínica, referencias), aislar, 9 capas con visibilidad y opacidad persistentes, 5 preajustes, 10 regiones, 4 vistas, cortes en 3 planos, marcadores de origen/inserción, demostración animada de la acción muscular, búsqueda, lista textual accesible, favoritos, importador GLB local.
- **Especialidades**: 26 áreas con las 12 secciones enlazadas a contenidos reales; búsqueda; taxonomía extensible.
- **Centro de rehabilitación**: 8 salas con herramienta propia; Sala A con 10 condiciones en recorrido guiado (anatomía 3D → principios → ejercicio 3D).
- **Biomecánica**: simulador articular (14 articulaciones, límites AAOS), función muscular con separación de tipos de dato, laboratorio de marcha (8 fases, reproducir/pausar/velocidad/fotograma a fotograma/análisis por fase, gráficas sincronizadas con cursor, 4 patrones didácticos comparables, cadencia y tiempos, velocidad angular), simulador de fuerzas (2 modelos, ecuaciones, supuestos, limitaciones), centro de masa/base de sustentación, planos y ejes, comparador.
- **Lesiones**: 14 lesiones en 10 pasos con mecanismo animado, señales de alarma y fuentes; animación conceptual de la reparación tisular.
- **Evaluación**: goniómetro 2D sobre esquema (con comparación frente al modelo) y sobre fotografía local; dolor 0–10; Borg; TUG con cronómetro; 6MWT con temporizador, contador de tramos y ecuación de referencia; valoración muscular con práctica; cronómetro de apoyo monopodal; observación postural con plomada.
- **Ejercicios**: 42 ejercicios animados con bloqueo de apoyo en el suelo, vistas, cámara lenta, fotograma a fotograma, trayectoria, estructuras resaltadas; filtros por región, tipo/objetivo, especialidad, nivel, material, posición y búsqueda (incluye precauciones); constructor de sesiones con guardar/editar/duplicar/reordenar/eliminar y exportación PDF (impresión del navegador) y JSON.
- **Academia**: 20 materias, 22 lecciones, 227 preguntas (50 redactadas, 177 generadas de forma determinista desde las fichas), modos estudio/examen/repaso de errores, identificación 3D con 3 niveles, pistas e historial; progreso por materia.
- **Casos**: 8 casos ficticios con CIF, hipótesis, precauciones, 2–3 decisiones puntuadas con retroalimentación razonada, evolución simulada y reflexión; progreso guardado.
- **Evidencia**: 66 referencias filtrables por tema y certeza, con verificación declarada y exportación de bibliografía.
- **Tutor local** determinista con transparencia explícita, preguntas frecuentes y recomendaciones según errores.
- **Plataforma**: tema claro/oscuro/sistema, escala tipográfica, movimiento reducido, perfiles Eficiente/Alto/Ultra, búsqueda universal ⌘K, historial, favoritos, exportar/importar/borrar datos, PWA instalable con funcionamiento sin conexión verificado, navegación móvil con barra inferior.

## Funciones parcialmente implementadas
- **Realismo visual**: modelo procedural esquemático con materiales PBR, mapas normales procedurales, sombras y entorno de estudio. **No alcanza el hiperrealismo** de un activo anatómico profesional; no hay dispersión subsuperficial real ni SSAO. Ver `ANATOMY_MODEL.md`.
- **Cobertura anatómica**: faltan vísceras, numerosos músculos pequeños y la morfología real de cráneo, pelvis, carpo y tarso.
- **Profundidad de especialidades**: 4 con contenido amplio, 9 intermedio y 13 inicial (declarado en cada ficha).
- **Goniómetro 3D**: el simulador articular muestra el ángulo del modelo, pero no hay colocación de goniómetro sobre el modelo 3D (solo en 2D).
- **Datos de marcha**: curvas didácticas, no un dataset experimental con media y dispersión.
- **Inglés**: arquitectura y diccionario de interfaz parcial; contenido sin traducir.
- **Lecciones**: 22 lecciones introductorias; varias materias tienen una sola lección.

## Limitaciones técnicas
- Sin acceso de red a repositorios de modelos (BodyParts3D) ni de datos (figshare) durante el desarrollo.
- El rendimiento GPU no se pudo medir en dispositivos reales: las pruebas usan WebGL por software (SwiftShader). El coste de CPU por fotograma del motor (cinemática + 312 hebras) se midió en 9,2 ms en Node; solo se actualizan las hebras visibles.
- Compatibilidad con Safari iOS no verificada en un dispositivo real (se usó el perfil de iPhone 13 de Playwright sobre Chromium).
- La exportación a PDF usa el diálogo de impresión del navegador.

## Recursos 3D y licencias
Todo el contenido 3D, las texturas y los iconos son propios y generados por código. Sin activos de terceros. Ver `ASSETS_AND_LICENSES.md`.

## Pruebas realizadas
- `npm run typecheck` y `npm run lint`: sin errores (3 avisos de *fast refresh* en archivos que exportan utilidades junto a componentes).
- `npm run test` (Vitest): 25 pruebas — integridad de todo el contenido, modelos mecánicos (comprobaciones numéricas), centro de masa, marcha (nodos, máximo de rodilla en oscilación inicial, patrones), tutor, normales del barrido y presupuesto de rendimiento.
- `npm run test:e2e` (Playwright, Chromium con SwiftShader): 23 pruebas — 18 rutas sin errores (escritorio y móvil), búsqueda universal (escritorio y móvil), 404, selección en el atlas por búsqueda y por clic en el canvas 3D, recorrido rodilla → lesión → ejercicio → caso, cuestionario con guardado de progreso, simulador de fuerzas, sesiones persistentes tras recargar, tema persistente, tutor, y **axe-core sin infracciones graves (WCAG 2.x A/AA) en 9 páginas** (tema claro).
- Comprobación manual automatizada del build con ruta base de GitHub Pages: ruta profunda mediante `?redirect=`, control por service worker y navegación **sin conexión** a secciones visitadas y no visitadas.
- Revisión visual por capturas de inicio, atlas, ejercicios (de pie, supino, cuadrupedia, sentado), marcha, centro de masa, mano, goniómetro, especialidad y caso, en claro, oscuro y móvil.

## Problemas pendientes
- Integrar un activo anatómico con licencia compatible para mayor fidelidad.
- Auditoría de accesibilidad en tema oscuro y con lectores de pantalla reales (VoiceOver/NVDA).
- Pruebas en dispositivos iOS/Android reales y medición de FPS en GPU.
- Verificar manualmente las 4 referencias marcadas como pendientes.
- Ampliar lecciones, casos y contenidos de las especialidades de profundidad inicial.
- Traducción al inglés del contenido.

## Ejecución
```bash
cd physioverse && npm install && npm run dev
```

## Despliegue
Ver `DEPLOY.md`. En este repositorio, al fusionar en `main`, GitHub Actions publicará la app en `/<repo>/physioverse/`. **Aún no se ha publicado** desde esta rama: no existe una URL pública de PHYSIOVERSE Ω todavía.
