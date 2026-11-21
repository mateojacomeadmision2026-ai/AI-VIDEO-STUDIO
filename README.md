# AI-VIDEO-STUDIO
AI video generation and editing with codex and Remotion

## ACTÚA: video motivacional solo con subtítulos

Video vertical de 45 s (1080×1920, 30 fps) para TikTok, Reels y Shorts.
No tiene narrador. Muestra una silueta humana sobre fondo oscuro con niebla, una luz en el horizonte que va creciendo, texto animado y música instrumental original.

- **Render final:** `renders/actua.mp4`
- **Composición:** `src/actua/` (Remotion + React)
- **Música:** `scripts/generate_music.py` → `public/actua-music.wav`. Se sintetiza con numpy, así que es 100 % original y libre de derechos.

### Estructura

| Archivo | Qué contiene |
| --- | --- |
| `src/actua/timeline.ts` | **Todos los tiempos**: bloques de subtítulos, curvas de luz, de caminar y de cámara, y los golpes musicales |
| `src/actua/Subtitles.tsx` | Animación del texto: fade-in suave, fade-out rápido, aparición palabra por palabra y énfasis en palabras clave |
| `src/actua/Silhouette.tsx` | Silueta de perfil con cinemática (caderas, rodillas, brazos, postura e inclinación de cabeza) |
| `src/actua/walk.ts` | Integra el ciclo de caminar para que el paso y el desplazamiento sean continuos |
| `src/actua/Actua.tsx` | Escena: cielo, luz con rayos, niebla en capas, suelo con parallax, viñeta, grano, flashes y temblor en los golpes |

### Editar el texto

En `BLOCKS` (`src/actua/timeline.ts`), cada bloque tiene `start`/`end` en segundos y hasta 2 líneas.
- Una palabra entre `*asteriscos*` se muestra en grande y en negrita, con brillo.
- `byWord: true` hace que la línea aparezca palabra por palabra.
- `delay` sirve para la pausa dramática antes de la segunda línea.
- `impact: true` da entrada con golpe, que se usa en "Actuar…" y en "Esta es.".

### Comandos

```bash
npm install
npm run music          # regenera public/actua-music.wav (requiere python3 + numpy)
npm run studio         # vista previa interactiva
npm run render:actua   # renderiza renders/actua.mp4
```

Fuente: Montserrat (SIL Open Font License, `public/fonts/OFL.txt`), incluida localmente para que el render funcione sin conexión.
