"""Transcribe the narrator's recording locally (faster-whisper) and align every script word to it.

usage: python3 align.py <voice.wav> [model_dir]
Writes src/timeline.json and a report (alignment_report.txt). The script text is never changed:
Whisper is only used to find WHEN each script word is spoken.
"""
import sys, os, json, subprocess, difflib
from common import script_words, expand, norm, write_timeline, ROOT

audio = sys.argv[1]
model_dir = sys.argv[2] if len(sys.argv) > 2 else os.environ.get("WHISPER_MODEL", "small")

duration = float(subprocess.check_output(
    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio]).strip())

from faster_whisper import WhisperModel
model = WhisperModel(model_dir, device="cpu", compute_type="int8")
import numpy as np
pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
samples = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
segments, info = model.transcribe(
    samples, language="es", word_timestamps=True, beam_size=5, vad_filter=False,
    initial_prompt="Mina San José, desierto de Atacama, Chile. Luis Urzúa. Cápsula Fénix, NASA, Marina chilena.")

asr = []  # (normalized word, start, end, raw)
raw_text = []
for seg in segments:
    raw_text.append(seg.text.strip())
    for w in seg.words or []:
        parts = expand(w.word)
        if not parts: continue
        step = (w.end - w.start) / len(parts)
        for k, p in enumerate(parts):
            asr.append((p, w.start + k * step, w.start + (k + 1) * step, w.word.strip()))

script = script_words()
S = [norm(x["w"]) for x in script]
A = [a[0] for a in asr]


def sim(a, b):
    if a == b: return 1.0
    return difflib.SequenceMatcher(None, a, b).ratio()


# Needleman-Wunsch global alignment (script words vs recognized words)
n, m = len(S), len(A)
GAP = -0.6
score = [[0.0] * (m + 1) for _ in range(n + 1)]
back = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1): score[i][0], back[i][0] = i * GAP, 1
for j in range(1, m + 1): score[0][j], back[0][j] = j * GAP, 2
for i in range(1, n + 1):
    for j in range(1, m + 1):
        s = sim(S[i - 1], A[j - 1])
        diag = score[i - 1][j - 1] + (2 * s - 1 if s >= 0.6 else -1.2)
        up, left = score[i - 1][j] + GAP, score[i][j - 1] + GAP
        best = max(diag, up, left)
        score[i][j] = best
        back[i][j] = 0 if best == diag else (1 if best == up else 2)

match = [None] * n
i, j = n, m
while i > 0 or j > 0:
    b = back[i][j] if i > 0 and j > 0 else (1 if i > 0 else 2)
    if b == 0:
        if sim(S[i - 1], A[j - 1]) >= 0.6: match[i - 1] = j - 1
        i, j = i - 1, j - 1
    elif b == 1: i -= 1
    else: j -= 1

# timings: matched words take Whisper's time, unmatched are interpolated by length
times = [None] * n
for k, mj in enumerate(match):
    if mj is not None: times[k] = [asr[mj][1], asr[mj][2]]
speech_start = asr[0][1] if asr else 0.3
speech_end = asr[-1][2] if asr else duration - 0.3
k = 0
while k < n:
    if times[k] is not None: k += 1; continue
    e = k
    while e < n and times[e] is None: e += 1
    t0 = times[k - 1][1] if k > 0 else speech_start
    t1 = times[e][0] if e < n else speech_end
    lens = [max(1, len(S[q])) for q in range(k, e)]
    tot, acc = sum(lens), 0
    for q in range(k, e):
        a = t0 + (t1 - t0) * acc / tot
        acc += lens[q - k]
        times[q] = [a, t0 + (t1 - t0) * acc / tot]
    k = e
# enforce monotonic, non-overlapping
for k in range(1, n):
    if times[k][0] < times[k - 1][0]: times[k][0] = times[k - 1][0]
    if times[k][1] < times[k][0]: times[k][1] = times[k][0] + 0.05

words = [{**script[k], "start": times[k][0], "end": times[k][1]} for k in range(n)]
data = write_timeline(words, duration, "aligned:" + os.path.basename(audio))

matched = sum(1 for x in match if x is not None)
rep = [f"audio duration: {duration:.3f}s", f"matched words: {matched}/{n} ({100*matched/n:.1f}%)", "",
       "WHISPER HEARD:", " ".join(raw_text), "", "UNMATCHED SCRIPT WORDS (timing interpolated):"]
rep += [f"  #{k} {script[k]['w']}  ~{times[k][0]:.2f}s" for k in range(n) if match[k] is None] or ["  (none)"]
rep += ["", "SCENES:"] + [f"  {s['id']:9s} {s['start']:7.2f} -> {s['end']:7.2f}  ({s['end']-s['start']:.2f}s)" for s in data["scenes"]]
json.dump([{"w": a[3], "n": a[0], "start": round(a[1], 2), "end": round(a[2], 2)} for a in asr], open(os.path.join(ROOT, "out", "asr_words.json"), "w"), ensure_ascii=False)
open(os.path.join(ROOT, "alignment_report.txt"), "w", encoding="utf-8").write("\n".join(rep) + "\n")
print("\n".join(rep))
if matched / n < 0.6:
    sys.exit(f"ERROR: only {100*matched/n:.0f}% of the script was found in the recording; check the audio before rendering.")
