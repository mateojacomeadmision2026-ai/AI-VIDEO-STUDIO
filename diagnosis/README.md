# PROJECT DIAGNOSIS — «Cada síntoma es una pista»

Simulador educativo, gratuito y en español de razonamiento clínico. El jugador recibe pacientes
**ficticios**, entrevista, explora, solicita pruebas justificadas, conecta pistas con hipótesis en una
pizarra, propone un diagnóstico con su diferencial y su nivel de confianza, decide el manejo y recibe
un informe detallado.

Funciona por completo en el navegador: sin servidores, sin cuentas, sin claves, sin APIs de IA, sin
anuncios ni pagos. El progreso se guarda en el dispositivo (IndexedDB) y la app funciona sin conexión
tras la primera visita (PWA).

> **Aviso.** Uso exclusivamente educativo. No es una herramienta diagnóstica ni un dispositivo médico,
> no ofrece recomendaciones para personas reales y no sustituye el juicio profesional, los protocolos
> institucionales ni la formación clínica supervisada. Todo el contenido figura como **revisión médica
> pendiente**.

## Qué incluye (estado real)

| Área | Contenido |
| --- | --- |
| Casos clínicos | **24 casos completos y jugables** en 16 especialidades (las que tienen menos de 3 casos se marcan «catálogo en expansión»). 10 son urgencias tiempo-dependientes. |
| Motor clínico | Máquina de estados determinista (`briefing → investigación ⇄ diagnóstico → manejo → informe`), reloj simulado, resultados con tiempo de proceso, efectos fisiológicos con retraso, reglas de deterioro, condiciones de fracaso y validador de integridad de casos. |
| Exploración | Anamnesis por categorías, exploración por sistemas y 9 sonidos de auscultación **sintetizados con Web Audio** (no son grabaciones). |
| Laboratorio | Catálogo de 42 pruebas con unidades y rangos orientativos; clasificador de anemias, atlas de frotis, tinción de Gram con autoevaluación, ECG de 12 derivaciones generado con calibradores y 9 patrones, intérprete de gasometría (Winter, compensaciones, anión gap corregido, delta/delta). |
| Imagen | Esquemas SVG didácticos de radiografía de tórax, TC craneal, ecografía y radiografía de pelvis (etiquetados como no reales). |
| Pizarra de detective | Pistas ↔ hipótesis con vínculos «apoya/contradice», descarte razonado y recuperación; revisión de pistas en el informe. |
| Urgencias | Monitor de constantes (rangos ajustados por edad en pediatría), ventanas críticas, deterioro y desenlace simulado no humillante. |
| Atlas | 20 órganos en 5 sistemas + capa «otros», modelos geométricos con React Three Fiber (selección, resaltado, capas, animación, restablecer vista), vista 2D sin WebGL y recuperación ante pérdida de contexto WebGL. |
| Aula | 29 lecciones, 64 preguntas con explicación y errores frecuentes, modos práctica, contrarreloj, examen y repaso espaciado (Leitner), revisión de errores. |
| Biblioteca | 10 artículos por disciplina y 39 referencias reales citadas **sin DOI**. |
| Tutor local | Reglas deterministas sobre el estado del caso + búsqueda por palabras clave; admite cuando no sabe. No es IA generativa. |
| Carrera | 8 rangos que exigen XP **y** seguridad, niveles, 14 logros, especialidades dominadas, historial, revisión de errores, gráficas (Recharts) y exportación JSON/CSV a partir de datos reales del jugador. |
| Modos | Aprendizaje, caso libre, historia (6 capítulos), investigador, contrarreloj y examen. |
| Accesibilidad | Navegación por teclado, enlace «saltar al contenido», roles ARIA, tablas con cabeceras, textos alternativos de los esquemas, `prefers-reduced-motion` y ajuste manual, tema claro/oscuro, tamaño de texto. |

### Puntuación

Diagnóstico 35 · Diferencial 15 · Investigación 20 · Seguridad 20 · Razonamiento 10. Omitir una
acción esencial o hacer una perjudicial limita la nota a 69. La rapidez no suma puntos; en urgencias,
actuar tarde sobre una medida crítica resta.

## Comandos

```bash
npm install
```

```bash
npm run dev          # servidor de desarrollo
npm run typecheck    # TypeScript estricto
npm run lint         # ESLint
npm run test         # Vitest (motor, puntuación, progresión, persistencia, tutor, contenido)
npm run build        # compilación de producción (tsc + vite)
npm run test:e2e     # Playwright (escritorio + móvil emulado)
npm run verify       # typecheck + lint + test + build
```

Si el Chromium de Playwright no coincide con la versión instalada, indica uno existente:

```bash
PW_CHROMIUM_PATH=/ruta/a/chrome npm run test:e2e
```

## Estructura

```
diagnosis/
├── index.html
├── public/                 favicon e iconos PWA
├── src/
│   ├── engine/             tipos, máquina de estados, resultados, puntuación, validador
│   ├── data/
│   │   ├── cases/          24 casos (un archivo por grupo de especialidades) + índice e historia
│   │   ├── testCatalog.ts  catálogo de pruebas con rangos orientativos
│   │   ├── lessons.ts, questions.ts, encyclopedia.ts, anatomy.ts, references.ts, specialties.ts
│   ├── progress/           rangos, logros, repetición espaciada, analítica y CSV
│   ├── storage/            IndexedDB (idb), exportación/importación validada
│   ├── store/              estado global (Zustand): progreso, preferencias, sesión activa
│   ├── tutor/              tutor determinista
│   ├── audio/              síntesis de auscultación
│   ├── components/         UI, monitor, resultados, ECG y esquemas
│   └── pages/              hospital, triaje, casos, reproductor de casos, laboratorio, atlas, aula…
└── tests/e2e/              flujo completo y navegación
```

## Añadir casos (arquitectura para cientos de casos)

Un caso es un objeto `ClinicalCase` (ver `src/engine/types.ts`): pistas, anamnesis, exploración,
pruebas con valores y relevancia, diagnósticos con pistas a favor y en contra, acciones con
valoración y efectos, escenario de urgencia opcional, objetivos, referencias y estado editorial.
Añádelo a un archivo de `src/data/cases/` y a `CASES` en `index.ts`. Las pruebas unitarias
(`cases.test.ts`, `content.test.ts`) ejecutan `validateCase` sobre todo el catálogo: comprueban que
cada pista se pueda descubrir, que existan las pruebas, lecciones, órganos y referencias, que haya
acciones esenciales y que las urgencias sean coherentes. Un caso mal formado rompe la compilación de CI.

Política de contenido: pacientes ficticios, sin datos reales; no inventar guías, cifras, citas, DOI
ni bibliografía; cada caso declara `review.status` (`borrador`, `revision-pendiente`, `revisado`).

## Despliegue

El flujo `.github/workflows/deploy-pages.yml` (raíz del repositorio) compila esta app con
`BASE_PATH=/<repo>/diagnosis/` y la publica en la subcarpeta `diagnosis/` del sitio de GitHub Pages
al hacer *push* a `main`. La app usa `HashRouter`, por lo que no necesita reescrituras de rutas.

URL prevista tras fusionar en `main` y completarse el flujo:
`https://mateojacomeadmision2026-ai.github.io/AI-VIDEO-STUDIO/diagnosis/` (no estará disponible hasta
entonces).

## Pendiente / limitaciones conocidas

- Revisión médica independiente de todo el contenido (casos, lecciones, preguntas y rangos).
- Ampliar el catálogo: oncología, dermatología, psiquiatría y otras especialidades tienen pocos casos.
- Los sonidos, trazados e imágenes son representaciones sintéticas simplificadas.
- Las pruebas E2E usan Chromium (escritorio y emulación de iPhone); no se ha probado en Safari,
  Firefox, Edge ni en dispositivos físicos.
- Sin traducciones: solo español.
