# ¿Qué le pasa a tu cerebro cuando te enamoras?

Video de divulgación científica vertical (9:16, 1080×1920, 30 fps, 90 s) para TikTok, Instagram Reels y YouTube Shorts.

**Entregable:** `output/cerebro_enamorado_9x16.mp4` (H.264 + AAC, subtítulos integrados).

## Pipeline

| Paso | Herramienta | Archivo |
|---|---|---|
| Narración (voz masculina joven, español latino) | ElevenLabs `eleven_v4`, voz *Lizardo – Latin Social Media* | `src/narration.txt` → `audio/narration_raw.mp3` |
| Tiempos palabra por palabra | ElevenLabs Scribe (alineación forzada) | `audio/words_raw.json` |
| Ajuste a 90 s | pausas recortadas + `rubberband` ×1.155 con formantes preservados | `src/process_voice.py` → `build/words.json` |
| Imágenes realistas (ojo, celular, abrazo) | ElevenLabs Image (gpt-image-2.5) | `assets/*.png` |
| Anatomía 3D (cerebro, corazón, morph a pareja) | three.js, nubes de puntos procedurales | `src/three-scenes.js` |
| Motion graphics, títulos, subtítulos | Canvas 2D, render determinista por fotograma | `src/scene.js` |
| Render | Playwright + Chromium (4 procesos) → ffmpeg | `src/render.js` |
| Música + SFX + mezcla | síntesis original en numpy, ducking, -14 LUFS / -1.5 dBTP | `src/audio.py` |

Reproducir:

```bash
python3 src/process_voice.py .
NODE_PATH=$(npm root -g) node src/render.js 4      # → build/video_silent.mp4 + build/cues.json
python3 src/audio.py .                              # → audio/mix.wav
ffmpeg -i build/video_silent.mp4 -i audio/mix.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p \
       -c:a aac -b:a 256k -movflags +faststart -shortest output/cerebro_enamorado_9x16.mp4
```

## Rigor científico (decisiones de guion visual)

- **Dopamina** se presenta como *motivación y recompensa* ("más motivación, no solo placer"); la animación muestra la vía del área tegmental ventral al núcleo accumbens y la corteza prefrontal.
- **Mariposas**: respuesta del sistema nervioso autónomo (simpático y parasimpático/vago) sobre corazón, respiración y abdomen; sin afirmar mecanismos más específicos.
- **Neuroimagen**: se muestran *cambios* de actividad (aumentos y disminuciones) en regiones de evaluación social; se aclara explícitamente que la capacidad de razonar se mantiene.
- **Oxitocina**: se dibuja su estructura real (nonapéptido con puente disulfuro Cys1–Cys6) y luego como **un nodo entre muchos sistemas** (vasopresina, dopamina, opioides endógenos, memoria, corteza prefrontal, regulación emocional) para no presentarla como "la hormona del amor".
- **Dolor social**: diagrama de Venn "Dolor físico / Dolor social" con "mecanismos compartidos" y el rótulo "Relacionados, pero NO idénticos". No se afirma que el amor sea una adicción.

## Zonas seguras

Títulos entre y≈230–480 px, subtítulos centrados en y≈1300 px desplazados 30 px a la izquierda (columna de botones a la derecha), etiquetas anatómicas limitadas a x 70–950 px y fuera de la banda de subtítulos. Nada por debajo de y≈1560 px salvo el fondo.

## Licencias y uso

- **Música y efectos de sonido**: compuestos y sintetizados desde cero en `src/audio.py` (sin samples de terceros).
- **Voz e imágenes**: generadas con ElevenLabs en una cuenta del **plan gratuito**. Los términos del plan gratuito de ElevenLabs no incluyen licencia comercial y piden atribución; si el video se va a monetizar o usar comercialmente, hay que regenerar la voz/imágenes con un plan de pago (o revisar los términos vigentes). Sin marcas de agua en el video.
