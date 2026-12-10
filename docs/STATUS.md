# Estado del proyecto (MVP)

Inventario honesto de lo terminado, lo parcial y lo pendiente. Fecha: diciembre de 2026.

## Cómo se verificó

- `npm run verify`: typecheck, lint, 32 pruebas unitarias y build de producción con service worker. **Pasa.**
- `npm run test:e2e`: 23 pruebas de Playwright en Chromium *headless* con WebGL por software (SwiftShader). Cubren:
  - navegación por las 9 secciones y la 404, en escritorio y en emulación de iPhone 13;
  - selección de un órgano con un clic real sobre el modelo 3D;
  - visibilidad de las etiquetas;
  - un ejercicio de sutura completo con eventos de ratón: 16/16 pasos, con error de herramienta detectado y diálogo de resultados.
- Revisión visual con capturas de todas las rutas en escritorio (1440×900) y en emulación de iPhone 13.
- **No se ha probado en dispositivos físicos** (iPhone, iPad, Android ni Mac con Safari). La emulación de Chromium no reproduce WebKit, los límites de memoria de iOS ni el rendimiento de una GPU real.

## Terminado

| Área | Detalle |
|---|---|
| Base | React 19, TypeScript estricto, Vite 8, Tailwind 4, rutas diferidas, navegación de escritorio y móvil, transiciones |
| Laboratorio de suturas | Motor de 4 pasos con colisiones, métricas, puntuación y registro de eventos; almohadilla deformable; hilo de Verlet; instrumento que sigue al puntero; vistas de cámara; mano dominante; atajos; resultados; replay; ejercicios de trayectoria y precisión |
| Atlas | 11 estructuras en 6 capas, fichas con mini-cuestionario, mostrar/ocultar capas y órganos, aislar, transparencia, corte, 4 vistas, etiquetas, recorrido guiado, modo *Identificar* |
| Quirófano | Sala con 10 elementos seleccionables, recorrido, lámparas, monitor animado con 4 escenarios y explicaciones |
| Instrumental | 10 instrumentos 3D procedurales, ficha, comparador, cuestionario de reconocimiento |
| Desafíos | 5 escenarios ficticios con consecuencias y explicación; banco de 30 preguntas con filtro por tema |
| Biblioteca | 10 lecciones originales con referencias |
| Progreso | IndexedDB, gráfica, sesiones, estadísticas, 9 logros, exportar/importar JSON validado, borrado con confirmación |
| PWA | Manifiesto, iconos, service worker con precache y *fallback*, metadatos para iOS |
| Robustez | Detección de WebGL, recuperación tras pérdida de contexto, *error boundary*, perfiles de calidad, DPR adaptativo |
| Documentación | README, arquitectura, simulación, modelo anatómico, referencias, licencias, despliegue, este inventario |

## Parcial o con limitaciones

- **Anatomía esquemática:** formas procedurales sin precisión anatómica (ver [ANATOMY_MODEL.md](ANATOMY_MODEL.md)). Faltan páncreas, bazo, riñones, duodeno y mesenterios.
- **Suturas:** solo el punto simple interrumpido. La tensión se calcula a partir de la distancia, no de la fuerza. Los pesos de la puntuación son de diseño propio y no están validados (ver [SUTURE_SIMULATION.md](SUTURE_SIMULATION.md)).
- **Monitor fisiológico:** las curvas son ilustrativas (sumas de gaussianas), no un modelo fisiológico.
- **Contenido:** redactado a partir de fuentes reales, pero **sin revisión por docentes o cirujanos**.
- **Rendimiento:** el paquete 3D ocupa unos 370 kB gzip (three + r3f) y se carga solo en las páginas que lo usan. No se ha medido en dispositivos de gama baja.
- **Advertencia en desarrollo:** con React StrictMode, drei `<Html>` emite un aviso de desmontaje síncrono. Para evitar que se pierda la primera etiqueta, las etiquetas del atlas se montan un frame después.

## Pendiente (no implementado)

- Más técnicas de sutura (continua, colchonero vertical y horizontal, intradérmica) y nudos instrumentales paso a paso.
- Modelo anatómico con licencia (p. ej., CC BY) que sustituya al esquemático, con revisión docente.
- Más regiones anatómicas (cuello, extremidades) y más escenarios del quirófano.
- Traducciones a otros idiomas (la estructura del contenido lo permite, pero no hay i18n).
- Pruebas en dispositivos reales y auditoría de accesibilidad con lector de pantalla (VoiceOver/NVDA).
- Licencia del proyecto (pendiente de decisión del titular).
- Publicación: workflow de GitHub Pages preparado; la primera publicación depende de activar Pages y fusionar en `main`.
