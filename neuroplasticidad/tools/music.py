#!/usr/bin/env python3
"""Música ambiental procedural (sin samples ni material con derechos de autor).

Lee src/timeline.json para:
  - durar exactamente lo mismo que el video,
  - colocar "swells" suaves al inicio de cada sección,
  - bajar el volumen (ducking) mientras habla el narrador.
Salida: public/audio/music.mp3
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parent.parent
SR = 32000
rng = np.random.default_rng(7)


def midi(n: float) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


def pad_voice(freq: float, n: int, detune: float = 0.12) -> np.ndarray:
    t = np.arange(n) / SR
    out = np.zeros(n)
    for d in (-detune, 0.0, detune):
        f = freq * 2 ** (d / 12)
        ph = rng.uniform(0, 2 * np.pi)
        # Suma de armónicos suaves (timbre cálido tipo "pad")
        for h, a in ((1, 1.0), (2, 0.35), (3, 0.12), (4, 0.05)):
            out += a * np.sin(2 * np.pi * f * h * t + ph * h)
    return out / 3


def envelope(n: int, attack: float, release: float) -> np.ndarray:
    a = int(attack * SR)
    r = int(release * SR)
    env = np.ones(n)
    env[:a] = np.linspace(0, 1, a) ** 2
    env[n - r:] = np.linspace(1, 0, r) ** 2
    return env


def main() -> None:
    tl = json.loads((ROOT / "src" / "timeline.json").read_text(encoding="utf-8"))
    fps = tl["fps"]
    total = tl["durationInFrames"] / fps
    n_total = int(total * SR) + SR
    L = np.zeros(n_total)
    R = np.zeros(n_total)

    # Progresión: Am9 – Fmaj7 – Cmaj7 – G6sus (8 s por acorde, con solapamiento)
    chords = [
        [45, 57, 60, 64, 71],
        [41, 57, 60, 64, 69],
        [48, 55, 59, 64, 67],
        [43, 55, 59, 62, 64],
    ]
    chord_len = 8.0
    overlap = 2.5
    t0 = 0.0
    i = 0
    while t0 < total:
        notes = chords[i % len(chords)]
        n = int((chord_len + overlap) * SR)
        s = int(t0 * SR)
        e = min(n_total, s + n)
        seg = np.zeros(e - s)
        for k, note in enumerate(notes):
            v = pad_voice(midi(note), e - s)
            seg += v * (0.55 if k == 0 else 0.32)
        seg *= envelope(e - s, 2.8, 3.2)[: e - s]
        pan = 0.5 + 0.15 * np.sin(i)
        L[s:e] += seg * (1 - pan)
        R[s:e] += seg * pan
        t0 += chord_len
        i += 1

    # Pulso suave tipo "campana" (arpegio lento) para dar sensación de avance
    bpm = 84
    step = 60 / bpm / 2
    bell_notes = [69, 72, 76, 79, 76, 72]
    t = 0.0
    j = 0
    while t < total - 1:
        chord = chords[int(t // chord_len) % len(chords)]
        base = chord[1:]
        note = base[j % len(base)] + 12
        dur = int(1.6 * SR)
        s = int(t * SR)
        e = min(n_total, s + dur)
        tt = np.arange(e - s) / SR
        b = np.sin(2 * np.pi * midi(note) * tt) * np.exp(-tt * 3.2)
        b += 0.3 * np.sin(2 * np.pi * midi(note) * 2.01 * tt) * np.exp(-tt * 5)
        amp = 0.05 if j % 2 == 0 else 0.03
        pan = 0.3 if j % 2 == 0 else 0.7
        L[s:e] += b * amp * (1 - pan)
        R[s:e] += b * amp * pan
        t += step
        j += 1

    # Swells (ruido filtrado ascendente + golpe grave) al inicio de cada sección
    for sc in tl["scenes"]:
        if sc.get("section") is None:
            continue
        is_header = sc["id"] in ("intro",) or sc["lines"] and sc["lines"][0]["from"] > 2 * fps
        if not is_header:
            continue
        at = sc["from"] / fps
        # riser
        rdur = 1.8
        s = int(max(0, at - rdur + 0.2) * SR)
        e = int((at + 0.2) * SR)
        noise = rng.standard_normal(e - s)
        sos = butter(2, [400, 3000], btype="band", fs=SR, output="sos")
        noise = sosfilt(sos, noise)
        noise *= np.linspace(0, 1, e - s) ** 3 * 0.10
        L[s:e] += noise
        R[s:e] += noise[::-1] * 0.8 + noise * 0.2
        # golpe grave
        bdur = int(2.5 * SR)
        s2 = int((at + 0.2) * SR)
        tt = np.arange(bdur) / SR
        boom = np.sin(2 * np.pi * (55 * np.exp(-tt * 0.6)) * tt) * np.exp(-tt * 2.2) * 0.35
        e2 = min(n_total, s2 + bdur)
        L[s2:e2] += boom[: e2 - s2]
        R[s2:e2] += boom[: e2 - s2]

    # Reverb: respuesta impulsional sintética (ruido con caída exponencial)
    ir_len = int(3.0 * SR)
    tt = np.arange(ir_len) / SR
    irL = rng.standard_normal(ir_len) * np.exp(-tt * 2.0)
    irR = rng.standard_normal(ir_len) * np.exp(-tt * 2.0)
    irL /= np.sqrt(np.sum(irL ** 2))
    irR /= np.sqrt(np.sum(irR ** 2))
    wetL = fftconvolve(L, irL)[:n_total]
    wetR = fftconvolve(R, irR)[:n_total]
    L = 0.65 * L + 0.55 * wetL
    R = 0.65 * R + 0.55 * wetR

    # Filtro paso bajo suave para que no compita con la voz
    sos = butter(2, 5200, btype="low", fs=SR, output="sos")
    L = sosfilt(sos, L)
    R = sosfilt(sos, R)

    # Ducking según las frases narradas
    speech = np.zeros(n_total)
    for sc in tl["scenes"]:
        for ln in sc["lines"]:
            s = int((sc["from"] + ln["from"]) / fps * SR)
            e = int((sc["from"] + ln["to"]) / fps * SR)
            speech[s:e] = 1.0
    # Suavizado (ataque/relajación ~0.5 s)
    win = int(0.5 * SR)
    kernel = np.ones(win) / win
    speech = np.convolve(speech, kernel, mode="same")
    speech = np.clip(speech * 1.6, 0, 1)
    gain = 1.0 - 0.55 * speech

    # Mensaje final: subir la música hacia el cierre
    final = next(s for s in tl["scenes"] if s["id"] == "final")
    fs_ = int(final["from"] / fps * SR)
    lift = np.ones(n_total)
    lift[fs_:] = np.linspace(1.0, 1.25, n_total - fs_)
    gain *= lift

    L *= gain
    R *= gain

    # Fade in / out
    n = int(total * SR)
    L = L[:n]
    R = R[:n]
    fi = int(2.0 * SR)
    fo = int(5.0 * SR)
    for ch in (L, R):
        ch[:fi] *= np.linspace(0, 1, fi)
        ch[-fo:] *= np.linspace(1, 0, fo) ** 1.5

    stereo = np.stack([L, R], axis=1)
    stereo *= 10 ** (-3 / 20) / np.max(np.abs(stereo))
    wav = ROOT / "out" / "music.wav"
    wav.parent.mkdir(exist_ok=True)
    sf.write(wav, stereo.astype(np.float32), SR)
    out = ROOT / "public" / "audio" / "music.mp3"
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-ar", "48000", "-b:a", "160k", str(out)],
        check=True,
    )
    print(f"Música: {total:.1f}s -> {out}")


if __name__ == "__main__":
    main()
