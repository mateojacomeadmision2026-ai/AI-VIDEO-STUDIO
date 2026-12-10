# SURGEON X

**Usar la app:** <https://mateojacomeadmision2026-ai.github.io/AI-VIDEO-STUDIO/>

Plataforma web **educativa** de anatomía quirúrgica introductoria, instrumental y práctica de suturas en 3D. Está en español, funciona sin conexión (PWA), no usa cuentas, servidores ni claves de IA, y guarda el progreso solo en el dispositivo.

> **Aviso:** SURGEON X es material de apoyo al estudio. **No forma ni acredita cirujanos**, no sustituye la formación práctica supervisada ni el criterio clínico, y no ofrece recomendaciones para pacientes. Los modelos 3D son **esquemáticos y originales**: muestran la situación relativa de las estructuras, no su forma ni su tamaño exactos.

## Secciones

| Sección | Ruta | Qué ofrece |
|---|---|---|
| Inicio | `/` | Portada 3D, accesos directos, desafío recomendado y resumen del progreso |
| Atlas anatómico | `/atlas` | Abdomen esquemático por capas (piel → grandes vasos), 11 estructuras con ficha, recorrido guiado, modo *Identificar*, corte, transparencia y vistas |
| Quirófano virtual | `/quirofano` | Sala de operaciones explorable (10 elementos), recorrido y monitor fisiológico educativo con 4 escenarios |
| Laboratorio de suturas | `/suturas` | Puntos simples con pinza, portaagujas y tijeras; métricas, registro de eventos, puntuación y repetición (*replay*). También ejercicios de trayectoria y precisión |
| Instrumental | `/instrumental` | 10 instrumentos modelados en 3D, comparador y cuestionario de reconocimiento |
| Desafíos clínicos | `/desafios` | 5 escenarios ficticios de seguridad y trabajo en equipo, y un banco de 30 preguntas con justificación |
| Biblioteca | `/biblioteca` | 10 lecciones originales con referencias |
| Mi progreso | `/progreso` | Gráfica de puntuaciones, sesiones, estadísticas de cuestionarios y 9 logros |
| Configuración | `/configuracion` | Calidad gráfica, etiquetas, movimiento reducido, mano dominante, exportar/importar JSON y borrado de datos |

## Puesta en marcha

Requisitos: Node.js 20.19+ (probado con 22) y npm.

```bash
npm install
npm run dev          # servidor de desarrollo en http://localhost:5173
npm run build        # compilación de producción en dist/ (incluye el service worker)
npm run preview      # sirve dist/ localmente
```

### Verificación

```bash
npm run typecheck    # TypeScript estricto
npm run lint         # ESLint
npm run test         # Vitest: 32 pruebas unitarias (motor de sutura, cuerda, ejercicios, constantes vitales, validación, atlas, geometría)
npm run verify       # las cuatro anteriores + build
npm run test:e2e     # Playwright: navegación (escritorio y móvil), selección 3D en el atlas y ejercicio completo de sutura
```

Las pruebas E2E levantan su propio servidor en el puerto 4179 y usan WebGL por software (SwiftShader). Si la versión de Playwright no coincide con el navegador instalado, indique uno con `PW_CHROMIUM_PATH=/ruta/a/chrome npm run test:e2e`.

## Controles del laboratorio de suturas

1. **Pinza** (tecla `1`): toque el anillo naranja para presentar el borde.
2. **Portaagujas** (tecla `2`): arrastre desde la entrada hasta la salida a través de la herida.
3. **Portaagujas**: arrastre lateralmente para anudar; la barra indica la tensión.
4. **Tijeras** (tecla `3`): toque el hilo dentro de la zona verde para cortar el cabo.

`R` reinicia. El botón de cámara permite rotar la vista; mientras está activo no se interactúa con la almohadilla. Con una mano izquierda configurada, el instrumento se orienta al otro lado.

## Instalar en iPhone o iPad

Abra la dirección publicada en **Safari**, pulse **Compartir → Añadir a pantalla de inicio**. Tras la primera carga, la app funciona sin conexión. Si el navegador libera el contexto WebGL (frecuente en iOS al cambiar de app), la escena muestra un aviso y se restaura sola o con el botón *Reintentar*.

## Documentación

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): estructura del código, estado y flujo de datos.
- [docs/SUTURE_SIMULATION.md](docs/SUTURE_SIMULATION.md): modelo del laboratorio de suturas y sus limitaciones.
- [docs/ANATOMY_MODEL.md](docs/ANATOMY_MODEL.md): cómo se construye el abdomen esquemático y qué no representa.
- [docs/REFERENCES.md](docs/REFERENCES.md): fuentes bibliográficas.
- [docs/ASSETS_AND_LICENSES.md](docs/ASSETS_AND_LICENSES.md): origen de los recursos y licencias de dependencias.
- [docs/DEPLOY.md](docs/DEPLOY.md): despliegue en GitHub Pages, Vercel, Netlify o Cloudflare Pages.
- [docs/STATUS.md](docs/STATUS.md): inventario honesto de lo terminado, lo parcial y lo pendiente.

## Privacidad

Sin analítica, cookies de terceros ni peticiones de red tras la carga. El progreso se guarda en IndexedDB del navegador y puede exportarse o borrarse desde Configuración.

---

## PHYSIOVERSE Ω (carpeta `physioverse/`)

Este repositorio contiene también **PHYSIOVERSE Ω**, una plataforma educativa independiente de fisioterapia, anatomía funcional, biomecánica y rehabilitación (atlas 3D, centro de rehabilitación, laboratorio de biomecánica, lesiones, evaluación, ejercicios, academia, casos ficticios y biblioteca científica). Tiene su propio `package.json`: ver [physioverse/README.md](physioverse/README.md). El flujo de GitHub Pages la publica en `/<repo>/physioverse/` al fusionar en `main`.

## PulmoLab (carpeta `pulmolab/`)

Aplicación educativa independiente y offline de anatomía pulmonar y ventilación (atlas 2D/3D, fichas, lecciones, laboratorios de ventilación, espirometría, difusión, transporte de gases, V/Q y ácido–base, flashcards, casos y tutor offline). Tiene su propio `package.json`: ver [pulmolab/README.md](pulmolab/README.md). El flujo de GitHub Pages la publica en `/<repo>/pulmolab/` al fusionar en `main`:
<https://mateojacomeadmision2026-ai.github.io/AI-VIDEO-STUDIO/pulmolab/>

## PROJECT DIAGNOSIS (carpeta `diagnosis/`)

Simulador educativo, gratuito y offline de razonamiento clínico «Cada síntoma es una pista»: hospital virtual con 24 casos ficticios completos (10 urgencias tiempo-dependientes), pizarra de detective, laboratorio (ECG, gasometría, frotis, Gram), esquemas de imagen, atlas 3D/2D, aula con repetición espaciada, tutor local basado en reglas y carrera con rangos que exigen seguridad. Tiene su propio `package.json`: ver [diagnosis/README.md](diagnosis/README.md). El flujo de GitHub Pages la publica en `/<repo>/diagnosis/` al fusionar en `main` (todavía no publicada).
