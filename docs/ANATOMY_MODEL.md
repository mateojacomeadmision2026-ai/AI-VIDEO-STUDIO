# Modelo anatómico esquemático

## Origen

Todo el abdomen 3D **se genera por código** en `src/scenes/anatomy/geometry.ts`. No se usa ningún modelo descargado, escaneado ni derivado de imágenes médicas. Se revisó NIH 3D como posible fuente de modelos con licencia, pero **no se incorporó ningún modelo** (ver [ASSETS_AND_LICENSES.md](ASSETS_AND_LICENSES.md)).

## Qué representa

- **Situación relativa** de 11 estructuras: piel, tejido subcutáneo, músculos de la pared, peritoneo parietal, hígado, vesícula biliar, estómago, intestino delgado, intestino grueso (con apéndice), aorta abdominal y vena cava inferior.
- **Orden de capas** de la pared abdominal, de superficial a profunda.
- **Lateralidad:** el paciente mira hacia +Z, por lo que su lado derecho queda en −X. El hígado y la vesícula están a la derecha del paciente, el estómago a la izquierda, la aorta a la izquierda de la vena cava y ambas por delante de la columna.

## Qué NO representa

- Forma, tamaño, grosor ni proporciones reales.
- Variantes anatómicas, segmentación hepática, peritoneo visceral, mesenterios, páncreas, bazo, riñones, duodeno ni ramas vasculares. La columna lumbar solo aparece como contexto y no se puede seleccionar.
- No sirve para planificar procedimientos ni para medir.

## Construcción

| Estructura | Técnica |
|---|---|
| Capas de la pared | `torsoShell`: superficie de revolución con radios variables por altura (`torsoRadii`) y una ventana de corte escalonada, más pequeña en cada capa más profunda |
| Hígado | Esfera deformada: aplanada en vertical, con la cara inferior hundida |
| Vesícula | Esfera alargada que se estrecha hacia el cuello |
| Estómago, intestinos y vasos | `variableTube`: tubo con radio variable a lo largo de una curva Catmull-Rom. El intestino delgado es una curva serpenteante determinista; el grueso es un marco con apéndice |

`geometry.test.ts` comprueba que ninguna geometría tenga posiciones `NaN` o infinitas y que las capas queden anidadas.

## Revisión pendiente

El modelo y las fichas deben pasar la revisión de un docente de anatomía antes de usarse en un curso. Lo correcto, cuando sea posible, es sustituir el modelo por uno con licencia compatible (por ejemplo, CC BY), con atribución, y mantener esta página actualizada.
