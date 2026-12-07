# Inventario de modelos 3D

**Origen**: BodyParts3D 3.0 (DBCLS), licencia CC BY-SA 2.1 JP. El origen, el crédito y las modificaciones están en `ASSET_LICENSES.md`.
**Sujeto**: modelo único de varón adulto japonés, de BodyParts3D.
**Unidades en la app**: metros, eje Y hacia arriba, sujeto mirando a +Z y su lado izquierdo en +X.

| Sistema | Archivo | Estructuras | Triángulos (app) | Triángulos (original) | Tamaño |
|---|---|---:|---:|---:|---:|
| Esquelético | `skeletal.glb` | 248 | 264 832 | 2 362 198 | 1,16 MB |
| Muscular | `muscular.glb` | 437 | 446 092 | 18 308 056 | 2,03 MB |
| Nervioso | `nervous.glb` | 98 | 149 800 | 2 040 104 | 0,69 MB |
| Cardiovascular | `cardiovascular.glb` | 65 | 100 530 | 756 682 | 0,44 MB |
| Digestivo | `digestive.glb` | 46 | 69 186 | 556 272 | 0,30 MB |
| Respiratorio | `respiratory.glb` | 9 | 36 376 | 363 880 | 0,16 MB |
| Linfático | `lymphatic.glb` | 3 | 26 166 | 87 228 | 0,11 MB |
| Tegumentario (piel) | `integumentary.glb` | 1 | 23 998 | 1 586 498 | 0,10 MB |
| Urinario | `urinary.glb` | 6 | 13 078 | 37 390 | 0,06 MB |
| Endocrino | `endocrine.glb` | 4 | 12 546 | 37 250 | 0,05 MB |
| Reproductor | `reproductive.glb` | 12 | 7 844 | 20 396 | 0,04 MB |
| Órganos de los sentidos | `sense.glb` | 2 | 7 560 | 40 044 | 0,03 MB |
| **Total** | | **931** | **1 158 008** | **26 195 998** | **5,0 MB** |

## Asignación de sistema y región
- **Sistema**: según la jerarquía FMA de BodyParts3D, con reglas didácticas documentadas en `tools/asset-pipeline/build_assets.py` (`PRIMARY_OVERRIDES`). Por ejemplo, dientes, encías y labios → digestivo; globo ocular → sentidos; hipófisis y pineal → endocrino.
- **Región**: calculada geométricamente a partir de la caja envolvente y de umbrales calibrados en referencias óseas (`build_catalog.py`). Si es compatible, se combina con la región FMA. La región es una **ayuda de navegación**: no se usa como dato evaluable en las preguntas.
- Distribución: cabeza 220, miembro inferior 187, miembro superior 168, tórax 152, cuello 60, abdomen 58, espalda 54, pelvis 31, varias 1.

## Limitaciones conocidas
- Es un único modelo, masculino y adulto: no muestra variantes anatómicas, diferencias por sexo ni edad.
- El sistema nervioso de BodyParts3D incluye sobre todo encéfalo y vía óptica: no hay nervios periféricos completos.
- Algunas estructuras compuestas aparecen por partes (por ejemplo, las porciones del deltoides). Sus fichas las agrupan con `alsoKeys`.
- La simplificación conserva la forma general, pero suaviza detalles finos (forámenes pequeños, crestas sutiles). Para aumentar el detalle, sube `SYSTEM_RATIO` y vuelve a ejecutar el pipeline.
- Varias mallas comparten nombre (por ejemplo, partes de cartílagos costales). En la identificación 3D se acepta cualquiera de ellas.

## Regenerar los modelos
```bash
# Requisitos: Python 3.11+, pip install trimesh fast-simplification scipy numpy
# Datos de origen: git clone https://github.com/Kevin-Mattheus-Moerman/bodyparts3d
tools/asset-pipeline/run_pipeline.sh /ruta/a/bodyparts3d/assets/BodyParts3D_data
```
El listado completo de estructuras (ID, nombre en inglés y español, sistema, región, lado, triángulos) está en `src/data/generated/catalog.json`.
