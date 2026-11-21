#!/usr/bin/env python3
"""
Original instrumental score for the "ACTÚA" video (45 s, no vocals).

Everything is synthesised from scratch with numpy, so the track is 100 %
original and royalty-free. Structure (synced to the subtitle script):

  0:00-0:09  ambient, tense, introspective: drone, dark pad, heartbeat
  0:09-0:21  build: piano-like ostinato, chord progression, kick, riser
  0:21       IMPACT ("Actuar... sí.")
  0:24-0:28  pull back: fear, heartbeat, high tension string
  0:28-0:40  full build: drums, strings, bass, 16th ostinato, snare roll
  0:40       final liberating hit in C major ("Esta es."), long tail, fade

Usage:  python3 scripts/generate_music.py public/actua-music.wav
"""
import sys
import wave

import numpy as np

SR = 48000
DUR = 45.0
N = int(SR * DUR)
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- helpers
def t_axis(n):
    return np.arange(n) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def fft_filter(x, lo=None, hi=None, order=2):
    """Zero-phase Butterworth-shaped low/high/band-pass via FFT."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if hi is not None:
        g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo is not None:
        with np.errstate(divide="ignore"):
            g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-6)) ** (2 * order))
    return np.fft.irfft(X * g, n=len(x))


def env_points(points, n=N):
    """Piecewise-linear envelope from [(time, value), ...]."""
    ts, vs = zip(*points)
    return np.interp(t_axis(n), ts, vs)


def place(buf, sig, start):
    i = int(start * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def adsr(n, a=0.01, r=0.3):
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def saw(freq, n, phase=0.0):
    ph = (phase + freq * t_axis(n)) % 1.0
    return 2 * ph - 1


def reverb(x, seconds=3.2, wet=0.35, seed=0, predelay=0.02):
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = t_axis(n)
    ir = r.standard_normal(n) * np.exp(-t * 6.9 / seconds)
    ir = fft_filter(ir, hi=6000, order=1)
    ir[: int(predelay * SR)] = 0
    ir /= np.sqrt(np.sum(ir**2))
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return x * (1 - wet) + y * wet


# ------------------------------------------------------------- instruments
def pad_note(m, dur, detune=0.12, voices=5, attack=1.2, release=1.5):
    n = int(dur * SR)
    s = np.zeros(n)
    for k in range(voices):
        d = (k - (voices - 1) / 2) * detune / voices
        s += saw(midi(m + d), n, rng.random())
    return s / voices * adsr(n, attack, release)


def piano_note(m, dur=1.6, vel=1.0):
    n = int(dur * SR)
    t = t_axis(n)
    f = midi(m)
    s = np.zeros(n)
    for h, (amp, dec) in enumerate(
        [(1.0, 2.2), (0.45, 3.5), (0.25, 5), (0.12, 7), (0.06, 9), (0.03, 12)], 1
    ):
        s += amp * np.sin(2 * np.pi * f * h * t * (1 + 0.0004 * h)) * np.exp(-t * dec)
    s *= adsr(n, 0.004, 0.25) * vel
    return s


def kick(vel=1.0, f0=110, f1=42, dec=0.45):
    n = int(0.9 * SR)
    t = t_axis(n)
    freq = f1 + (f0 - f1) * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    s = np.sin(ph) * np.exp(-t / dec)
    click = rng.standard_normal(n) * np.exp(-t * 300) * 0.25
    return np.tanh((s + click) * 1.6) * vel


def taiko(vel=1.0):
    n = int(2.0 * SR)
    t = t_axis(n)
    freq = 48 + 60 * np.exp(-t * 18)
    body = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 3.2)
    skin = fft_filter(rng.standard_normal(n), lo=150, hi=1800) * np.exp(-t * 22) * 0.9
    return np.tanh((body + skin) * 1.4) * vel


def snare(vel=1.0, dec=0.16):
    n = int(0.6 * SR)
    t = t_axis(n)
    noise = fft_filter(rng.standard_normal(n), lo=900, hi=9000) * np.exp(-t / dec)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.6
    return (noise * 0.8 + tone) * vel


def crash(dur=3.5, vel=1.0):
    n = int(dur * SR)
    t = t_axis(n)
    s = fft_filter(rng.standard_normal(n), lo=3500, hi=14000)
    return s * np.exp(-t * 2.2) * vel * 0.7


def heartbeat(vel=1.0):
    n = int(0.7 * SR)
    t = t_axis(n)

    def thump(delay, amp):
        tt = np.clip(t - delay, 0, None)
        on = (t >= delay).astype(float)
        return on * amp * np.sin(2 * np.pi * (38 + 30 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 14)

    return (thump(0, 1.0) + thump(0.22, 0.7)) * vel


def sub_boom(vel=1.0, dur=4.0):
    n = int(dur * SR)
    t = t_axis(n)
    freq = 26 + 40 * np.exp(-t * 2.5)
    s = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 0.9)
    return np.tanh(s * 2.0) * vel


def riser(dur, vel=1.0):
    n = int(dur * SR)
    t = t_axis(n)
    x = t / dur
    noise = rng.standard_normal(n)
    # crossfade three filtered bands to emulate an opening filter
    a = fft_filter(noise, lo=200, hi=900)
    b = fft_filter(noise, lo=900, hi=4000)
    c = fft_filter(noise, lo=3000, hi=12000)
    s = a * (1 - x) + b * np.sin(np.pi * x) + c * x**2
    tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (x * 2.0)) / SR) * 0.25
    return (s * 0.6 + tone) * (x**2.2) * vel


# ------------------------------------------------------------------- score
CHORDS = {
    "Am": (45, [57, 60, 64, 69]),
    "F": (41, [53, 57, 60, 65]),
    "C": (36, [55, 60, 64, 67]),
    "G": (43, [55, 59, 62, 67]),
    "Cmaj": (36, [55, 60, 64, 67, 74, 76]),
}
ARP = {
    "Am": [69, 72, 76, 72, 81, 76, 72, 76],
    "F": [65, 69, 72, 69, 77, 72, 69, 72],
    "C": [67, 72, 76, 72, 79, 76, 72, 76],
    "G": [67, 71, 74, 71, 79, 74, 71, 74],
}

pad_dark = np.zeros(N)   # 0-9, 24-28 (filtered low)
pad_main = np.zeros(N)   # 9-24, 28-45 (opens up)
bass = np.zeros(N)
keys = np.zeros(N)
drums = np.zeros(N)
fx = np.zeros(N)
tension = np.zeros(N)

# --- Section A: 0-9 ambient
drone = (np.sin(2 * np.pi * midi(33) * t_axis(N)) * 0.6
         + saw(midi(40), N) * 0.15 + saw(midi(45) + 0.3, N) * 0.1)
drone = fft_filter(drone, hi=260, order=2)
drone *= env_points([(0, 0), (2.5, 0.8), (9, 0.9), (12, 0.55), (21, 0.4),
                     (24, 0.9), (28, 0.8), (31, 0.35), (40, 0.4), (41, 0.0), (45, 0)])
place(pad_dark, pad_note(57, 9.5, attack=3.0, release=2.0) + pad_note(60, 9.5, attack=4.0, release=2.0), 0.0)
for i, m in enumerate([45, 52, 48]):          # sparse low piano notes
    place(keys, piano_note(m, 3.5, 0.35) + piano_note(m + 12, 3.5, 0.18), 1.0 + i * 3.0)
for k in range(6):                             # slow heartbeat 3-9 s
    place(drums, heartbeat(0.35 + 0.08 * k), 3.0 + k * 1.0)

# --- Section B: 9-21 build
prog_b = [("Am", 9), ("F", 11), ("C", 13), ("G", 15), ("Am", 17), ("F", 19)]
for name, st in prog_b:
    root, notes = CHORDS[name]
    for m in notes[:3]:
        place(pad_main, pad_note(m, 2.6, attack=0.6, release=0.8), st)
    place(bass, np.tanh(2 * np.sin(2 * np.pi * midi(root) * t_axis(int(2.2 * SR))))
          * adsr(int(2.2 * SR), 0.05, 0.5) * 0.6, st)
    for i, m in enumerate(ARP[name]):
        tt = st + i * 0.25
        vel = 0.12 + 0.38 * (tt - 9) / 12
        place(keys, piano_note(m, 1.2, vel), tt)
# G push leading into the impact (20-20.75)
for m in CHORDS["G"][1][:3]:
    place(pad_main, pad_note(m, 0.9, attack=0.1, release=0.2) * 1.2, 20.0)
for i, m in enumerate([67, 71, 74]):
    place(keys, piano_note(m, 0.8, 0.5), 20.0 + i * 0.25)
for b in range(int((20.5 - 15) / 0.5) + 1):    # four-on-the-floor kick 15-20.5
    tt = 15 + b * 0.5
    place(drums, kick(0.35 + 0.45 * (tt - 15) / 5.5), tt)
place(fx, riser(3.75, 0.9), 17.0)
place(fx, crash(2.5, 0.7)[::-1][-int(2.5 * SR):], 18.25)  # reverse cymbal into 20.75

# --- IMPACT at 21
place(drums, sub_boom(1.2, 4.5), 21.0)
place(drums, taiko(1.0), 21.0)
place(drums, kick(1.0, dec=0.7), 21.0)
place(fx, crash(4.0, 1.0), 21.0)
root, notes = CHORDS["Am"]
for m in notes + [m + 12 for m in notes[:2]]:
    place(pad_main, pad_note(m, 3.2, detune=0.2, attack=0.01, release=1.8) * 1.3, 21.0)
place(bass, np.tanh(3 * saw(midi(33), int(3 * SR))) * adsr(int(3 * SR), 0.01, 2.0) * 0.5, 21.0)
place(drums, taiko(0.55), 22.5)
place(drums, taiko(0.45), 23.25)
place(drums, taiko(0.4), 23.5)

# --- Section D: 24-28 fear / stillness
place(pad_dark, pad_note(57, 4.6, attack=0.8, release=1.5) * 0.9
      + pad_note(63, 4.6, attack=1.5, release=1.5) * 0.5, 24.0)   # tritone colour
tn = int(4.2 * SR)
trem = 0.6 + 0.4 * np.sin(2 * np.pi * 7 * t_axis(tn))
place(tension, (np.sin(2 * np.pi * midi(81) * t_axis(tn)) * 0.6
                + np.sin(2 * np.pi * midi(81.08) * t_axis(tn)) * 0.4)
      * trem * adsr(tn, 2.0, 0.6), 24.0)
for k in range(5):
    place(drums, heartbeat(0.55), 24.2 + k * 0.78)

# --- Section E: 28-40 full build
prog_e = [("F", 28), ("C", 30), ("G", 32), ("Am", 34), ("F", 36), ("G", 38)]
for name, st in prog_e:
    root, notes = CHORDS[name]
    prog = (st - 28) / 12
    for m in notes + [notes[0] + 12]:
        place(pad_main, pad_note(m, 2.4, detune=0.16, attack=0.3, release=0.6) * (0.8 + 0.5 * prog), st)
    for i in range(16):                        # driving 8th-note bass
        tt = st + i * 0.125 * 1.0
        if i % 2 == 0:
            bn = int(0.2 * SR)
            place(bass, np.tanh(2.5 * np.sin(2 * np.pi * midi(root) * t_axis(bn))) * adsr(bn, 0.003, 0.08)
                  * (0.45 + 0.3 * prog), tt)
    arp = ARP[name]
    for i in range(16):                        # 16th-note ostinato
        tt = st + i * 0.125
        place(keys, piano_note(arp[i % 8] + (12 if prog > 0.5 and i % 4 == 0 else 0), 0.7,
                               0.22 + 0.25 * prog), tt)
for b in range(24):                            # kick on every beat
    tt = 28 + b * 0.5
    place(drums, kick(0.6 + 0.35 * b / 24), tt)
for b in range(12):                            # taiko accents
    tt = 28 + b * 1.0 + (0.75 if b % 2 else 0)
    place(drums, taiko(0.35 + 0.35 * b / 12), tt)
for b in range(32, 38):                        # backbeat 32-38
    place(drums, snare(0.55), b + 0.5)
# snare roll 38 -> 39.85, accelerating
tt, step = 38.0, 0.25
while tt < 39.85:
    place(drums, snare(0.25 + 0.6 * (tt - 38) / 1.85, dec=0.09), tt)
    step = max(0.045, step * 0.86)
    tt += step
place(fx, riser(2.85, 1.0), 37.0)

# --- FINAL at 40: liberation, C major
place(drums, sub_boom(1.3, 5.0), 40.0)
place(drums, taiko(1.0), 40.0)
place(drums, kick(1.0, dec=0.8), 40.0)
place(fx, crash(5.0, 1.0), 40.0)
root, notes = CHORDS["Cmaj"]
for m in notes:
    place(pad_main, pad_note(m, 5.0, detune=0.18, attack=0.02, release=4.0) * 1.15, 40.0)
for m in [79, 84, 88, 91]:                     # shimmer
    place(keys, piano_note(m, 4.5, 0.3), 40.0 + (m - 79) * 0.02)
place(bass, np.tanh(2 * np.sin(2 * np.pi * midi(36) * t_axis(int(5 * SR)))) * adsr(int(5 * SR), 0.01, 4.0) * 0.7, 40.0)

# -------------------------------------------------------------------- mix
# Main pad: brightness opens with the story.
pad_lo = fft_filter(pad_main, hi=700, order=2)
pad_hi = fft_filter(pad_main, hi=3800, order=2)
bright = env_points([(0, 0), (9, 0.0), (20.5, 0.6), (21, 1.0), (24, 0.3),
                     (28, 0.2), (40, 1.0), (45, 0.8)])
pad_main_f = pad_lo * (1 - bright) + pad_hi * bright
pad_dark_f = fft_filter(pad_dark, hi=450, order=2)
keys_f = fft_filter(keys, hi=7000, order=1)
bass_f = fft_filter(bass, hi=600, order=2)

# Section B starts soft and grows into the impact.
grow = env_points([(0, 1), (9, 0.4), (15, 0.65), (20.7, 1.0), (45, 1)])
pad_main_f *= grow
bass_f *= grow
keys_f *= env_points([(0, 1), (9, 0.6), (20.7, 1.0), (45, 1)])

# Dramatic silence just before each big hit.
gap = env_points([(0, 1), (20.70, 1), (20.76, 0), (20.99, 0), (21.0, 1),
                  (39.82, 1), (39.88, 0), (39.99, 0), (40.0, 1), (45, 1)])

bus = (drone * 0.22 + pad_dark_f * 0.30 + pad_main_f * 0.22 + keys_f * 0.50
       + bass_f * 0.55 + tension * 0.10 + fx * 0.35)
drums_bus = drums * 0.55

def stereo(sig, width_seed):
    l = reverb(sig, 3.4, 0.42, seed=width_seed)
    r = reverb(sig, 3.4, 0.42, seed=width_seed + 100)
    return np.stack([l, r])

mix = stereo(bus * gap, 1) + stereo(drums_bus * gap, 50) * 0.9
# drums dry punch on top of reverb
mix += np.stack([drums_bus * gap, drums_bus * gap]) * 0.5

master = env_points([(0, 0), (0.8, 1), (42.0, 1), (45, 0)])
mix *= master
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
mix /= np.max(np.abs(mix)) / 0.89

out = sys.argv[1] if len(sys.argv) > 1 else "public/actua-music.wav"
pcm = (mix.T * 32767).astype("<i2")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())

# quick intensity report per section
for a, b in [(0, 9), (9, 21), (21, 24), (24, 28), (28, 40), (40, 45)]:
    seg = mix[:, int(a * SR):int(b * SR)]
    print(f"{a:>2}-{b:<2}s  RMS {20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9):6.1f} dBFS")
print("wrote", out)
