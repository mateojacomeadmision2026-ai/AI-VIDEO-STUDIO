"""Original score + sound design, synthesised from scratch (no third-party samples),
then mixed with the narration.

usage: python3 src/audio.py <project_root>
needs: audio/narration_fit.wav, build/cues.json
writes: audio/music.wav, audio/sfx.wav, audio/mix.wav
"""
import json, subprocess, sys
import numpy as np

ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
SR = 48000
DUR = 90.0
N = int(SR * DUR)
rng = np.random.default_rng(1234)


def t_arr(d):
    return np.arange(int(d * SR)) / SR


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def place(buf, x, t0, gain=1.0):
    i = int(t0 * SR)
    if i >= buf.shape[-1]:
        return
    if i < 0:
        x = x[..., -i:]; i = 0
    n = min(x.shape[-1], buf.shape[-1] - i)
    buf[..., i:i + n] += gain * x[..., :n]


def onepole_lp(x, fc):
    """One-pole low-pass; fc may be scalar or per-sample array."""
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def fft_lp(x, fc, order=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** (2 * order))
    return np.fft.irfft(X, len(x))


def fft_hp(x, fc, order=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    with np.errstate(divide="ignore"):
        X *= 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X, len(x))


def reverb(stereo, seconds=2.8, wet=0.35, predelay=0.02, bright=6000):
    n = int(seconds * SR)
    tt = np.arange(n) / SR
    out = np.zeros_like(stereo)
    L = stereo.shape[1] + n
    nfft = 1 << (L - 1).bit_length()
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-tt * 6.9 / seconds)
        ir = fft_lp(ir, bright, 2)
        ir = np.concatenate([np.zeros(int(predelay * SR)), ir])[:n]
        ir /= np.sqrt(np.sum(ir ** 2))
        y = np.fft.irfft(np.fft.rfft(stereo[ch], nfft) * np.fft.rfft(ir, nfft), nfft)[: stereo.shape[1]]
        out[ch] = stereo[ch] * (1 - wet) + y * wet * 1.0
    return out


# ----------------------------------------------------------------------------- MUSIC
BPM = 96
BEAT = 60 / BPM
BAR = 4 * BEAT
# chords as midi note lists (root position voicings around C4)
CH = {
    "Am": [57, 60, 64, 69], "F": [53, 57, 60, 65], "C": [52, 55, 60, 64], "G": [55, 59, 62, 67],
    "Em": [52, 55, 59, 64], "Dm": [53, 57, 62, 65], "Fmaj7": [53, 57, 60, 64], "Cadd9": [48, 55, 62, 64],
}
ROOTS = {"Am": 45, "F": 41, "C": 36, "G": 43, "Em": 40, "Dm": 38, "Fmaj7": 41, "Cadd9": 36}

# section map (seconds) -> progression, intensity flags
SECTIONS = [
    # start, end, progression (one chord per bar), layers
    (0.0, 8.2, ["Am", "Am", "F", "F"], dict(pad=0.8, sub=0.5, arp=0.0, kick=0.0, hat=0.0, bell=0.0)),
    (8.2, 19.7, ["Am", "F", "C", "G"], dict(pad=0.8, sub=0.8, arp=0.7, kick=0.45, hat=0.25, bell=0.0)),
    (19.7, 31.1, ["Am", "F", "C", "G"], dict(pad=0.7, sub=0.9, arp=0.9, kick=0.6, hat=0.45, bell=0.0)),
    (31.1, 45.7, ["Fmaj7", "C", "G", "Am"], dict(pad=0.85, sub=0.6, arp=0.35, kick=0.0, hat=0.15, bell=0.7)),
    (45.7, 58.4, ["F", "C", "G", "Am"], dict(pad=0.9, sub=0.7, arp=0.6, kick=0.35, hat=0.2, bell=0.4)),
    (58.4, 73.9, ["Am", "Am", "Em", "Em", "F", "F", "Dm", "Dm"], dict(pad=0.75, sub=0.6, arp=0.0, kick=0.0, hat=0.0, bell=0.0, piano=0.8)),
    (73.9, 90.0, ["F", "C", "G", "Am"], dict(pad=0.95, sub=0.8, arp=0.8, kick=0.45, hat=0.3, bell=0.5)),
]


def section_at(t):
    for s in SECTIONS:
        if s[0] <= t < s[1]:
            return s
    return SECTIONS[-1]


def layer_env(name, fade=0.6):
    """Per-sample gain of a layer across sections, with crossfades."""
    tt = np.arange(N) / SR
    g = np.zeros(N)
    for a, b, _, L in SECTIONS:
        v = L.get(name, 0.0)
        if v == 0:
            continue
        e = np.clip((tt - a) / fade, 0, 1) * np.clip((b - tt) / fade + 0.5, 0, 1)
        e = np.where((tt >= a - fade) & (tt < b + fade), e, 0)
        g = np.maximum(g, v * e)
    return g


def chord_at(t):
    a, b, prog, _ = section_at(t)
    i = int((t - a) // BAR) % len(prog)
    return prog[i]


def saw_voice(freq, d, harm=10, bright=1.0):
    tt = t_arr(d)
    y = np.zeros_like(tt)
    ph = rng.random() * 2 * np.pi
    for h in range(1, harm + 1):
        if freq * h > 9000:
            break
        y += np.sin(2 * np.pi * freq * h * tt + ph * h) / h * np.exp(-(h - 1) * (0.35 / bright))
    return y


music = np.zeros((2, N))

# --- pad: chord events on a bar grid (re-anchored at section starts)
events = []
for a, b, prog, L in SECTIONS:
    t = a
    i = 0
    while t < b - 0.05:
        d = min(BAR, b - t)
        events.append((t, d, prog[i % len(prog)]))
        t += BAR; i += 1
pad = np.zeros((2, N))
for (t0, d, ch) in events:
    dd = d + 1.2
    tt = t_arr(dd)
    env = np.clip(tt / 0.5, 0, 1) * np.clip((dd - tt) / 1.0, 0, 1)
    for k, n in enumerate(CH[ch]):
        for det, pan in ((-0.07, 0.2), (0.0, 0.5), (0.07, 0.8)):
            f = midi(n + det)
            v = saw_voice(f, dd, harm=8, bright=0.8) * env * 0.05
            place(pad[0], v * (1 - pan), t0)
            place(pad[1], v * pan, t0)
pad[0] = fft_lp(pad[0], 1800, 2); pad[1] = fft_lp(pad[1], 1800, 2)
pad *= layer_env("pad", 1.2)
# slow filter-ish swell via amplitude LFO
pad *= 0.85 + 0.15 * np.sin(2 * np.pi * np.arange(N) / SR / 8.0)

# --- sub bass (follows chord roots, sidechained to the kick grid)
sub = np.zeros(N)
for (t0, d, ch) in events:
    dd = d + 0.05
    tt = t_arr(dd)
    env = np.clip(tt / 0.05, 0, 1) * np.clip((dd - tt) / 0.08, 0, 1)
    f = midi(ROOTS[ch] - 12 if ROOTS[ch] > 40 else ROOTS[ch])
    place(sub, (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)) * env * 0.22, t0)
tt_all = np.arange(N) / SR
beat_phase = (tt_all % BEAT) / BEAT
pump = 1 - 0.6 * np.exp(-beat_phase * 7)
sub *= pump * layer_env("sub", 1.0)

# --- arpeggio plucks (8ths, 16th in high-energy sections)
arp = np.zeros((2, N))
step = BEAT / 2
t = 0.0
k = 0
pattern = [0, 2, 1, 3, 2, 1, 3, 2]
while t < DUR:
    a, b, prog, L = section_at(t)
    if L.get("arp", 0) > 0:
        ch = chord_at(t)
        notes = CH[ch] + [n + 12 for n in CH[ch]]
        n = notes[pattern[k % 8] + (4 if (k // 8) % 2 else 0)] + 12
        f = midi(n)
        d = 0.5
        tt = t_arr(d)
        env = np.exp(-tt * 9) * np.clip(tt / 0.003, 0, 1)
        v = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 20) + 0.12 * np.sin(6 * np.pi * f * tt)) * env * 0.09
        pan = 0.5 + 0.35 * np.sin(k * 0.9)
        place(arp[0], v * (1 - pan), t); place(arp[1], v * pan, t)
    t += step; k += 1
# ping-pong dotted-8th delay
dl = int(BEAT * 0.75 * SR)
ad = np.zeros_like(arp)
ad[0, dl:] += arp[1, :-dl] * 0.45
ad[1, 2 * dl:] += arp[0, :-2 * dl] * 0.3
arp = (arp + ad) * layer_env("arp", 0.8)

# --- bells (perception / attachment / ending): slow melody
bell = np.zeros((2, N))
mel = [76, 79, 81, 79, 76, 74, 72, 74]
t = 31.3; i = 0
while t < DUR:
    a, b, prog, L = section_at(t)
    if L.get("bell", 0) > 0:
        f = midi(mel[i % len(mel)])
        d = 2.5
        tt = t_arr(d)
        v = (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 2.2) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 5)
             + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 9)) * 0.07
        pan = 0.3 + 0.4 * (i % 2)
        place(bell[0], v * (1 - pan), t); place(bell[1], v * pan, t)
        i += 1
    t += BEAT * 2
bell *= layer_env("bell", 1.0)

# --- felt-piano notes for the loss section
piano = np.zeros((2, N))
pn = [69, 64, 67, 64, 71, 67, 64, 62, 65, 69, 72, 69, 65, 62, 65, 69]
t = 58.6; i = 0
while t < 73.9:
    f = midi(pn[i % len(pn)])
    d = 3.0
    tt = t_arr(d)
    v = sum(np.sin(2 * np.pi * f * h * tt * (1 + 0.0004 * h * h)) * np.exp(-tt * (1.6 + h * 0.9)) / h ** 1.3 for h in range(1, 7))
    v *= np.clip(tt / 0.006, 0, 1) * 0.11
    pan = 0.35 + 0.3 * ((i * 3) % 4) / 3
    place(piano[0], v * (1 - pan), t); place(piano[1], v * pan, t)
    t += BEAT * 1.5 if i % 4 != 3 else BEAT * 2.5
    i += 1
piano[0] = fft_lp(piano[0], 3000, 2); piano[1] = fft_lp(piano[1], 3000, 2)
piano *= layer_env("piano", 0.8)

# --- drums
kick = np.zeros(N); hat = np.zeros(N)
kd = t_arr(0.35)
kf = 45 + 75 * np.exp(-kd * 30)
ksmp = np.sin(2 * np.pi * np.cumsum(kf) / SR) * np.exp(-kd * 9) * 0.5
hn = fft_hp(rng.standard_normal(int(0.08 * SR)), 7000, 3) * np.exp(-t_arr(0.08) * 60) * 0.12
t = 0.0; k = 0
while t < DUR:
    place(kick, ksmp, t)
    place(hat, hn, t + BEAT / 2)
    if section_at(t)[3].get("hat", 0) > 0.3:
        place(hat, hn * 0.5, t + BEAT / 4); place(hat, hn * 0.5, t + 3 * BEAT / 4)
    t += BEAT; k += 1
kick *= layer_env("kick", 0.5); hat *= layer_env("hat", 0.5)

dry = pad + arp + bell + piano
dry[0] += sub + kick * 0.9 + hat * 0.8
dry[1] += sub + kick * 0.9 + hat * 1.0
music = reverb(dry, seconds=3.2, wet=0.3)
# overall arc: gentle intro fade, dip before the brain reveal, outro fade
env = np.ones(N)
env *= np.clip(tt_all / 0.8, 0, 1)
env *= np.clip((DUR - tt_all) / 1.6, 0, 1)
env *= 1 - 0.5 * np.exp(-((tt_all - 58.4) / 0.35) ** 2)  # breath at the separation
music *= env
music /= np.max(np.abs(music)) + 1e-9
music *= 0.7

# ----------------------------------------------------------------------------- SFX
def sfx_heartbeat():
    d = 0.6
    tt = t_arr(d)
    def thump(t0, a, f0):
        x = np.zeros_like(tt)
        m = tt >= t0
        u = tt[m] - t0
        f = f0 + 35 * np.exp(-u * 40)
        x[m] = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u * 22) * a
        return x
    y = thump(0, 1.0, 52) + thump(0.27, 0.7, 46)
    y += fft_lp(rng.standard_normal(len(tt)), 200, 2) * np.exp(-tt * 30) * 0.15
    return np.vstack([y, y])


def sfx_whoosh(d=0.55, up=True):
    tt = t_arr(d)
    n = rng.standard_normal(len(tt))
    fc = (300 + 3500 * (tt / d) ** 1.5) if up else (3800 - 3400 * (tt / d) ** 0.7)
    y = onepole_lp(n, fc)
    y = y - onepole_lp(y, 120)
    env = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2
    y *= env
    y /= np.max(np.abs(y)) + 1e-9
    pan = np.linspace(0.2, 0.8, len(tt))
    return np.vstack([y * (1 - pan) * 1.4, y * pan * 1.4]) * 0.5


def sfx_riser(d):
    tt = t_arr(d)
    f = 180 + 900 * (tt / d) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.12
    noise = onepole_lp(rng.standard_normal(len(tt)), 400 + 6000 * (tt / d) ** 2) * 0.6
    y = (tone + noise) * (tt / d) ** 2
    y /= np.max(np.abs(y)) + 1e-9
    return np.vstack([y, y]) * 0.6


def sfx_impact(dark=False, soft=False):
    d = 2.2
    tt = t_arr(d)
    f = 30 + 60 * np.exp(-tt * 6)
    sub_ = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * (2.2 if not soft else 3))
    noise = fft_lp(rng.standard_normal(len(tt)), 900 if dark else 2500, 2) * np.exp(-tt * 9) * 0.6
    y = sub_ + noise
    y /= np.max(np.abs(y)) + 1e-9
    st = reverb(np.vstack([y, y]), 2.0, 0.35)
    return st * (0.5 if soft else 1.0)


def sfx_ping():
    d = 0.9
    tt = t_arr(d)
    def bell(f, t0):
        x = np.zeros_like(tt); m = tt >= t0; u = tt[m] - t0
        x[m] = (np.sin(2 * np.pi * f * u) + 0.3 * np.sin(2 * np.pi * f * 2.0 * u) * np.exp(-u * 12)) * np.exp(-u * 7) * np.clip(u / 0.002, 0, 1)
        return x
    y = bell(midi(84), 0) + 0.9 * bell(midi(91), 0.1)
    y /= np.max(np.abs(y))
    return reverb(np.vstack([y, y]), 1.0, 0.2) * 0.8


def sfx_blip():
    d = 0.12
    tt = t_arr(d)
    f = 1900 - 600 * tt / d
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 40) * np.clip(tt / 0.002, 0, 1)
    return np.vstack([y, y]) * 0.5


def sfx_crack():
    d = 1.2
    tt = t_arr(d)
    y = np.zeros_like(tt)
    for k in range(14):
        t0 = abs(rng.normal(0, 0.05)) + k * 0.012
        i = int(t0 * SR)
        burst = fft_hp(rng.standard_normal(int(0.03 * SR)), 2500, 2) * np.exp(-t_arr(0.03) * 120)
        y[i:i + len(burst)] += burst * (1 - k / 16)
    for f in (3100, 4650, 6230, 8120):
        y += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9) * 0.12
    y /= np.max(np.abs(y)) + 1e-9
    return reverb(np.vstack([y, y]), 1.6, 0.3) * 0.7


def sfx_rain(d):
    tt = t_arr(d)
    n = fft_hp(rng.standard_normal(len(tt)), 1500, 2)
    n = fft_lp(n, 9000, 2) * 0.25
    for _ in range(int(d * 40)):
        i = rng.integers(0, len(tt) - 500)
        drop = np.sin(2 * np.pi * rng.uniform(2000, 5000) * t_arr(0.01)) * np.exp(-t_arr(0.01) * 500)
        n[i:i + len(drop)] += drop * rng.uniform(0.05, 0.2)
    env = np.clip(tt / 0.8, 0, 1) * np.clip((d - tt) / 1.5, 0, 1)
    l = n * env; r = np.roll(n, 731) * env
    return np.vstack([l, r]) / (np.max(np.abs(n)) + 1e-9)


def sfx_shimmer():
    d = 3.2
    tt = t_arr(d)
    y = np.zeros((2, len(tt)))
    for k in range(24):
        f = midi(rng.choice([72, 76, 79, 84, 88, 91, 96]))
        t0 = rng.uniform(0, 1.8)
        x = np.zeros_like(tt); m = tt >= t0; u = tt[m] - t0
        x[m] = np.sin(2 * np.pi * f * u) * np.exp(-u * 2.5) * np.clip(u / 0.01, 0, 1)
        pan = rng.random()
        y[0] += x * (1 - pan); y[1] += x * pan
    y /= np.max(np.abs(y)) + 1e-9
    return reverb(y, 2.5, 0.5) * 0.6


cues = json.load(open(f"{ROOT}/build/cues.json"))
sfx = np.zeros((2, N))
cache = {}
for i, c in enumerate(cues):
    typ = c["type"]
    if typ == "heartbeat":
        x = cache.setdefault("hb", sfx_heartbeat())
    elif typ == "whoosh":
        x = sfx_whoosh(0.5, up=(i % 2 == 0))
    elif typ == "riser":
        x = sfx_riser(c.get("dur", 1.8))
    elif typ == "impact":
        x = sfx_impact()
    elif typ == "impact_soft":
        x = sfx_impact(soft=True)
    elif typ == "boom":
        x = sfx_impact(dark=True)
    elif typ == "ping":
        x = sfx_ping()
    elif typ == "blip":
        x = cache.setdefault("blip", sfx_blip())
    elif typ == "crack":
        x = sfx_crack()
    elif typ == "rain":
        x = sfx_rain(c.get("dur", 5.0))
    elif typ == "shimmer":
        x = sfx_shimmer()
    else:
        continue
    place(sfx, x, c["t"], c.get("gain", 1.0))
sfx /= np.max(np.abs(sfx)) + 1e-9
sfx *= 0.8


def write_wav(path, x):
    x = np.clip(x, -1, 1).astype(np.float32)
    inter = x.T.copy().tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", path], input=inter, check=True)


write_wav(f"{ROOT}/audio/music.wav", music)
write_wav(f"{ROOT}/audio/sfx.wav", sfx)

# ----------------------------------------------------------------------------- MIX
# voice ~-16 LUFS; music bed ducked under speech; SFX bus; master to -14 LUFS / -1.5 dBTP
fc = (
    "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=0|0,apad=whole_dur=90[v];"
    "[v]asplit=2[vmix][vkey];"
    "[1:a]volume=-10dB[m];"
    "[m][vkey]sidechaincompress=threshold=0.1:ratio=2.5:attack=20:release=400:makeup=1[mduck];"
    "[2:a]volume=-6.5dB[s];"
    "[vmix][mduck][s]amix=inputs=3:duration=longest:normalize=0,atrim=0:90,"
    "alimiter=limit=0.89:attack=3:release=60[out]"
)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ROOT}/audio/narration_fit.wav", "-i", f"{ROOT}/audio/music.wav",
                "-i", f"{ROOT}/audio/sfx.wav", "-filter_complex", fc, "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s24le",
                f"{ROOT}/audio/mix_pre.wav"], check=True)
# two-pass loudness normalisation
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{ROOT}/audio/mix_pre.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json",
                    "-f", "null", "-"], capture_output=True, text=True).stderr
js = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=9:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:"
      f"measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ROOT}/audio/mix_pre.wav", "-af", ln, "-ar", "48000", "-c:a", "pcm_s24le",
                f"{ROOT}/audio/mix.wav"], check=True)
print("mix done; measured pre-norm:", js["input_i"], "LUFS")
