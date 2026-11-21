# Silencio — TikTok 1080x1920 · 30 fps · 60 s

Made with **HyperFrames** (HeyGen, local CLI `hyperframes@0.9.77`).

- `proj/index.html` + `proj/scene.js`: the composition. A deterministic canvas (flat black silhouettes over warm gradients) driven by the root GSAP timeline.
- `audio/synth.py`: procedural soundtrack (ambience + effects + music, no voices). Generates `proj/assets/soundtrack.wav`.

```bash
python3 audio/synth.py proj/assets/soundtrack.wav
cd proj && npx hyperframes render -q standard -f 30 -o ../out/silencio.mp4
```
