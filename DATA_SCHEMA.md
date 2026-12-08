# Esquema de datos

Los tipos están definidos en `src/domain/model/types.ts` y `src/domain/time/dates.ts`. Todo el contenido vive en `src/data/` y se consulta mediante `src/data/repository.ts`.

## Fechas

```ts
interface HDate {
  y: number;                 // año ASTRONÓMICO: 1 a. C. = 0, 2 a. C. = −1, 117 d. C. = 117
  m?: number; d?: number;    // mes y día opcionales
  precision: 'year' | 'month' | 'day' | 'decade' | 'century' | 'millennium';
  approx?: boolean;          // se muestra con «c.»
}
interface DateRange { start: HDate; end?: HDate; ongoing?: boolean }
```

Crea siempre las fechas con los ayudantes `bc(2500)` (→ y = −2499) y `ad(1492, { m: 10, d: 12 })`. **Nunca** escribas años astronómicos a mano. Límites: 10 000 a. C. (`MIN_YEAR`) – año actual (`MAX_YEAR`).

## Campos comunes (`BaseRecord`)

| Campo | Tipo | Regla |
|---|---|---|
| `id` | `string` | kebab-case, único dentro de su colección |
| `title` | `string` | nombre en español |
| `summary` | `string` | 1–3 frases |
| `sources` | `string[]` | ids de `HistoricalSource`; nunca vacío |
| `certainty` | `'confirmado' \| 'aproximado' \| 'debatido' \| 'desconocido'` | obligatorio |
| `reviewedAt` | `string` (ISO) | fecha de la última revisión |
| `uncertaintyNotes?` | `string` | qué no se sabe y por qué |

## Modelos

### `HistoricalEvent`
`date: DateRange`, `categories: EventCategory[]` (politica, sociedad, ciencia, cultura, religion, economia, exploracion, guerra, tecnologia, ambiente), `regions: RegionId[]`, `location?: GeoPoint`, `placeId?`, `civilizations: string[]`, `people: string[]`, `related: string[]` (ids de acontecimientos), `relevance: 1|2|3`, `details?: { context, participants, causes, development, result, consequences }` (las batallas usan este bloque), `debates?: { topic, positions[] }[]`.

### `Civilization`
`altNames?`, `period: DateRange`, `regions`, `center: GeoPoint` (**centro de referencia, no frontera**), `locationText`, `origin`, `politics`, `economy`, `society`, `culture`, `religion`, `science`, `transformations`, `relations: { civilizationId, description }[]`, `places: string[]`, `color` (hex), `latam?`, `debates?`.

### `HistoricalPerson`
`altNames?`, `birth?: HDate`, `death?: HDate`, `active?: DateRange` (reinado o actividad cuando es más fiable), `roles`, `civilizations`, `location: GeoPoint`, `places`, `biography`, `context`, `legacy`, `timeline: { date: HDate, text }[]`, `debates?`, `latam?`. **Sin citas textuales inventadas.**

### `HistoricalPlace`
`modernName`, `modernCountry`, `kind: 'ciudad' | 'sitio-arqueologico' | 'campo-de-batalla' | 'region' | 'monumento'`, `location: GeoPoint`, `description`, `civilizations`, `period?`, `latam?`.

### `GeoPoint`
`{ lat, lng, precision: 'exacta' | 'aproximada' | 'debatida', note? }` — lat ∈ [−90, 90], lng ∈ [−180, 180].

### `HistoricalPeriod`
`id`, `title`, `range`, `description`, `scope` (las periodizaciones no son universales), `sources`, `certainty`.

### `HistoricalBoundary`
`civilizationId`, `validity: DateRange`, `kind: 'poligono-documentado' | 'area-aproximada'`, `geometry: { type: 'circle', center: [lng, lat], radiusKm } | { type: 'Polygon', coordinates }`, `boundaryNotes`. Un `poligono-documentado` exige una fuente de tipo `datos` que contenga la geometría.

### `HistoricalRoute`
`validity`, `kind: 'documentada' | 'reconstruccion-aproximada'`, `path: [lng, lat][]`, `waypoints: string[]` (descripción de los puntos documentados), `civilizations`, `events`, `color`.

### `HistoricalSource`
`id`, `kind: 'libro' | 'articulo' | 'fuente-primaria' | 'institucion' | 'datos'`, `title`, `authors?`, `editors?`, `year?`, `publisher?`, `journal?`, `volume?`, `pages?`, `doi?`, `url?`, `notes?`.

### `QuizQuestion`
Base: `id`, `difficulty: 'facil'|'medio'|'dificil'`, `topic: 'cronologia'|'geografia'|'personajes'|'civilizaciones'|'conceptos'|'ecuador'`, `prompt`, `explanation`, `related: EntityRef[]`, `sources`, `reviewedAt`. Variantes:

| `type` | Campos | Respuesta correcta |
|---|---|---|
| `multiple` | `options: string[]`, `answer: number` | índice |
| `truefalse` | `answer: boolean` | valor |
| `order` | `eventIds: string[]` | **calculada** a partir de las fechas de los eventos |
| `locate` | `placeIds: string[]`, `answerPlaceId` | lugar |
| `match` | `pairs: { personId, civilizationId }[]` | cada par (puntuación parcial) |

## Validación automática (`src/data/integrity.test.ts`)

- Mínimos de contenido (≥ 40 acontecimientos, ≥ 15 civilizaciones, ≥ 20 personajes, ≥ 10 lugares, ≥ 30 preguntas) y reparto por regiones.
- Ids únicos por colección; todas las fuentes y referencias cruzadas existen.
- Rangos de fechas válidos (inicio ≤ fin, dentro de los límites) y coordenadas válidas.
- Coherencia persona–acontecimiento (el personaje vivía o estaba activo en la fecha).
- Áreas aproximadas siempre circulares; un `poligono-documentado` debe ser un polígono y citar una fuente de tipo `datos`.
- Preguntas coherentes: respuestas dentro de las opciones, eventos/lugares existentes, órdenes sin fechas empatadas, parejas personaje–civilización respaldadas por la ficha del personaje.

## Respaldo de la biblioteca (JSON)

```json
{
  "format": "timeatlas-backup",
  "version": 1,
  "exportedAt": "ISO",
  "data": {
    "favorites": [{ "type": "civilization", "id": "valdivia" }],
    "collections": [{ "id": "…", "name": "…", "items": [], "createdAt": "ISO" }],
    "history": [{ "type": "event", "id": "…", "at": "ISO" }],
    "attempts": [{ "questionId": "…", "correct": true, "score": 1, "at": "ISO" }],
    "sessions": [{ "id": "…", "at": "ISO", "total": 10, "score": 7.5, "difficulty": "todas", "topic": "todos" }],
    "lastExploration": { "path": "/atlas", "year": 117, "at": "ISO" }
  }
}
```
La importación valida el formato y descarta entradas mal formadas.
