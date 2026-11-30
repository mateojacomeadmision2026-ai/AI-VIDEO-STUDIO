# Entrega

- `pov_millonario_ligero.mp4` — 1280×720, versión ligera (39 MB).
- Versión completa 1920×1080 (139 MB), partida en 2 trozos porque GitHub no acepta archivos de más de 100 MB:

```bash
cat pov_millonario_1080p.mp4.parte0 pov_millonario_1080p.mp4.parte1 > pov_millonario.mp4   # Mac / Linux
copy /b pov_millonario_1080p.mp4.parte0 + pov_millonario_1080p.mp4.parte1 pov_millonario.mp4   # Windows (cmd)
```
Comprobación opcional: el sha256 de `pov_millonario.mp4` debe coincidir con `pov_millonario_1080p.sha256`.
