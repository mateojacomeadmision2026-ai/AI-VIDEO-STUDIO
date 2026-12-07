# Guía de contenido: cómo editar y revisar las fichas

El contenido es **dato**, separado del código de la aplicación. Para corregir o ampliar una ficha basta con editar un archivo de texto y volver a compilar. No hace falta tocar componentes ni lógica.

## Dónde está cada cosa

| Archivo | Contenido |
|---|---|
| `src/content/cards/bones.ts` | Huesos |
| `src/content/cards/muscles.ts` | Músculos |
| `src/content/cards/organs.ts` | Órganos |
| `src/content/cards/nervous.ts` | Sistema nervioso (nervios y encéfalo) |
| `src/content/cards/vessels.ts` | Vasos y válvulas |
| `src/content/sources.ts` | Bibliografía (referencias completas) |
| `src/content/types.ts` | Campos de cada tipo de ficha y sus etiquetas en español |
| `content/nomenclature/names-es.tsv` | Nombres en español de las 931 mallas (nombre base y género para la lateralidad) |
| `content/nomenclature/groups-es.tsv` | Nombres de grupos |

## Vínculo entre ficha y modelo 3D
`key` es el **nombre base inglés** de la estructura en BodyParts3D, sin lateralidad. Por ejemplo, `"femur"` cubre «right femur» y «left femur». Si un concepto aparece en varias mallas (las porciones del deltoides), las otras claves se listan en `alsoKeys`. Los nombres base existentes están en `src/data/generated/catalog.json` (campo `baseEn`).

## Campos por tipo

| Tipo | Campos |
|---|---|
| Hueso (`bone`) | clasificación, localización, accidentes anatómicos, articulaciones, inserciones musculares, relaciones, importancia clínica |
| Músculo (`muscle`) | origen, inserción, inervación, irrigación, acción principal, acciones secundarias, relaciones, importancia clínica |
| Órgano (`organ`) | localización, anatomía macroscópica, función, irrigación, inervación, relaciones, histología básica, importancia clínica |
| Nervio (`nerve`) / encéfalo (`brain`) | origen, trayecto, territorio, funciones, relaciones, consecuencias de lesiones, importancia clínica (encéfalo: localización, irrigación) |
| Vaso (`vessel`) | origen, trayecto, ramas, territorio, relaciones, importancia clínica |

Campos comunes: `latin`, `synonyms` (también sirven para la búsqueda), `summary`, `related` (claves de otras estructuras), `sources`, `review`, `reviewedBy`, `pending`.

## Reglas editoriales (obligatorias)
1. **No inventar.** Cada dato debe estar en al menos una de las fuentes citadas en `sources`. Si se usa una fuente nueva, añádela a `sources.ts` con la referencia completa.
2. **Marcar lo dudoso.** Si un campo no está verificado, añade su nombre a `pending` (por ejemplo, `pending: ["bloodSupply"]`). La ficha lo mostrará como «pendiente de verificación» y **ese campo no se usará en las evaluaciones**.
3. **Estado editorial honesto.** Todas las fichas se entregan como `review: "draft"`. Sólo un docente que haya revisado la ficha completa puede cambiarla a:
   ```ts
   review: "reviewed",
   reviewedBy: "Nombre del docente, institución, AAAA-MM-DD",
   ```
   Las pruebas impiden marcar una ficha como revisada sin `reviewedBy`.
4. **Redacción propia.** Resume con tus palabras; no copies párrafos de los libros (derechos de autor).
5. **Nomenclatura**: Terminologia Anatomica (TA2) en su uso hispano. Los nombres tradicionales van en `synonyms` (por ejemplo, «peroné» para la fíbula).

## Efecto de la revisión en la aplicación
- Las fichas en borrador se muestran con un aviso en el atlas, la biblioteca y el tutor.
- Por defecto, las **evaluaciones sólo usan fichas revisadas**, además de los nombres y sistemas del catálogo FMA. El usuario puede incluir las fichas en borrador explícitamente, y esas preguntas se marcan.
- El tutor cita textualmente los campos de la ficha y sus fuentes.

## Validación automática
```bash
npm run validate:content   # o npm test
```
Comprueba que cada ficha apunte a geometría real del atlas, que no haya claves duplicadas, que las fuentes estén registradas, que las relaciones resuelvan, que los campos obligatorios no estén vacíos, que el estado editorial sea coherente y que los títulos estén en español. Además, `src/quiz/quiz.test.ts` verifica que las preguntas generadas no tengan respuestas duplicadas ni ambiguas.

## Nomenclatura en español de las mallas
`content/nomenclature/names-es.tsv` tiene tres columnas: nombre base inglés, nombre en español y género (`m`, `f`, `mp`, `fp`) para concordar «derecho/derecha/derechos/derechas». Tras editarlo, regenera el catálogo:
```bash
python3 tools/asset-pipeline/build_catalog.py
```
El script falla si alguna estructura queda sin nombre en español.

## Estado actual del contenido
239 fichas (91 huesos, 78 músculos, 25 órganos, 19 del sistema nervioso y 26 vasos) que cubren 445 de las 931 estructuras. **Todas en borrador**, a la espera de revisión docente. Ningún campo está marcado como pendiente.
