# Informe de entrega: pruebas, dispositivos, rendimiento y limitaciones

Fecha: 2026-11-27 · Versión: 1.0.0

## 1. Pruebas ejecutadas (todas en verde)

| Suite | Herramienta | Resultado |
|---|---|---|
| Unitarias | Vitest 3 (jsdom + fake-indexeddb) | **66/66** |
| Extremo a extremo | Playwright 1.63 (Chromium 147) | **38/38** |
| Tipos | `tsc -b` (app, SW, Node, pruebas) | Sin errores |
| Build | `vite build` + `injectManifest` | OK, 18 entradas precacheadas |

### Qué validan

- **Datos científicos**: exactamente 12 pares craneales (numeración, romanos, orificios de salida, el IV como único de emergencia dorsal, III-VII-IX-X como únicos con componente parasimpático); 31 pares espinales (8/12/5/5/1, regla de salida C1–C7 por encima, C8 entre C7 y T1, T1–L5 por debajo; segmentos lumbosacros en vértebras T10–L1); dermatomas clave; raíces de plexos coherentes (una excepción anatómica documentada: C5 del frénico); niveles de decusación de las vías; ningún contenido marcado como revisado por experto; todas las referencias cruzadas resuelven.
- **Lateralidad y decusaciones**: motor de lesiones (cápsula, corteza ACM/ACA, tálamo, Weber, Millard-Gubler, bulbar medial y lateral, cerebelo, Brown-Séquard a distintos niveles, sección completa, síndromes anterior y posterior, siringomielia, raíz) y modo inverso (recupera la localización correcta). Convención radiológica en cortes axial/coronal/médula.
- **Fisiología**: Hodgkin-Huxley (reposo estable, todo o nada, TTX, TEA, periodo refractario), Nernst/Goldman, hidrocefalia por punto de obstrucción, reflejo (aferente, MNI, MNS, shock medular), sinapsis (botulínica, curare, neostigmina) y sumación.
- **Selección por capas**: en SVG (al ocultar una capa sus estructuras desaparecen y no son seleccionables; selección por clic y teclado) y en 3D (capa oculta → estructuras deshabilitadas en la lista; raycast ignora mallas ocultas, transparentes o recortadas).
- **Navegación** por las 18 secciones, **búsqueda** (acentos, latín, epónimos, segmentos), los **8 laboratorios**, preguntas, flashcards, casos, tutor.
- **Persistencia**: nota y favorito tras recargar; tema oscuro persistente; **exportar → borrar → importar**; rechazo de archivo inválido; combinar/reemplazar.
- **Accesibilidad**: axe-core (WCAG 2.0/2.1 A y AA) sin violaciones graves/críticas en 10 rutas y en modo oscuro (las pruebas detectaron y se corrigieron fallos de contraste reales).
- **PWA**: caché propia `neurolab-precache-<versión>`; todos los recursos (incluido el GLB) precacheados; **recarga en modo avión** de inicio, atlas, fichas, laboratorios, fuentes y visor 3D; guardado de notas sin red; **actualización** a una versión nueva (`1.0.1-next`) con aviso, activación, recarga y eliminación de la caché anterior.

## 2. Dispositivos

| Perfil | Cómo se probó | Resultado |
|---|---|---|
| iPhone 13 (390×844) | **Emulación** de viewport/táctil en Chromium, CPU ×4 más lenta | Sin scroll horizontal, barra de pestañas, objetivos táctiles ≥ 36 px |
| iPhone SE (375×667) | Emulación, CPU ×4 | Ídem |
| iPad Pro 11 horizontal | Emulación | Barra lateral + paneles |
| Escritorio tipo Windows 1920×1080 | Emulación (UA de Edge) en Chromium Linux | Barra lateral + paneles |

**No probado en dispositivos reales**: no se pudo probar en Safari/WebKit de iPhone o iPad (el entorno solo tenía Chromium y no había dispositivos), ni en Windows real con Edge/Chrome, ni la instalación «Añadir a pantalla de inicio» / «Instalar aplicación», ni con VoiceOver o Narrador. Riesgos conocidos en iOS: Safari puede liberar el almacenamiento de PWAs poco usadas (mitigado con la copia de seguridad), y `navigator.storage.persist()` puede no estar disponible.

## 3. Rendimiento medido (Chromium, servidor local)

Tiempos de extremo a extremo medidos por Playwright (incluyen la latencia del propio Playwright):

| Perfil | Primer render | Cambio en simulación HH | Visor 3D listo (LOD inicial) |
|---|---|---|---|
| iPhone 13 emulado, CPU ×4 | ≈380 ms | ≈1,6 s | ≈830 ms (LOD bajo) |
| iPhone SE emulado, CPU ×4 | ≈430 ms | ≈1,6 s | ≈830 ms (LOD bajo) |
| iPad emulado | ≈120 ms | ≈0,4 s | ≈350 ms (LOD bajo, luego alto) |
| Escritorio | ≈140 ms | ≈0,45 s | ≈840 ms (LOD alto) |

La integración HH en sí tarda ≈9 ms (Node); el resto es renderizado React/SVG y la espera de Playwright. Con CPU ×4 el cambio de parámetro es perceptible (≈1,6 s): mejora pendiente (memoizar la gráfica o calcular en un Worker).

### Tamaños (dist/)

| Recurso | Tamaño | gzip |
|---|---|---|
| JS principal (app + contenido JSON) | 627 KB | 187 KB |
| JS del visor 3D (Three.js + R3F, carga diferida) | 930 KB | 252 KB |
| GLB LOD0 / LOD1 | 340 KB / 1,2 MB | 87 KB / 355 KB |
| CSS | 16 KB | 4,5 KB |
| **Total precacheado** | **3,3 MB** | **1,1 MB** |

En modo 2D ligero no se descargan ni el visor 3D ni el GLB al navegar (sí se precachean en la instalación para poder usarlos offline).

## 4. Limitaciones (honestas)

1. **Sin revisión experta ni validación clínica.** Todo el contenido está en estado «borrador». El texto se redactó desde conocimiento anatómico general; no se cotejó en línea con OpenStax ni con la TA2/TNA porque los sitios no eran accesibles. **Los términos latinos están pendientes de cotejo con la TA2.**
2. **Sin mallas anatómicas reales.** El atlas 3D usa un modelo esquemático procedural propio, claramente etiquetado. Z-Anatomy/BodyParts3D no pudieron descargarse y Blender no estaba disponible (ver `docs/MODELOS-3D.md`).
3. **Sin imágenes de histología** ni microfotografías: no hay licencia verificada que permita redistribuirlas.
4. **Esquemas SVG simplificados**: proporciones y límites aproximados (p. ej., tractos medulares, áreas corticales). Etiquetados como «no es neuroimagen».
5. **Motor de lesiones educativo**: reglas de manual; no modela variantes, lesiones múltiples, evolución temporal ni dominancia hemisférica atípica (asume hemisferio izquierdo dominante).
6. **Dermatomas** como texto (sin mapa corporal dibujado); los mapas reales se solapan y varían.
7. **Pruebas solo en Chromium**; dispositivos iOS/iPadOS/Windows reales sin probar (ver §2).
8. **Dependencias de desarrollo** con avisos de `npm audit` (Vitest 3 y glob/minimatch de workbox-build); no afectan al build servido (`npm audit --omit=dev`: 0 vulnerabilidades).
9. El tutor es **basado en reglas y respuestas preescritas** (25 entradas); si no hay coincidencia, lo dice y sugiere contenido relacionado, sin generar texto.
10. Los datos del usuario son **locales** al navegador; no hay sincronización entre dispositivos (por diseño: sin cuentas).

## 5. Cómo reproducir

```bash
cd neurolab
npm install
npm test
npm run test:e2e      # compila dist/ y dist-next/ y ejecuta Playwright
npm run check:sizes
```
