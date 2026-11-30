"""Assemble the ElevenLabs takes into one master voice track.

Each take is trimmed of edge silence, levelled to the same loudness, and placed with natural gaps
(short between turns, longer between chapters). Writes public/voice.wav and src/segments.json with the
exact start/end of every take in the master, so each line's timing is known before alignment.
usage: python3 pipeline/build_voice.py
"""
import json, os, subprocess
import numpy as np
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
LEAD, TAIL = 0.8, 2.0          # silence before the first and after the last line
GAP_TURN, GAP_SAME = 0.50, 0.35
GAP_CHAPTER = 2.20             # room for the scene transition and the "Mes N" badge


def load(path):
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"])
    return np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0


def trim(x, thr_db=-42, pad=0.04):
    win = int(0.01 * SR)
    n = len(x) // win
    rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
    loud = np.where(20 * np.log10(rms) > thr_db)[0]
    if not len(loud):
        return x
    a = max(0, loud[0] * win - int(pad * SR))
    b = min(len(x), (loud[-1] + 1) * win + int(pad * SR))
    return x[a:b]


def level(x, target_db=-20.0):
    # loudness of the voiced part only, so short lines are not over-boosted by their silence
    win = int(0.02 * SR)
    n = len(x) // win
    rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
    voiced = rms[rms > np.max(rms) * 0.1]
    cur = 20 * np.log10(np.sqrt(np.mean(voiced ** 2)) + 1e-9)
    return x * 10 ** ((target_db - cur) / 20)


segs = json.load(open(os.path.join(ROOT, "audio", "segments.json"), encoding="utf-8"))["segments"]
out, t, timing = [np.zeros(int(LEAD * SR), np.float32)], LEAD, []
for i, s in enumerate(segs):
    if i:
        prev = segs[i - 1]
        gap = GAP_CHAPTER if prev["chapter"] != s["chapter"] else (GAP_SAME if prev["speaker"] == s["speaker"] else GAP_TURN)
        out.append(np.zeros(int(gap * SR), np.float32)); t += int(gap * SR) / SR
    x = level(trim(load(os.path.join(ROOT, "audio", "raw", s["id"] + ".mp3"))))
    timing.append({"id": s["id"], "chapter": s["chapter"], "speaker": s["speaker"], "text": s["text"],
                   "start": round(t, 3), "end": round(t + len(x) / SR, 3)})
    out.append(x.astype(np.float32)); t += len(x) / SR
out.append(np.zeros(int(TAIL * SR), np.float32))
y = np.concatenate(out)
peak = np.max(np.abs(y))
if peak > 0.97:
    y *= 0.97 / peak
os.makedirs(os.path.join(ROOT, "public"), exist_ok=True)
wavfile.write(os.path.join(ROOT, "public", "voice.wav"), SR, (y * 32767).astype(np.int16))
json.dump({"duration": round(len(y) / SR, 3), "segments": timing},
          open(os.path.join(ROOT, "src", "segments.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"voice.wav {len(y)/SR:.2f}s, {len(timing)} lines")
