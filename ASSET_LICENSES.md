# Licencias de los recursos de CORPUS 3D

Este documento registra el origen, la licencia y las modificaciones de cada recurso que se distribuye con CORPUS 3D. Sólo se incluyen recursos cuya licencia permite la redistribución.

## 1. Modelos anatómicos 3D: BodyParts3D

| Campo | Valor |
|---|---|
| Recurso | BodyParts3D, versión 3.0 (publicación 2011-09-15) |
| Autor y titular | Database Center for Life Science (DBCLS), Research Organization of Information and Systems, Japón (antes Life Science Integrated Database Center) |
| Licencia | **Creative Commons Reconocimiento-CompartirIgual 2.1 Japón (CC BY-SA 2.1 JP)** |
| Texto de la licencia | https://creativecommons.org/licenses/by-sa/2.1/jp/ (traducción: https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en) |
| Página original de la licencia | http://lifesciencedb.jp/bp3d/info_en/license/index.html |
| Obtenido de | Copia de redistribución en GitHub: `Kevin-Mattheus-Moerman/bodyparts3d`, carpeta `assets/BodyParts3D_data` (commit `2c83c698788cff57f6317bddcf712e7acfbea7d8`). Esa copia conserva el archivo `LICENSE_content` con la licencia CC BY-SA 2.1 JP. |
| Artículo de referencia | Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K. *BodyParts3D: 3D structure database for anatomical concepts.* Nucleic Acids Res. 2009;37:D782-5. doi:10.1093/nar/gkn613 |

**Crédito exigido por el titular** (se reproduce tal cual):

> BodyParts3D, Copyright© 2008 Life Science Integrated Database Center licensed by CC Attribution-Share Alike 2.1 Japan

Dónde aparece el crédito dentro de la aplicación: la barra de estado del visor 3D, la pantalla de bienvenida del atlas, el pie de la página de inicio y Configuración → Datos y contenido. Este archivo se instala junto al ejecutable.

### Modificaciones realizadas (obra derivada)

La licencia CC BY-SA exige indicar los cambios y distribuir la obra derivada con la misma licencia. Los archivos `public/models/*.glb` son una **obra derivada de BodyParts3D** y se distribuyen bajo **CC BY-SA 2.1 JP**. Cambios aplicados por `tools/asset-pipeline`:

1. **Simplificación geométrica** (decimación cuádrica con `fast-simplification`). Proporción de triángulos conservada por sistema: esquelético 10 %, muscular 2,2 %, nervioso 7 %, cardiovascular 16 %, respiratorio 10 %, digestivo 14 %, urinario, reproductor y endocrino 35 %, linfático 30 %, sentidos 25 %, piel 3,5 %. Cada malla conserva entre 400 y 24 000 triángulos. En total quedan 1 158 008 triángulos de los 26 195 998 originales.
2. **Cambio de sistema de coordenadas**: de milímetros con Z hacia arriba a metros con Y hacia arriba (x, z, −y) / 1000.
3. **Agrupación por sistema corporal**: un archivo GLB por sistema. Cada nodo conserva como nombre el identificador original (FMA o BP).
4. **Compresión** con `gltfpack` (meshoptimizer, opciones `-cc -kn`).
5. **Exclusión** de las mallas de pelo (cabello, cejas), que no aportan valor anatómico.
6. **Nomenclatura en español** (`content/nomenclature/names-es.tsv`) y clasificación por región y sistema (`src/data/generated/catalog.json`), derivadas de los nombres y la jerarquía FMA de BodyParts3D. Se distribuyen también bajo CC BY-SA 2.1 JP.

Los modelos representan a **un único varón adulto** (el modelo de BodyParts3D). No reflejan la variabilidad anatómica entre personas.

## 2. Ontología FMA (nombres en inglés e identificadores)

Los nombres en inglés y los identificadores FMA se toman de los archivos de BodyParts3D (`parts_list_e.txt`, `conventional_part_of.txt`, `composite_parts.txt`), que se redistribuyen con la misma licencia CC BY-SA 2.1 JP. Foundational Model of Anatomy: © University of Washington, licencia CC BY 3.0.

## 3. Tipografía

| Recurso | Licencia | Origen |
|---|---|---|
| Inter (variable), Rasmus Andersson | SIL Open Font License 1.1 | Paquete npm `@fontsource-variable/inter`. Se incluye dentro de la aplicación y no se descarga de internet. |

## 4. Iconos

| Recurso | Licencia | Origen |
|---|---|---|
| Lucide | ISC | Paquete npm `lucide-react` |
| Logotipo de CORPUS 3D (`assets-src/icon.svg`) | MIT (igual que el código) | Diseño propio del proyecto |

## 5. Contenido textual

- **Fichas anatómicas** (`src/content/cards`): redactadas por el equipo del proyecto a partir de la bibliografía citada en cada ficha, sin copiar textos literales. Se distribuyen bajo MIT. Todas están en estado **borrador**, pendientes de revisión por un docente (ver `docs/CONTENT_GUIDE.md`).
- **Bibliografía citada** (`src/content/sources.ts`): sólo se incluyen las referencias bibliográficas. No se distribuye ningún contenido de esas obras.

## 6. Recursos que NO se incluyen

- Ningún modelo de aplicaciones o atlas comerciales.
- Ninguna fuente, imagen ni script cargado desde CDNs o servidores externos.
- No se incluye el instalador completo de Microsoft Edge WebView2. Es un componente del sistema que viene con Windows 11 y con Windows 10 actualizado; ver `docs/INSTALL.md`.

El registro de dependencias de software y sus licencias está en `docs/DEPENDENCIES.md`.
