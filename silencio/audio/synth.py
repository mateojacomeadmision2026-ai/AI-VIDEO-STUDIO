"""Procedural soundtrack for "Silencio" (60 s, 48 kHz stereo).
Ambience + SFX + music, all synthesized. No voices of any kind.
Event times mirror proj/scene.js."""
import sys
import numpy as np

SR = 48000
DUR = 60.0
N = int(SR * DUR)
OUT = sys.argv[1] if len(sys.argv) > 1 else "soundtrack.wav"

rs = np.random.default_rng(7)
mix = np.zeros((N, 2))
T = np.arange(N) / SR


# ---------------------------------------------------------------- helpers
def tt(d):
    return np.arange(int(d * SR)) / SR


def spec_filter(x, lo=None, hi=None, order=2, tilt=0.0):
    """Zero-phase magnitude filter via FFT (circular -> periodic if x spans the loop)."""
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = np.ones_like(f)
    fs = np.maximum(f, 1.0)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / fs) ** (2 * order))
    if hi:
        g *= 1 / np.sqrt(1 + (fs / hi) ** (2 * order))
    if tilt:
        g *= (fs / 1000.0) ** tilt
    return np.fft.irfft(X * g, n)


def noise(d, seed=None):
    r = np.random.default_rng(seed) if seed is not None else rs
    return r.standard_normal(int(d * SR))


def norm(x):
    m = np.max(np.abs(x)) + 1e-12
    return x / m


def env_ad(n, a, d_tau):
    t = np.arange(n) / SR
    e = np.exp(-t / d_tau)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def fade(x, fi=0.005, fo=0.02):
    n = len(x)
    a, b = min(n, int(fi * SR)), min(n, int(fo * SR))
    x = x.copy()
    if a > 0:
        x[:a] *= np.linspace(0, 1, a)
    if b > 0:
        x[-b:] *= np.linspace(1, 0, b)
    return x


def place(sig, t0, gain=1.0, pan=0.0, buf=None):
    """Add mono (or stereo) sig at time t0 with constant-power pan (-1..1)."""
    buf = mix if buf is None else buf
    i0 = int(round(t0 * SR))
    if sig.ndim == 1:
        th = (pan + 1) * np.pi / 4
        st = np.stack([sig * np.cos(th), sig * np.sin(th)], 1) * np.sqrt(2)
    else:
        st = sig
    st = st * gain
    if i0 < 0:
        st = st[-i0:]
        i0 = 0
    i1 = min(len(buf), i0 + len(st))
    if i1 > i0:
        buf[i0:i1] += st[: i1 - i0]


def gain_curve(pts):
    """Piecewise linear gain over the whole timeline: [(t, g), ...]."""
    ts, gs = zip(*pts)
    return np.interp(T, ts, gs)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- sound atoms
def bell(f, d=1.6, bright=1.0):
    t = tt(d)
    parts = [(1, 1.0, 1.0), (2.0, 0.5, 0.6), (2.76, 0.35 * bright, 0.4), (5.4, 0.18 * bright, 0.22), (8.9, 0.08 * bright, 0.12)]
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (tau * d * 0.45)) for r, a, tau in parts)
    return fade(s * env_ad(len(t), 0.002, 10), 0.001, 0.05)


def marimba(f, d=0.5):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.12) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.03)
    return fade(s * env_ad(len(t), 0.001, 10), 0.001, 0.02)


def pop(f0=600, f1=1400, d=0.09):
    t = tt(d)
    f = np.linspace(f0, f1, len(t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03)
    return fade(s, 0.001, 0.01)


def notif(kind, base=1.0):
    if kind == 0:  # two-tone ding
        a = bell(1318 * base, 0.9)
        b = bell(1760 * base, 0.9)
        out = np.zeros(int(1.1 * SR)); out[: len(a)] += a; i = int(0.11 * SR); out[i : i + len(b)] += b[: len(out) - i]
        return out * 0.5
    if kind == 1:  # tri-tone marimba
        out = np.zeros(int(0.8 * SR))
        for k, m in enumerate([79, 84, 88]):
            s = marimba(mtof(m) * base, 0.45); i = int(k * 0.085 * SR); out[i : i + len(s)] += s[: len(out) - i]
        return out * 0.5
    if kind == 2:  # bubble pop
        return pop(500 * base, 1500 * base) * 0.8
    if kind == 3:  # glass chime
        return bell(2093 * base, 0.7, 1.4) * 0.6
    if kind == 4:  # swoosh
        n = noise(0.35)
        n = spec_filter(n, 1500, 7000)
        return n * np.hanning(len(n)) * 0.25
    # 5: short buzz
    return vibration(0.35) * 0.6


def vibration(d):
    t = tt(d)
    s = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.4 + np.sin(2 * np.pi * 330 * t) * 0.3
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 28 * t)
    rattle = spec_filter(noise(d), 800, 3500) * 0.25 * (np.sin(2 * np.pi * 165 * t) > 0.6)
    s = spec_filter(s, 100, 2500) * am + rattle
    return fade(s, 0.01, 0.03)


def chirp_bird(f0, f1, d, seed=0):
    t = tt(d)
    r = np.random.default_rng(seed)
    f = f0 + (f1 - f0) * (t / d) ** (0.6 + r.random())
    vib = 1 + 0.03 * np.sin(2 * np.pi * (25 + 20 * r.random()) * t)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(ph) + 0.25 * np.sin(2 * ph)
    e = np.sin(np.pi * t / d) ** 1.5
    return s * e


def bird_song(seed, scale=1.0):
    r = np.random.default_rng(seed)
    out = np.zeros(int(1.4 * SR))
    pos = 0.0
    for _ in range(r.integers(3, 7)):
        f0 = (2600 + 2200 * r.random()) * scale
        f1 = f0 * (0.6 + 0.9 * r.random())
        d = 0.04 + 0.1 * r.random()
        s = chirp_bird(f0, f1, d, int(r.integers(1e6)))
        i = int(pos * SR)
        if i + len(s) < len(out):
            out[i : i + len(s)] += s
        pos += d + 0.02 + 0.09 * r.random()
    return out * 0.5


def thump(d=0.18, f=90):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t * (1 - 0.3 * t / d)) * np.exp(-t / 0.05)
    s += spec_filter(noise(d), 200, 1200) * np.exp(-t / 0.02) * 0.4
    return fade(s, 0.001, 0.02)


def click(d=0.03):
    t = tt(d)
    return fade(spec_filter(noise(d), 2000, 9000) * np.exp(-t / 0.004), 0.0005, 0.005)


def clink(f=3100):
    t = tt(0.6)
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / tau) for r, a, tau in [(1, 1, 0.18), (1.47, 0.6, 0.12), (2.31, 0.4, 0.08), (3.9, 0.2, 0.05)])
    return fade(s, 0.0005, 0.05) * 0.4


def piano(f, d=4.5, vel=1.0):
    t = tt(d)
    B = 0.00035
    s = np.zeros_like(t)
    for n in range(1, 11):
        fn = n * f * np.sqrt(1 + B * n * n)
        if fn > 12000:
            break
        a = (1 / n ** 1.25) * (1.0 if n < 6 else 0.5)
        tau = 3.2 / (1 + 0.45 * n) * (440 / f) ** 0.25
        for det in (-0.7, 0.7):
            s += 0.5 * a * np.sin(2 * np.pi * fn * (1 + det / 1731) * t + n) * np.exp(-t / tau)
    s = s * env_ad(len(t), 0.004, 100)
    ham = np.zeros_like(t); h = spec_filter(noise(0.03), 150, 1500); ham[: len(h)] = h * np.exp(-np.arange(len(h)) / SR / 0.006) * 0.15
    return fade((s + ham) * vel, 0.001, 0.3)


def pad_chord(midis, d, bright=1.0, seed=0):
    t = tt(d)
    r = np.random.default_rng(seed)
    s = np.zeros_like(t)
    for m in midis:
        f = mtof(m)
        for det in (-6, 0, 6):
            ff = f * 2 ** (det / 1200)
            ph = r.random() * 6.28
            for h in range(1, 7):
                s += (1 / h ** (1.6 - 0.3 * bright)) * np.sin(2 * np.pi * ff * h * t + ph * h)
    s = spec_filter(s, 60, 1400 * bright, 1)
    e = np.minimum(1, t / 0.9) * np.minimum(1, (d - t) / 0.9)
    return s * np.clip(e, 0, 1)


# ---------------------------------------------------------------- music: beat song
def song(bpm, bars, prog, seed=0, bright=1.0, kick=1.0):
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + SR)
    t = tt(0.25)
    k = np.sin(2 * np.pi * 52 * t * (1 + 2.5 * np.exp(-t / 0.02))) * np.exp(-t / 0.12) * kick
    sn = spec_filter(noise(0.2, seed + 1), 900, 7000) * np.exp(-tt(0.2) / 0.05) * 0.5 + np.sin(2 * np.pi * 190 * tt(0.2)) * np.exp(-tt(0.2) / 0.03) * 0.3
    hh = spec_filter(noise(0.05, seed + 2), 7000, None) * np.exp(-tt(0.05) / 0.012) * 0.25
    for b in range(bars * 4):
        i = int(b * beat * SR)
        if b % 2 == 0:
            out[i : i + len(k)] += k
        else:
            out[i : i + len(sn)] += sn
        for hsub in (0, 0.5):
            j = int((b + hsub) * beat * SR)
            out[j : j + len(hh)] += hh * (1 if hsub else 0.6)
    for bar in range(bars):
        ch = prog[bar % len(prog)]
        c = pad_chord([m + 12 for m in ch], 4 * beat, bright, seed + bar) * 0.06
        i = int(bar * 4 * beat * SR)
        out[i : i + len(c)] += c
        # bass
        bt = tt(beat * 1.9)
        bs = np.sin(2 * np.pi * mtof(ch[0] - 12) * bt) * np.exp(-bt / 0.5) * 0.35
        for q in (0, 2):
            j = int((bar * 4 + q) * beat * SR)
            out[j : j + len(bs)] += bs
        # pluck melody
        mr = np.random.default_rng(seed * 100 + bar)
        for q in range(8):
            if mr.random() < 0.55:
                m = ch[mr.integers(0, len(ch))] + 24 + (12 if mr.random() < 0.2 else 0)
                p = marimba(mtof(m), 0.4) * 0.12
                j = int((bar * 4 + q * 0.5) * beat * SR)
                out[j : j + len(p)] += p
    return out


PROG = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G

# ================================================================= LAYERS
# --- wind (periodic over 60 s so the loop is seamless)
def wind_layer(seed):
    w = spec_filter(np.random.default_rng(seed).standard_normal(N), 60, 520, 2)
    w2 = spec_filter(np.random.default_rng(seed + 9).standard_normal(N), 700, 1600, 2) * 0.25
    gust = 0.6 + 0.25 * np.sin(2 * np.pi * 7 * T / DUR + seed) + 0.15 * np.sin(2 * np.pi * 19 * T / DUR + 2 * seed)
    return norm(w + w2 * (gust - 0.4)) * gust


wind = np.stack([wind_layer(1), wind_layer(2)], 1)
wind_g = gain_curve([(0, 1), (2.95, 1), (3.0, 0), (40.0, 0), (40.3, 0.3), (46.95, 0.3), (47.0, 0), (55.0, 0), (55.9, 1), (60, 1)])
mix += wind * wind_g[:, None] * 0.22

# --- birds (opening, park, ending)
for i, (t0, pan, sc) in enumerate([(0.35, -0.5, 1), (1.05, 0.4, 1.1), (1.65, -0.2, 0.9), (55.7, 0.5, 1), (56.5, -0.4, 1.1), (57.4, 0.2, 0.95), (58.3, -0.6, 1.05), (58.85, 0.4, 1)]):
    place(bird_song(100 + i, sc), t0, 0.16, pan)
for i, (t0, pan) in enumerate([(40.4, 0.4), (41.3, 0.3), (42.5, 0.35), (43.6, 0.3), (44.4, 0.4)]):
    place(bird_song(200 + i, 1.05), t0, 0.2, pan)
# wing flutter at 45.0
fl = spec_filter(noise(0.7), 300, 2500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * tt(0.7)))) * np.exp(-tt(0.7) / 0.35)
place(fade(fl), 45.0, 0.25, 0.1)

# --- hook ding (2.0)
dg = bell(1760, 1.8); dg[: int(1.4 * SR)] += 0.5 * bell(2637, 1.4)
place(dg, 2.0, 0.42, 0.1)

# --- bed 3-10
room = spec_filter(noise(7.3, 31), 40, 600, 1)
place(fade(norm(room), 0.01, 0.3), 3.0, 0.035)
for t0 in (4.0, 5.5):
    place(vibration(0.6), t0, 0.32, -0.45)
place(notif(1, 1.0), 4.02, 0.22, -0.45)
rust = spec_filter(noise(1.6, 33), 400, 5000) * np.hanning(int(1.6 * SR))
place(rust, 4.4, 0.06, -0.1)
place(rust[::-1], 7.4, 0.05, 0)
for t0 in (5.55, 6.0, 6.5):  # groping taps on the nightstand
    place(thump(0.12, 140), t0, 0.12, -0.4)
place(thump(0.15, 110), 7.35, 0.2, -0.4)  # grabs phone
place(notif(0, 1.0), 9.0, 0.2, 0)
for t0 in (9.5, 9.75):
    place(click(), t0, 0.15, 0)
# distant muted birds outside the window
for i, t0 in enumerate((3.6, 5.1, 6.9, 8.2)):
    place(spec_filter(bird_song(300 + i, 0.9), None, 2500), t0, 0.05, 0.5)

# --- shower 10-17
def water(d, seed):
    n = noise(d, seed)
    hi = spec_filter(n, 1200, 9000, 1)
    lo = spec_filter(noise(d, seed + 1), 150, 900, 1) * 0.6
    fl = 1 + 0.25 * spec_filter(noise(d, seed + 2), None, 18, 1) / 0.05
    return norm((hi + lo) * np.clip(fl, 0.4, 1.6))


wsig = np.stack([water(7.4, 41), water(7.4, 42)], 1)
wsig *= np.clip(np.minimum(tt(7.4) / 0.25, (7.4 - tt(7.4)) / 0.3), 0, 1)[:, None]
place(wsig, 9.8, 0.2)
sp = song(96, 3, PROG, seed=5, bright=0.8)
sp = spec_filter(sp, 380, 4200, 3)
sp = np.tanh(norm(sp) * 2.2) * 0.8
spd = int(7.4 * SR)
sp = sp[:spd] * np.clip(np.minimum(tt(7.4) / 0.2, (7.4 - tt(7.4)) / 0.3), 0, 1)
place(sp, 9.8, 0.2, 0.45)

# --- street 17-24 (headphone music + muffled city)
city = spec_filter(noise(7.4, 51), 40, 400, 1)
place(fade(norm(city), 0.2, 0.3), 16.8, 0.07)
for t0, d0 in ((17.8, -1), (20.4, 1), (22.6, -1)):
    car = spec_filter(noise(3.0), 80, 900)
    e = np.exp(-((tt(3.0) - 1.5) / 0.6) ** 2)
    pans = np.linspace(-d0, d0, len(car))
    st = np.stack([car * e * np.cos((pans + 1) * np.pi / 4), car * e * np.sin((pans + 1) * np.pi / 4)], 1)
    place(st * 1.4, t0 - 1.5, 0.09)
k = 0
while True:
    lt = (0.25 + 0.5 * k) / 0.9
    if lt > 7.2:
        break
    place(thump(0.1, 120), 17 + lt, 0.06, 0)
    k += 1
hp = song(112, 4, PROG[1:] + PROG[:1], seed=9, bright=1.1)
hd = int(7.3 * SR)
hp = norm(hp[:hd]) * np.clip(np.minimum(tt(7.3) / 0.15, (7.3 - tt(7.3)) / 0.25), 0, 1)
place(hp, 16.85, 0.3)
for t0, pan in ((18.0, -0.3), (19.6, 0.3), (21.1, -0.2), (22.6, 0.25)):
    place(notif(2, 1.1), t0, 0.06, pan)

# --- metro 24-32
def metro_bed(d):
    r = spec_filter(noise(d, 61), 30, 220, 2)
    hum = np.sin(2 * np.pi * 82 * tt(d)) * 0.15 * (1 + 0.3 * np.sin(2 * np.pi * 0.5 * tt(d)))
    hiss = spec_filter(noise(d, 62), 2500, 7000) * 0.08
    return norm(r) + hum + hiss


mb = metro_bed(8.4)
mb *= np.clip(np.minimum(tt(8.4) / 0.25, (8.4 - tt(8.4)) / 0.3), 0, 1)
place(mb, 23.8, 0.17)
t0 = 24.3
while t0 < 32:
    for dd in (0, 0.16):
        cl = spec_filter(noise(0.08), 200, 3000) * np.exp(-tt(0.08) / 0.015) + np.sin(2 * np.pi * 120 * tt(0.08)) * np.exp(-tt(0.08) / 0.03)
        place(cl, t0 + dd, 0.14, 0)
    t0 += 1.05
for kk in range(5):
    wh = spec_filter(noise(0.9), 400, 4000) * np.hanning(int(0.9 * SR))
    place(wh, 24 + 0.8 + 1.6 * kk - 0.45, 0.07, 0.6 - 0.3 * kk)
mr = np.random.default_rng(64)
for kk in range(9):
    tx = 24.4 + kk * 0.85 + mr.random() * 0.3
    place(notif(int(mr.integers(0, 4)), 0.9 + 0.3 * mr.random()), tx, 0.08, mr.random() * 1.6 - 0.8)
    place(click(), tx + 0.4, 0.07, mr.random() - 0.5)

# --- restaurant 32-40
rt = spec_filter(noise(8.4, 71), 80, 1800, 1)
place(fade(norm(rt), 0.25, 0.3), 31.8, 0.04)
for t0, f in ((32.8, 3100), (34.3, 2700), (35.7, 3400), (36.2, 2900)):
    place(clink(f), t0, 0.22, 0.2 if f > 3000 else -0.2)
for t0, kind, pan in ((33.5, 0, -0.35), (35.0, 3, 0.35), (36.4, 1, -0.35)):
    place(notif(kind, 1.0), t0, 0.1, pan)
crk = spec_filter(noise(4.9, 72), 1500, 6000) * (np.random.default_rng(73).random(int(4.9 * SR)) > 0.9993) * 1.0
place(crk, 32.0, 0.25, 0)  # candle crackle
puff = spec_filter(noise(0.4, 74), 150, 1400) * np.exp(-tt(0.4) / 0.1)
place(fade(puff), 37.05, 0.3, 0)

# --- park 40-47: leaves + tinny phone video
lv = spec_filter(noise(7.2, 81), 2000, 8000) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * tt(7.2)))
place(fade(lv, 0.3, 0.3), 40.0, 0.03, 0.3)
vid = song(128, 4, [[60, 64, 67], [65, 69, 72]], seed=13, bright=1.2)[: int(7 * SR)]
vid = np.tanh(spec_filter(norm(vid), 500, 3500, 3) * 2.5) * 0.7
vid = fade(vid, 0.3, 0.3)
place(vid, 40.0, 0.07, -0.5)
for tb in (41.2, 42.9, 44.1, 45.8):
    place(pop(300, 900, 0.12), tb, 0.06, -0.5)

# --- underscore pad (3-47)
pad = np.zeros(N)
bar = 4.0
for i in range(11):
    t0 = 3.0 + i * bar
    c = pad_chord(PROG[i % 4], bar + 1.0, 0.7, i)
    j = int(t0 * SR)
    pad[j : j + len(c)] += c[: N - j]
pad = norm(pad)
pad_g = gain_curve([(0, 0), (3.0, 0), (3.6, 0.11), (9.8, 0.11), (10.3, 0.035), (23.8, 0.035), (24.4, 0.12), (37.0, 0.12), (37.6, 0.07), (40.0, 0.07), (40.6, 0.13), (46.9, 0.13), (47.0, 0.0), (60, 0)])
mix += pad[:, None] * pad_g[:, None]

# --- climax 47-52
NOTI = 64
cr = np.random.default_rng(66)
for i in range(NOTI):
    ti = 47 + 5 * (i / NOTI) ** 0.55
    place(notif(int(cr.integers(0, 6)), 0.8 + 0.5 * cr.random()), ti, 0.13 + 0.12 * (i / NOTI), cr.random() * 1.8 - 0.9)
# ringtones
for t0, base in ((47.8, 0), (48.9, 3), (49.7, 7), (50.4, -2), (50.9, 5)):
    seq = [76, 79, 83, 79, 76, 72, 76, 79]
    for q in range(16):
        m = seq[q % len(seq)] + base
        place(marimba(mtof(m), 0.3), t0 + q * 0.13, 0.1, (base % 5) / 5 - 0.4)
# stacked tinny musics + vibrations
for t0, bpm, sd in ((47.3, 140, 21), (48.4, 100, 22), (49.4, 160, 23), (50.2, 124, 24)):
    s = song(bpm, 4, PROG, seed=sd, bright=1.3)[: int((52 - t0) * SR)]
    s = np.tanh(spec_filter(norm(s), 400, 4500, 2) * 3) * 0.6
    place(s * np.minimum(1, tt(len(s) / SR) / 0.3), t0, 0.16, (sd % 3 - 1) * 0.5)
for t0 in (48.2, 49.1, 49.8, 50.5, 51.0, 51.4, 51.7):
    place(vibration(0.5), t0, 0.22, 0)
d = 5.0
ris = spec_filter(noise(d, 91), 300, 9000, 1) * (tt(d) / d) ** 2.2
drone_f = 55 * (1 + tt(d) / d * 1.5)
drone = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(drone_f) / SR)) * (tt(d) / d) ** 1.5
place(ris * 0.35 + drone * 0.22, 47.0, 1.0)
kb = 47.0
while kb < 52:
    kd = tt(0.2)
    kk = np.sin(2 * np.pi * 50 * kd * (1 + 2 * np.exp(-kd / 0.02))) * np.exp(-kd / 0.1)
    place(kk, kb, 0.35, 0)
    kb += 0.5 * (1 - 0.8 * (kb - 47) / 5)

# --- ending piano (56-59.5)
pn = np.zeros((N, 2))
for t0, m, v in ((56.0, 48, 0.7), (56.0, 55, 0.5), (56.3, 64, 0.55), (56.7, 71, 0.45), (57.15, 74, 0.42), (57.9, 45, 0.55), (57.9, 57, 0.4), (58.2, 64, 0.4), (58.6, 72, 0.38), (59.05, 67, 0.3)):
    place(piano(mtof(m), 4.0, v), t0, 0.16, (m - 60) / 40, buf=pn)
pn *= gain_curve([(0, 1), (58.9, 1), (59.95, 0), (60, 0)])[:, None]
mix += pn

# ================================================================= MASTER
# global silence windows
mix[int(52.0 * SR) : int(55.0 * SR)] = 0.0
drive = 1.4
master = np.tanh(mix * drive) / np.tanh(drive)
peak = np.max(np.abs(master))
master = master / peak * 0.89
master[int(52.0 * SR) : int(55.0 * SR)] = 0.0
pcm = (np.clip(master, -1, 1) * 32767).astype("<i2")

import wave

with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", OUT, "peak", peak)
