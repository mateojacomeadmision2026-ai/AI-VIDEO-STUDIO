#!/usr/bin/env python3
"""Genera la narración (TTS offline con Kokoro) y la línea de tiempo del video.

Entrada:  narration/script.json
Salida:   public/audio/narration.mp3   (pista completa de voz)
          src/timeline.json            (escenas, frases, subtítulos y cues en frames)

Modelos: descarga kokoro-v1.0.onnx y voices-v1.0.bin desde
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
y apunta KOKORO_MODEL_DIR a esa carpeta (por defecto tools/models).

Cada frase se sintetiza por separado y se guarda en caché (narration/.cache),
así que solo se regeneran las frases que cambian.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "narration" / "script.json"
CACHE = ROOT / "narration" / ".cache"
OUT_WAV = ROOT / "out" / "narration.wav"
OUT_MP3 = ROOT / "public" / "audio" / "narration.mp3"
OUT_TIMELINE = ROOT / "src" / "timeline.json"

FPS = 30
SR = 24000
GAP = 0.3  # silencio entre frases (s)
MAX_CAPTION_CHARS = 78


def trim_silence(audio: np.ndarray, thresh: float = 0.006, pad: float = 0.04) -> np.ndarray:
    idx = np.where(np.abs(audio) > thresh)[0]
    if len(idx) == 0:
        return audio
    p = int(pad * SR)
    return audio[max(0, idx[0] - p): min(len(audio), idx[-1] + p)]


def split_caption(text: str) -> list[str]:
    """Divide una frase larga en fragmentos legibles, cortando en signos de puntuación."""
    if len(text) <= MAX_CAPTION_CHARS:
        return [text]
    parts = re.split(r"(?<=[\.,:;\?!])\s+", text)
    chunks: list[str] = []
    cur = ""
    for part in parts:
        cand = (cur + " " + part).strip()
        if len(cand) <= MAX_CAPTION_CHARS or not cur:
            cur = cand
        else:
            chunks.append(cur)
            cur = part
    if cur:
        chunks.append(cur)
    # Fragmentos aún demasiado largos: cortar por palabras cerca de la mitad
    out: list[str] = []
    for c in chunks:
        while len(c) > MAX_CAPTION_CHARS + 20:
            words = c.split(" ")
            acc, i = 0, 0
            target = min(len(c) // 2 if len(c) < 2 * MAX_CAPTION_CHARS else MAX_CAPTION_CHARS, MAX_CAPTION_CHARS)
            while i < len(words) and acc + len(words[i]) < target:
                acc += len(words[i]) + 1
                i += 1
            i = max(1, i)
            out.append(" ".join(words[:i]))
            c = " ".join(words[i:])
        out.append(c)
    return out


def main() -> None:
    data = json.loads(SCRIPT.read_text(encoding="utf-8"))
    voice = data.get("voice", "em_alex")
    lang = data.get("lang", "es-419")
    speed = float(data.get("speed", 1.0))

    CACHE.mkdir(parents=True, exist_ok=True)
    model_dir = Path(os.environ.get("KOKORO_MODEL_DIR", ROOT / "tools" / "models"))
    kokoro = None

    def synth(text: str) -> np.ndarray:
        nonlocal kokoro
        key = hashlib.sha1(f"{voice}|{lang}|{speed}|{text}".encode()).hexdigest()[:16]
        path = CACHE / f"{key}.wav"
        if path.exists():
            audio, _ = sf.read(path, dtype="float32")
            return audio
        if kokoro is None:
            from kokoro_onnx import Kokoro

            kokoro = Kokoro(str(model_dir / "kokoro-v1.0.onnx"), str(model_dir / "voices-v1.0.bin"))
        audio, sr = kokoro.create(text, voice=voice, speed=speed, lang=lang)
        assert sr == SR, sr
        audio = trim_silence(np.asarray(audio, dtype=np.float32))
        sf.write(path, audio, SR)
        print(f"  TTS ({len(audio) / SR:5.2f}s) {text[:70]}", file=sys.stderr)
        return audio

    track: list[np.ndarray] = []
    t = 0.0  # segundos acumulados
    scenes_out = []
    captions_out = []

    def add_silence(sec: float) -> None:
        nonlocal t
        n = int(round(sec * SR))
        track.append(np.zeros(n, dtype=np.float32))
        t += n / SR

    for sc in data["scenes"]:
        scene_start = t
        add_silence(sc.get("leadIn", 0.6))
        lines_out = []
        for i, line in enumerate(sc["lines"]):
            if i > 0:
                add_silence(line.get("pauseBefore", GAP))
            audio = synth(line.get("say") or line["text"])
            start = t
            track.append(audio)
            t += len(audio) / SR
            end = t
            lines_out.append(
                {
                    "text": line["text"],
                    "cue": line.get("cue"),
                    "tag": line.get("tag"),
                    "from": round((start - scene_start) * FPS),
                    "to": round((end - scene_start) * FPS),
                }
            )
            # Subtítulos: tiempo proporcional a la longitud de cada fragmento
            chunks = split_caption(line["text"])
            total_chars = sum(len(c) for c in chunks)
            ct = start
            for c in chunks:
                dur = (end - start) * len(c) / total_chars
                captions_out.append({"text": c, "from": round(ct * FPS), "to": round((ct + dur) * FPS)})
                ct += dur
        add_silence(sc.get("tail", 0.6))
        # Alinear el inicio de la siguiente escena a un frame exacto
        frames = int(np.ceil((t - scene_start) * FPS - 1e-6))
        add_silence(scene_start + frames / FPS - t)
        scenes_out.append(
            {
                "id": sc["id"],
                "section": sc.get("section"),
                "title": sc.get("title"),
                "from": round(scene_start * FPS),
                "durationInFrames": frames,
                "lines": lines_out,
            }
        )

    full = np.concatenate(track)
    total_frames = int(np.ceil(len(full) / SR * FPS))
    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)
    OUT_MP3.parent.mkdir(parents=True, exist_ok=True)
    # Normalizar a un pico de -1 dBFS
    peak = float(np.max(np.abs(full))) or 1.0
    full = full * (10 ** (-1 / 20) / peak)
    sf.write(OUT_WAV, full, SR)
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-i", str(OUT_WAV), "-ar", "48000", "-ac", "1",
         "-b:a", "160k", str(OUT_MP3)],
        check=True,
    )

    timeline = {
        "fps": FPS,
        "durationInFrames": total_frames,
        "scenes": scenes_out,
        "captions": captions_out,
    }
    OUT_TIMELINE.write_text(json.dumps(timeline, ensure_ascii=False, indent=1), encoding="utf-8")
    mins = len(full) / SR / 60
    print(f"Duración total: {int(mins)}:{(mins % 1) * 60:04.1f}  ({total_frames} frames)")
    for s in scenes_out:
        print(f"  {s['id']:<16} {s['from'] / FPS:7.1f}s  {s['durationInFrames'] / FPS:6.1f}s")


if __name__ == "__main__":
    main()
