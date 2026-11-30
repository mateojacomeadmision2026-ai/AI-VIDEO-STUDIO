"""Procedural ambient score (no samples, no copyright): slow minor pads that open into a warm
major chord for the last part. usage: python3 music.py <duration_s> <out.wav> [warm_from_s]"""
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

dur = float(sys.argv[1]); out = sys.argv[2]
warm = float(sys.argv[3]) if len(sys.argv) > 3 else dur * 0.8
sr = 44100
t = np.arange(int(dur * sr)) / sr
rng = np.random.default_rng(33)

def hz(m): return 440 * 2 ** ((m - 69) / 12)

# chord roots (MIDI) – A minor / F / C / G loop, then C major / F / C at the end
dark = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]]
bright = [[48, 60, 64, 67, 72], [41, 57, 60, 65, 69], [48, 60, 64, 67, 76]]
chord_len = 8.0
sig = np.zeros((2, len(t)))

def pad(notes, start, length, gain):
    i0, i1 = int(start * sr), min(len(t), int((start + length + 3) * sr))
    if i0 >= len(t): return
    tt = t[i0:i1] - start
    env = np.clip(tt / 3.0, 0, 1) * np.clip((length + 3 - tt) / 3.0, 0, 1)
    env = env ** 1.5
    for ch in range(2):
        acc = np.zeros_like(tt)
        for nn in notes:
            f = hz(nn)
            for det in (-0.12, 0.0, 0.12):
                ph = rng.uniform(0, 2 * np.pi)
                ff = f * 2 ** ((det + (0.05 if ch else -0.05)) / 12)
                acc += np.sin(2 * np.pi * ff * tt + ph) * 0.6 + 0.25 * np.sin(4 * np.pi * ff * tt + ph)
        lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.07 * tt + ch)
        sig[ch, i0:i1] += acc * env * lfo * gain / len(notes)

s, k = 0.0, 0
while s < warm:
    pad(dark[k % len(dark)], s, min(chord_len, warm - s + 1), 0.22)
    s += chord_len; k += 1
k = 0
while s < dur:
    pad(bright[min(k, len(bright) - 1)], s, chord_len, 0.28)
    s += chord_len; k += 1

# low drone + soft wind (filtered noise) for the underground feeling
drone = 0.12 * np.sin(2 * np.pi * hz(33) * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.05 * t))
wind = sosfilt(butter(2, [120, 600], btype="band", fs=sr, output="sos"), rng.standard_normal(len(t))) * 0.05
sig += drone + wind
sig = sosfilt(butter(4, 2200, fs=sr, output="sos"), sig)
fade = np.clip(t / 4.0, 0, 1) * np.clip((dur - t) / 3.0, 0, 1)
sig *= fade
sig = 0.5 * sig / (np.max(np.abs(sig)) + 1e-9)
wavfile.write(out, sr, (sig.T * 32767).astype(np.int16))
print("music", out, f"{dur:.2f}s")
