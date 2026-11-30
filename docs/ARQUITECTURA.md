# Qwen Voice Studio — Propuesta de arquitectura (Fase 0)

> Estado: **propuesta pendiente de aprobación**. No se ha instalado ninguna
> dependencia. Lo único ejecutable por ahora es `scripts/check_hardware.py`
> (solo biblioteca estándar, sin red).

## 1. Compatibilidad del hardware objetivo

**Equipo:** HP Pavilion · AMD Ryzen 3 4300U · 8 GB RAM.

| Componente | Dato | Consecuencia |
|---|---|---|
| CPU | Zen 2, 4 núcleos / 4 hilos, 2,7–3,7 GHz, AVX2 + FMA, sin AVX-512 | Sirve para llama.cpp / ONNX Runtime / PyTorch en CPU. Es lenta para TTS autorregresivo: generará **más lento que tiempo real**. |
| GPU | Radeon Vega 5 integrada | **No tiene CUDA.** ROCm no da soporte oficial a iGPU de portátil. Vulkan (llama.cpp) es posible pero experimental y usa la **misma RAM**: no aporta memoria extra. Se trata como "sin GPU". |
| RAM | 8 GB compartidos (la iGPU reserva 0,5–2 GB) | Windows 11 en reposo ocupa ~3–3,5 GB → quedan **~3–4 GB útiles**. Linux deja ~5–6 GB. |
| Disco | (desconocido) | Modelos 2–5 GB + audio WAV de 60 min ≈ 350 MB por versión. Se recomiendan ≥ 15 GB libres. |

### Rutas de inferencia local evaluadas (Qwen3-TTS 12 Hz, 0,6 B)

| Ruta | RAM aprox. | Velocidad estimada en 4300U (RTF*) | Veredicto |
|---|---|---|---|
| PyTorch oficial (`qwen-tts`), float32 en CPU | 4–5 GB | 4–10× | Viable en Linux; **arriesgado en Windows** con 8 GB (swap, cuelgues). El propio FAQ indica que en CPU hay que usar float32 y que es 10–50× más lento que en GPU. |
| GGUF Q8 (talker/predictor con llama.cpp) + códec ONNX | ~2 GB | 2–4× | **Ruta local recomendada**. Proyectos comunitarios (p. ej. `HaujetZhao/Qwen3-TTS-GGUF`, `qwentts.cpp`) reportan RTF ≈ 1,3 en CPUs más potentes. |
| GGUF Q4/Q5 + códec ONNX | ~1,4 GB | 1,5–3× | Respaldo si falta RAM; posible pérdida leve de calidad. |
| 1,7 B en local | 7+ GB | — | **No viable** con 8 GB. Solo en la nube. |

\*RTF = segundos de cómputo por segundo de audio. Son **estimaciones**; la cifra
real se obtendrá con un benchmark de 30 s en el propio portátil antes de
comprometer ninguna ruta.

**Implicación práctica:** un documental de 60 min en local tardaría ~2–4 h
(GGUF) o ~4–10 h (PyTorch). Es asumible como trabajo nocturno gracias a la
reanudación por fragmentos, pero la nube debe absorber todo lo que su cuota
gratuita permita.

Las rutas GGUF son **comunitarias, no oficiales**: antes de adoptarlas se
verificará licencia (el modelo base es Apache-2.0), mantenimiento y que la
calidad en español sea comparable a la referencia PyTorch.

## 2. Proveedores en la nube (coste 0 USD)

| Proveedor | Tipo | Uso automatizado | Límite | Prioridad |
|---|---|---|---|---|
| Space oficial `Qwen/Qwen3-TTS` (ZeroGPU) | GPU compartida | Sí, vía `gradio_client` (endpoints de la pestaña "Use via API") | Cuota diaria de GPU por usuario (anónimo < cuenta gratuita); cola compartida | 1 — fragmentos cortos, generación de la voz de referencia con VoiceDesign 1.7B |
| Otros Spaces públicos de Qwen3-TTS (comunitarios) | ZeroGPU / CPU | Sí, si exponen API y sus términos no lo prohíben | Variable, pueden desaparecer | 2 — solo los que se validen y el usuario apruebe |
| Space propio duplicado en **CPU basic gratuita** (2 vCPU, 16 GB) | CPU en la nube | Sí (es tuyo) | Se duerme tras inactividad; lento | 3 — opcional: trabaja **en paralelo** al portátil sin consumir su RAM |
| Kaggle Notebooks (GPU T4 gratuita, ~30 h/semana) | Lotes | API oficial `kaggle kernels push` | Requiere verificación por teléfono, sin tarjeta | 4 — opcional para documentales largos; pendiente de revisar sus términos |

Reglas firmes del selector: **una sola cuenta por servicio, nunca crear cuentas
adicionales, nunca rotar IPs/tokens, respetar colas y errores de cuota**, y
nunca activar planes de pago. Google Colab gratuito queda **excluido** porque
sus términos no permiten uso no interactivo automatizado.

**Cuota:** ZeroGPU no ofrece un endpoint de "cuota restante". El sistema la
estima contando los segundos de GPU consumidos por día y la corrige con los
mensajes de error del Space (que indican el tiempo restante). Al recibir un
error de cuota, ese proveedor queda en pausa hasta el reinicio diario.

## 3. Selector inteligente

Antes de cada fragmento:

```
candidatos = [p for p in proveedores if p.habilitado and p.autorizado_para(proyecto)]
para cada p: estado = p.sondeo()      # vivo?, cola, cuota estimada, latencia reciente
puntuación = 0  si coste > 0           # descartado
           = w_vel · 1/ETA + w_cal · calidad + w_est · tasa_éxito_reciente
           − penalización por cambiar de proveedor dentro de la misma escena
elegido = max(puntuación); si falla → siguiente; si todos fallan → local
si local inviable (RAM/tiempo) → fragmento queda "pendiente", el trabajo se guarda y se notifica
```

- La ETA usa el RTF medido por proveedor (media móvil) × duración estimada del
  texto (≈ 14–16 caracteres/s en español narrado) + tiempo de cola.
- Penalizar el cambio de proveedor dentro de una escena reduce saltos de timbre.

## 4. Consistencia de voz entre proveedores

Los altavoces predefinidos de Qwen3-TTS CustomVoice no son nativos en español,
así que la estrategia es **clonación con el modelo Base** usando una
*identidad de voz* fija por narrador:

1. `voz.wav` (10–20 s) + su transcripción exacta.
2. Origen de la referencia (a elegir): grabación propia o de un narrador que
   consienta, **o** generada una vez con VoiceDesign 1.7B en la nube
   ("voz masculina adulta, español latinoamericano neutro, tono documental") y
   luego congelada.
3. La misma referencia se usa en nube y en local, con la misma semilla y
   parámetros de muestreo; después se normaliza todo a 24 kHz y −16 LUFS.

> **Privacidad:** enviar la referencia o el guion a un Space externo es
> compartirlo con terceros. Cada proyecto tiene un interruptor
> "permitir nube" (desactivado por defecto) y los archivos privados nunca
> salen del equipo sin ese permiso.

## 5. Narración profesional

- **Pausas:** marcas en el guion `[pausa 800ms]`, `[pausa larga]`; párrafo = 600 ms, escena = 1,2 s (configurable). Se insertan como silencio real.
- **Velocidad:** instrucción de estilo cuando el modelo la admite + ajuste fino con `atempo` de FFmpeg (0,85–1,15×, sin cambiar el tono).
- **Pronunciación:** diccionario YAML por proyecto y global (`ADN → a de ene`, `Tyrannosaurus rex → tiranosaurio rex`, `km/h → kilómetros por hora`), expansión de números, fechas y unidades en español.
- **Regeneración:** cada fragmento tiene ID estable (hash de texto + voz + parámetros); se puede regenerar uno solo, con otro proveedor o semilla, sin tocar el resto.

## 6. Producción

- **Troceado:** escenas (`## Escena`) → párrafos → frases; fragmentos de 150–400 caracteres sin cortar frases.
- **Estado persistente:** SQLite + carpeta por proyecto. Cada fragmento: `pendiente → generando → listo | error`. Reanudar = procesar lo no listo. "Comprobar faltantes" valida que cada WAV existe, dura lo esperado y no está en silencio.
- **Salida:** WAV maestro, MP3 (libmp3lame), SRT (tiempos reales de cada fragmento) y MP4 (video + voz + música con *ducking* `sidechaincompress` de FFmpeg).

## 7. Componentes y estructura

```
qvs/
  core/        proyectos, troceado, diccionario, estado (SQLite), ensamblado
  engines/     base.py · cloud_gradio.py · local_gguf.py · local_torch.py · mock.py
  selector/    sondeos, cuotas, puntuación, reintentos
  media/       ffmpeg: concatenar, normalizar, mezclar, SRT, MP3/MP4
  api/         FastAPI en 127.0.0.1:8765 (solo local) + cola de trabajos
  mcp/         servidor MCP (stdio) que envuelve la API
  web/         interfaz estática (HTML/CSS/JS sin compilación)
scripts/       check_hardware.py · benchmark.py · download_models.py
tests/         unitarias (con motor simulado) + prueba de humo end-to-end
```

**API local / MCP** (mismas operaciones): `create_project`, `start_narration`,
`get_progress`, `stop`, `resume`, `regenerate_fragment`, `list_outputs`,
`get_file`, `quota_status`. El servidor MCP stdio funciona con Claude Code,
Codex y Google Antigravity (los tres admiten MCP).

**Interfaz:** estilo Apple minimalista — tipografía del sistema, mucho espacio
en blanco, modo claro/oscuro; panel de proyectos, editor de guion con
fragmentos resaltados por estado, selector de voces con muestra, reproductor
por fragmento y maestro, indicador nube/local por fragmento, ETA, cuotas e
historial.

## 8. Dependencias propuestas (pendientes de permiso)

| Fase | Paquetes | Tamaño aprox. |
|---|---|---|
| 1 · Núcleo, API, UI, MCP (motor simulado) | `fastapi`, `uvicorn`, `pydantic`, `pyyaml`, `num2words`, `mcp`, `pytest`, `httpx`; **FFmpeg** (sistema) | ~60 MB |
| 2 · Nube | `gradio_client`, `huggingface_hub` | ~20 MB |
| 3a · Local GGUF (recomendado) | `llama-cpp-python` o binario de llama.cpp, `onnxruntime`, `numpy`, `soundfile` + modelos GGUF/ONNX (~1–2 GB) | ~2 GB |
| 3b · Local PyTorch (referencia) | `torch` CPU, `qwen-tts`, `transformers` + modelo 0,6 B (~2,5 GB) | ~4 GB |

## 9. Plan por fases

0. **(hecho)** Verificador de hardware + esta propuesta.
1. Núcleo completo con motor simulado: troceado, estado, reanudación, SRT, FFmpeg, API, MCP, interfaz, pruebas.
2. Proveedor nube (Space oficial) + selector + seguimiento de cuota.
3. Proveedor local: benchmark real en el portátil de 3a vs 3b, adoptar el ganador.
4. Pruebas end-to-end: video corto de 30 s y documental de 10 min; documentación de usuario.
