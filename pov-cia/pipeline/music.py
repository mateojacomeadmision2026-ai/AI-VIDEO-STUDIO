"""Procedural background music (no samples, no copyright): a soft, warm lo-fi loop.
Electric-piano style plucks over a gentle pad and bass, light brushed hi-hat, 78 BPM.
usage: python3 pipeline/music.py <duration_s> <out.wav>"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

dur = float(sys.argv[1]); out = sys.argv[2]
sr = 44100
n = int(dur * sr)
rng = np.random.default_rng(7)
bpm = 78
beat = 60 / bpm
bar = 4 * beat

def hz(m): return 440 * 2 ** ((m - 69) / 12)

# I - vi - IV - V in C major, voiced warm (maj7 / add9)
chords = [[48, 55, 59, 64, 67], [45, 52, 55, 60, 64], [41, 48, 52, 57, 60], [43, 50, 55, 59, 62]]
mix = np.zeros((2, n))

def add(sig, start, pan=0.0, gain=1.0):
    i0 = int(start * sr)
    if i0 >= n: return
    seg = sig[: n - i0] * gain
    mix[0, i0:i0 + len(seg)] += seg * (1 - pan) * 0.5 * 2 ** 0.5
    mix[1, i0:i0 + len(seg)] += seg * (1 + pan) * 0.5 * 2 ** 0.5

def epiano(f, length):
    t = np.arange(int(length * sr)) / sr
    env = np.exp(-t * 2.6) * np.clip(t / 0.006, 0, 1)
    tone = np.sin(2 * np.pi * f * t + 0.8 * np.exp(-t * 4) * np.sin(2 * np.pi * f * 2 * t))
    return tone * env

def pad(notes, length):
    t = np.arange(int(length * sr)) / sr
    env = np.clip(t / 1.2, 0, 1) * np.clip((length - t) / 1.2, 0, 1)
    s = sum(np.sin(2 * np.pi * hz(m) * (1 + d) * t) for m in notes for d in (-0.002, 0.002))
    return s * env / (2 * len(notes))

def hat(length=0.08):
    t = np.arange(int(length * sr)) / sr
    nz = sosfilt(butter(2, 6000, btype="high", fs=sr, output="sos"), rng.standard_normal(len(t)))
    return nz * np.exp(-t * 60)

pattern = [0, 2, 1, 3, 2, 4, 3, 2]  # arpeggio indices over 8 eighth-notes
t, k = 0.0, 0
while t < dur:
    ch = chords[k % 4]
    add(pad([m + 12 for m in ch[1:4]], bar + 1.2), t, 0, 0.16)
    add(epiano(hz(ch[0] - 12), bar), t, 0, 0.22)  # bass
    for j, p in enumerate(pattern):
        if rng.random() < 0.88:
            add(epiano(hz(ch[p] + 12), 1.6), t + j * beat / 2 + rng.uniform(0, 0.012), pan=(-0.3 if j % 2 else 0.3), gain=0.10)
    for j in range(8):
        add(hat(), t + j * beat / 2, pan=0.2, gain=0.035 if j % 2 else 0.02)
    t += bar; k += 1

# soft low-pass for warmth, fade in/out
mix = sosfilt(butter(2, 3500, fs=sr, output="sos"), mix)
tt = np.arange(n) / sr
mix *= np.clip(tt / 3.0, 0, 1) * np.clip((dur - tt) / 3.0, 0, 1)
mix = 0.6 * mix / (np.max(np.abs(mix)) + 1e-9)
wavfile.write(out, sr, (mix.T * 32767).astype(np.int16))
print("music", out, f"{dur:.2f}s")
