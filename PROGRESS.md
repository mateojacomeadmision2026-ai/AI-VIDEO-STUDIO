# PROGRESS — CORPUS 3D

Última actualización: 2026-12-07 · Versión 0.1.0

## Estado por fases

| Fase | Estado | Verificación |
|---|---|---|
| 1. Base: Tauri 2 + React + TS, persistencia SQLite | ✅ Hecha | 4 pruebas de Rust (persistencia al reabrir, transacción atómica, tipos, copia de seguridad). App de escritorio ejecutada: crea `corpus3d.sqlite` y conserva el progreso al reiniciar. |
| 2. Pipeline de modelos y visor 3D | ✅ Hecha | 931 mallas reales de BodyParts3D, 12 GLB (5,0 MB). Probado con Playwright y en la app de escritorio (Linux/Xvfb): render, selección por clic, búsqueda con enfoque, ocultar, aislar, opacidad, vistas, capturas. Cero peticiones de red externas. |
| 3. Contenido anatómico | ✅ Hecha (borrador) | 239 fichas, 445 estructuras cubiertas, fuentes citadas. 8 pruebas de integridad. **Todas en estado borrador.** |
| 4. Tutor, evaluaciones, progreso | ✅ Hecha | 23 pruebas (generación de preguntas, ámbito, SM-2, tutor, recorridos, recomendaciones). Flujo completo probado en el navegador: identificación 3D, preguntas de fichas, resultados, historial, errores. |
| 5. Instalador de Windows, CI, documentación | ✅ Hecha con una limitación | Instalador NSIS generado por compilación cruzada (`CORPUS 3D_0.1.0_x64-setup.exe`, 6,1 MB). Contenido verificado. **No se ejecutó en un Windows real** (ver «Pendiente»). Flujo de GitHub Actions para compilar en Windows. |
| 6. Pulido | 🟡 Parcial | Ver «Próximos pasos». |

## Criterios de aceptación

| Criterio | Estado |
|---|---|
| La aplicación de escritorio abre | ✅ Verificado en Linux (mismo código Tauri). En Windows: compilado, pendiente de ejecutar en un equipo real. |
| Muestra un modelo anatómico 3D real | ✅ BodyParts3D (FMA) |
| Manipular la cámara | ✅ Rotar, zoom hacia el cursor, desplazar, 6 vistas, restablecer |
| Seleccionar estructuras y ver su ficha | ✅ |
| Ocultar y aislar | ✅ Además: transparencia por sistema, atenuar el resto, filtro por región |
| Al menos un cuestionario con contenido validado | ✅ Identificación 3D, nombres y sistemas del catálogo FMA (contenido validado por la fuente). Las preguntas de fichas en borrador están desactivadas por defecto y se marcan si se activan. |
| Guardar el progreso localmente | ✅ SQLite (escritorio) / localStorage (navegador de desarrollo) |
| Funciona sin conexión, sin Claude, API ni suscripción | ✅ Sin llamadas de red (comprobado con Playwright); CSP restrictiva; sin cuentas |
| Instalador o procedimiento de compilación reproducible y probado | ✅ Instalador NSIS generado + `scripts/build-windows-cross.sh` + flujo de CI + `docs/BUILD_INSTALLER.md` |

## Decisiones tomadas
- **BodyParts3D** como única fuente de modelos: geometría real, licencia que permite redistribuir (CC BY-SA 2.1 JP) e identificadores FMA estables. Se descartaron Z-Anatomy (archivo `.blend` muy pesado y no accesible desde el entorno) y cualquier modelo comercial.
- **Simplificación por sistema** (1,16 M triángulos en total) pensada para gráficos integrados. El muscular es el sistema más denso.
- **Tutor por reglas** en lugar de un modelo generativo. Ollama es opcional, sólo local y su salida va etiquetada.
- **Evaluaciones sólo con contenido validado por defecto.** Como ninguna ficha tiene aún revisión docente, las preguntas de fichas están desactivadas por defecto.
- **Compilación cruzada con MinGW** (`x86_64-pc-windows-gnu`), porque el entorno no podía descargar el MSVC. Tauri incluye `WebView2Loader.dll` automáticamente.
- **Instalación por usuario** (sin administrador) y desinstalador con opción de borrar datos.

## Problemas encontrados y soluciones
| Problema | Solución |
|---|---|
| La red del entorno bloquea `dbcls.jp`, `archive.org` y los dominios de Microsoft | Datos de BodyParts3D obtenidos de la copia redistribuida en GitHub (con su licencia). MSVC sustituido por MinGW. El bootstrapper de WebView2 se descarga en la instalación sólo si falta (instalador de esta entrega); CI usa `embedBootstrapper`. |
| La CSP bloqueaba el decodificador WASM de meshopt | `script-src 'wasm-unsafe-eval'`, sin permitir `unsafe-eval` general |
| Regiones FMA ruidosas (falanges del pie marcadas como miembro superior) | Región calculada geométricamente con umbrales calibrados en referencias óseas |
| Sistema principal poco didáctico (dientes en respiratorio) | Reglas `PRIMARY_OVERRIDES` documentadas |
| La etiqueta de hover quedaba obsoleta tras mover la cámara por programa | Se limpia el hover en cada orden de cámara |
| `scrollIntoView` devuelve una promesa en Chromium reciente y rompía un efecto de React | Efecto con cuerpo de bloque; se añadió un límite de errores por página |
| Los músculos profundos no se veían en los recorridos | Atenuar automáticamente lo no resaltado durante los recorridos |

## Pendiente / próximos pasos
1. **Probar el instalador en Windows 10/11 real**, sobre todo en el equipo objetivo (Ryzen 3 4300U, 8 GB): instalación, accesos directos, rendimiento en calidad baja/media, desinstalación. Es lo único no verificado de la entrega.
2. **Revisión docente de las fichas**: pasar fichas a `review: "reviewed"` con `reviewedBy` (ver `docs/CONTENT_GUIDE.md`). Al hacerlo, las preguntas de fichas se activan solas en las evaluaciones.
3. Firmar el instalador con un certificado de firma de código (evita el aviso de SmartScreen).
4. Generar el MSI (sólo se puede en Windows: ejecutar el flujo de CI).
5. Ampliar las fichas a las ~486 estructuras sin ficha (sobre todo músculos pequeños de la mano y el pie, falanges, cartílagos).
6. Etiquetas 3D ancladas a la geometría (ahora el nombre aparece en el título y en un tooltip).
7. Nivel de detalle alternativo (modelo más detallado para calidad alta).
8. Pruebas de interfaz automatizadas en CI (las pruebas con Playwright se hicieron de forma manual durante el desarrollo).

## Registro de cambios
- **0.1.0**: primera versión completa: atlas 3D, 239 fichas, biblioteca con comparación, tutor por reglas, 7 recorridos, evaluaciones con SM-2, progreso con exportar/importar y copias, configuración, instalador NSIS y documentación.
