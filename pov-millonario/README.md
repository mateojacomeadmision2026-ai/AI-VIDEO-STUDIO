# POV: Te haces millonario pero lo ocultas — video YouTube 16:9

1920×1080, 30 fps. Guion: `guion.md` (texto sin cambios). Voces con ElevenLabs (solo voz); animación 100 % por código en Remotion; música procedural sin derechos.

## Voces (ElevenLabs, `eleven_multilingual_v2`, 1 toma por línea)
| Personaje | Voz |
|---|---|
| Narrador y "Tú" | Ricardo – Warm Latin Storyteller (`QqIO8lxICtMN6K5CkeOf`) |
| Señora de la tienda | LUISA – Voz documental |
| Ortega | Voz de Marco |
| Ramírez | Santiago – Gravelly and commanding |
| Daniela | Daniela – Cálida, Emotiva y Dinámica |
| Mamá | Adriana – Alegre y amigable |
| Bryan | Isaak |
| Kevin | Juan Pablo |
| Doña Rosa | Mechi – Calm, Sweet Storyteller |
| Vendedor | Alan – Latino neutro |

Las 77 tomas están en `audio/raw/` (`audio/segments.json` = texto y voz de cada una). `make.sh` no vuelve a llamar a ElevenLabs.

## Pipeline (`./make.sh`)
1. `pipeline/build_voice.py` — une las tomas (recorta silencios, iguala volumen, pausas naturales) → `public/voice.wav` + `src/segments.json`.
2. `pipeline/align.py` — faster-whisper local, línea por línea → `src/timeline.json` (tiempo de cada palabra del guion; 99,4 % encontradas).
3. `pipeline/envelope.py` — volumen de la voz por fotograma → boca del personaje que habla.
4. `pipeline/music.py` — música lo-fi procedural.
5. Remotion (`src/`): `shots.ts` (guion visual anclado a palabras), `kit/` (monigotes, círculos, objetos), `bg/` (13 fondos), `Subtitles.tsx`.
6. `mix.sh` — voz a −14 LUFS + música −24 dB con ducking; versión ligera 720p.
7. `pipeline/verify.py` — duración = audio y sincronía de subtítulos medida sobre el MP4 final.

Modelo Whisper: paquetes npm `@skillninja/shortmovie-telop-model-p0..p3` (unir `model.bin.part*` y comprobar `model.sha256`).
`pipeline/stills.mjs out/dir <segundos…>` renderiza fotogramas de prueba; `pipeline/t.py c01_03:domingo` convierte anclas a segundos.
