"""Tighten narration pauses and time-stretch it to fit the 90 s format.

Outputs:
  audio/narration_fit.wav  - processed narration (48 kHz mono)
  build/words.json         - word timings remapped to the processed audio
"""
import json, subprocess, sys
import numpy as np

SR = 48000
ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
TARGET = 89.15         # desired narration length (s)
KEEP_PAUSE = 0.15      # pauses longer than this are shortened to this
MIN_PAUSE = 0.20       # only treat silences >= this as pauses
LEAD = 0.12            # silence kept at the very start

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{ROOT}/audio/narration_raw.mp3",
                      "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).copy()

# --- silence detection on 10 ms frames ---
hop = SR // 100
n = len(x) // hop
rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
db = 20 * np.log10(rms)
silent = db < -40
regions = []
i = 0
while i < n:
    if silent[i]:
        j = i
        while j < n and silent[j]:
            j += 1
        regions.append((i * hop, j * hop))
        i = j
    else:
        i += 1

words_all = json.load(open(f"{ROOT}/audio/words_raw.json"))["words"]
# paragraph starts = first real word after a blank line in the script (the TTS prompt)
para_times = []
script = open(f"{ROOT}/src/narration.txt").read().strip().split("\n\n")
import re
idx = 0
plain = [w for w in words_all if not w["text"].startswith("[")]
for k, para in enumerate(script):
    nwords = len(re.sub(r"\[[^\]]*\]", "", para).split())
    if k > 0:
        para_times.append(plain[idx]["start"])
    idx += nwords
PARA_PAUSE = 0.42

# --- build kept-segment list + time map (orig -> compressed) ---
segments = []   # (orig_start, orig_end) in samples to keep
cursor = 0
for (a, b) in regions:
    dur = (b - a) / SR
    if a == 0:  # leading silence
        segments.append(("cut", 0, b, LEAD))
        cursor = b
        continue
    if dur >= MIN_PAUSE:
        segments.append(("keep", cursor, a, None))
        is_para = any(a / SR - 0.05 <= pt <= b / SR + 0.15 for pt in para_times)
        segments.append(("cut", a, b, PARA_PAUSE if is_para else KEEP_PAUSE))
        cursor = b
segments.append(("keep", cursor, len(x), None))

out = []
tmap = []   # (orig_t0, orig_t1, new_t0, new_t1)
t_new = 0.0
fade = int(0.008 * SR)
for kind, a, b, keep in segments:
    if b <= a:
        continue
    if kind == "keep":
        seg = x[a:b]
        out.append(seg)
        tmap.append((a / SR, b / SR, t_new, t_new + (b - a) / SR))
        t_new += (b - a) / SR
    else:
        k = int(keep * SR)
        # keep half the pause from each side of the original silence (natural room tone)
        h = k // 2
        seg = np.concatenate([x[a:a + h], x[b - (k - h):b]]) if (b - a) > k else x[a:b]
        if len(seg) > 2 * fade:
            seg = seg.copy()
            seg[h - fade:h] *= np.linspace(1, 0, fade)
            seg[h:h + fade] *= np.linspace(0, 1, fade)
        out.append(seg)
        tmap.append((a / SR, b / SR, t_new, t_new + len(seg) / SR))
        t_new += len(seg) / SR

y = np.concatenate(out).astype(np.float32)
compressed = len(y) / SR
tempo = compressed / TARGET
print("paragraph starts:", [round(t,2) for t in para_times])
print(f"original {len(x)/SR:.2f}s -> compressed {compressed:.2f}s -> tempo x{tempo:.3f}")

subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                "-af", f"rubberband=tempo={tempo:.5f}:pitch=1:formant=preserved:transients=crisp:detector=compound:window=standard,"
                       "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,"
                       "loudnorm=I=-16:TP=-1.5:LRA=7",
                "-ar", str(SR), f"{ROOT}/audio/narration_fit.wav"], input=y.tobytes(), check=True)


def remap(t):
    for o0, o1, n0, n1 in tmap:
        if o0 <= t <= o1:
            if o1 - o0 < 1e-9:
                return n0 / tempo
            return (n0 + (t - o0) / (o1 - o0) * (n1 - n0)) / tempo
    if t < tmap[0][0]:
        return 0.0
    return tmap[-1][3] / tempo


words = json.load(open(f"{ROOT}/audio/words_raw.json"))["words"]
res = []
for w in words:
    if w["text"].startswith("["):
        continue
    if w.get("type", "word") != "word":
        continue
    res.append({"w": w["text"], "s": round(remap(w["start"]), 3), "e": round(remap(w["end"]), 3)})
json.dump(res, open(f"{ROOT}/build/words.json", "w"), ensure_ascii=False, indent=0)
print("words:", len(res), "last end:", res[-1]["e"])
