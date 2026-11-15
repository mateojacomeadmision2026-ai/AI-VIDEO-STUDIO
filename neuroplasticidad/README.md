# Neuroplasticidad y el cerebro del estudiante

Video educativo de **7:56 min** en español (1920×1080, 30 fps) hecho con **Remotion + Three.js**.
Explica qué es la neuroplasticidad, cómo influyen los hábitos en el aprendizaje y qué cambia
en el cerebro al adoptar rutinas saludables.

## Video final

▶️ [`video/neuroplasticidad.mp4`](video/neuroplasticidad.mp4) — 7:56 min, 1920×1080, 30 fps, audio estéreo
normalizado a −16 LUFS, subtítulos en pantalla. Es una versión comprimida (≈95 MB) para el repositorio;
`node tools/render.mjs` genera la versión de máxima calidad (≈245 MB) en `out/`.

## Contenido

| # | Sección | Qué se ve |
|---|---------|-----------|
| 0 | Introducción | Cerebro 3D procedural con actividad neuronal, título y leyenda de etiquetas científicas |
| 1 | ¿Qué es la neuroplasticidad? | Inmersión en una red neuronal 3D, neurona con potencial de acción y mielina, sinapsis con vesículas, neurotransmisores y receptores, LTP / LTD, hipocampo y corteza prefrontal |
| 2 | ¿Cómo afectan los malos hábitos? | Videos cortos y recompensa variable, correlación ≠ causalidad, multitarea y memoria de trabajo, consolidación durante el sueño, dopamina y error de predicción de recompensa, estrés crónico |
| 3 | Hábitos para mejorar | Sueño por edades, ejercicio (flujo sanguíneo y BDNF), recuperación activa, repetición espaciada, bloques de concentración, alimentación y regulación del estrés |
| 4 | ¿Qué sucede al cambiar hábitos? | Inmediato vs. semanas vs. meses, rango real de formación de hábitos (Lally et al., 2010), mito de los 21 días, circuito 3D que gana eficiencia con la práctica |
| 5 | Ejemplo práctico | Estudiante A vs. Estudiante B con barras cualitativas (no datos reales) |
| 6 | Conclusión | Empezar por un hábito pequeño, constancia > perfección, mensaje final y referencias |

### Rigor científico

Cada afirmación lleva una etiqueta visible en pantalla:

- **Evidencia sólida** — consenso respaldado por muchos estudios (con la referencia).
- **Evidencia en desarrollo / Hipótesis** — temas abiertos o estudios mayormente correlacionales.
- **Simplificación visual** — la animación simplifica la realidad (escala, número de sinapsis, etc.).
- **Ejemplo ilustrativo** / **Recomendación práctica** — comparaciones hipotéticas y sugerencias.

El guion evita deliberadamente: la dopamina como “sustancia que se agota”, la idea de que las
redes sociales destruyen neuronas y el mito de que el cerebro “se reinicia en 21 días”.
Las referencias completas aparecen al final del video (`src/scenes/Section6.tsx`).

## Estructura

```
narration/script.json   Guion: escenas, frases, cues de animación y etiquetas de evidencia
tools/tts.py            Voz (Kokoro TTS, offline) → public/audio/narration.mp3 + src/timeline.json
tools/music.py          Música ambiental procedural (sin samples) → public/audio/music.mp3
tools/stills.mjs        Fotogramas sueltos para revisión
tools/render.mjs        Render por escenas (reanudable), unión y mezcla final de audio
src/three/              Cerebro procedural, neurona, sinapsis, red neuronal, circuito, partículas
src/scenes/             Escenas por sección
src/components/         Subtítulos, etiquetas, paneles, gráficos e iconos
```

La línea de tiempo se genera a partir de la duración real de cada frase narrada, así que
las animaciones están sincronizadas con la voz mediante *cues* (`useCue("ltp")`).

## Uso

```bash
npm install
npm run dev                       # Remotion Studio

# Regenerar voz y línea de tiempo (requiere los modelos de Kokoro)
pip install kokoro-onnx soundfile numpy scipy
#   descargar kokoro-v1.0.onnx y voices-v1.0.bin desde
#   https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
KOKORO_MODEL_DIR=ruta/a/modelos python3 tools/tts.py
python3 tools/music.py

# Render final (sin GPU se usa SwiftShader vía --gl=swangle)
node tools/render.mjs             # → out/neuroplasticidad.mp4
bash tools/compress.sh            # → video/neuroplasticidad.mp4 (≈90 MB)
```

Si Remotion no puede descargar su navegador, define `REMOTION_BROWSER` con la ruta a un
Chrome/Chromium headless local.

## Créditos técnicos

- Animación: Remotion 4, React Three Fiber, Three.js (geometrías y shaders propios).
- Voz: síntesis de voz Kokoro (voz `em_alex`, español latinoamericano).
- Música: generada por código (`tools/music.py`).
- Tipografías: Inter y Space Grotesk (SIL Open Font License, vía Fontsource).
