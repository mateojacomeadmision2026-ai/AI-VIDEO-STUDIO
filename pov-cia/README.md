# POV: Eres miembro de la CIA — video corto YouTube 16:9

1920×1080, 30 fps, ~1:49. Guion original de ficción y comedia: `guion.md`.
Mismo motor que `../pov-millonario` (Remotion + monigotes por código, Whisper local, música procedural).

## Voces (ElevenLabs, `eleven_multilingual_v2`, 1 toma por línea, 1.397 créditos)
| Personaje | Voz |
|---|---|
| Narrador y "Tú" | Ricardo – Warm Latin Storyteller |
| Director | Murdock – Deep and commanding |
| Agente Morales | Emma – Fierce, Intense & Eloquent |
| Mamá | Adriana – Alegre y amigable |

Las 22 tomas están en `audio/raw/`. `./make.sh` regenera todo sin volver a llamar a ElevenLabs.
Nuevo respecto al millonario: fondos `src/bg/places.tsx` (sala gris, campo de entrenamiento, café, oficina del Director),
extras (tazas que se apilan, reloj acelerado, pasaportes, carpeta confidencial), `move`/`lookPatch` en los planos,
y `pipeline/check_anchors.py` para validar las anclas de `src/shots.ts`.
