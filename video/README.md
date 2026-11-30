# Mineros de Chile — video vertical para TikTok

Video 9:16 (1080×1920, 30 fps) sobre el rescate de los 33 mineros (2010), con la narración grabada por el autor.
Sin voz IA. Ilustraciones 100 % por código (siluetas SVG), música ambiental sintetizada por código.

## Uso
```bash
npm install
pip install faster-whisper numpy scipy
WHISPER_MODEL=/ruta/a/whisper-small-ct2 ./make.sh narracion.wav
```
Resultado: `out/mineros_chile_tiktok.mp4` (dura exactamente lo mismo que la grabación).

## Pipeline
1. `pipeline/align.py` — transcribe la voz con Whisper local y alinea cada palabra del guion (`src/scenes.json`) con su tiempo real → `src/timeline.json` + `alignment_report.txt`.
2. `pipeline/music.py` — música de fondo procedural; pasa a acordes mayores cálidos en el final.
3. Remotion (`src/`) — 17 escenas, subtítulos palabra por palabra, texto corto en pantalla, zoom lento y parallax.
4. ffmpeg — voz normalizada (-14 LUFS) + música a -24 dB con ducking bajo la voz.
5. `pipeline/verify.py` — comprueba duración y sincronía.

`pipeline/provisional.py` genera tiempos estimados para previsualizar sin audio; `pipeline/stills.mjs` renderiza fotogramas de prueba.
