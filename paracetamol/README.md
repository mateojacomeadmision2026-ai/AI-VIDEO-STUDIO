# ¿Cómo se fabrica el paracetamol desde cero?

Documental científico de 3 minutos (1920×1080, 30 fps), en español.

| Escena | Tiempo | Contenido |
|---|---|---|
| 1 · Introducción | 0:00–0:25 | Una tableta 3D se deshace en partículas que forman la molécula |
| 2 · Conociendo la molécula | 0:25–0:55 | C₈H₉NO₂, anillo aromático, –OH, amida → precursor 4-aminofenol |
| 3 · La reacción química | 0:55–1:28 | Acetilación animada: 4-aminofenol + anhídrido acético → paracetamol + ácido acético |
| 4 · Purificación y análisis | 1:28–1:58 | Cristalización, HPLC, espectro IR, aviso «sintetizado ≠ medicamento seguro» |
| 5 · Fabricación de las tabletas | 1:58–2:33 | Mezcla con excipientes, compresión, cinta y controles de calidad |
| 6 · Conclusión | 2:33–3:00 | La tableta vuelve a ser molécula: «De la química a la medicina» |

## Cómo está hecho

- **Voz en off:** ElevenLabs `eleven_v4`, voz «Joselo de Tacna» (narrador documental, español neutro), una toma por escena (`audio/s1.mp3` … `audio/s6.mp3`).
- **Música:** ElevenLabs Music `eleven_music_v2_5`, instrumental de 180 s (`audio/music.mp3`), atenuada automáticamente bajo la voz (sidechain).
- **Animación:** composición HTML/Canvas determinista (`index.html` + `scene.js`). `window.render(t)` dibuja el fotograma del segundo `t`. Las moléculas se dibujan como bolas y varillas con proyección 3D. Los subtítulos están sincronizados con las pausas reales de la narración.
- **Render:** Playwright (Chromium) captura los 5400 fotogramas y ffmpeg los codifica en H.264, con audio AAC.

## Regenerar

```bash
cd paracetamol
bash tools/render_all.sh # 4 procesos en paralelo → build/p0..p3.mp4
bash tools/finalize.sh   # narración + música atenuada + unión → paracetamol_documental.mp4
```

Vista previa de cualquier instante: `node tools/snap.js <carpeta> 12.5 40 75` genera JPG de esos segundos.

> Divulgación científica general: no incluye cantidades, condiciones ni procedimientos de laboratorio.
