"""Word-level alignment of the script to the master voice track with local faster-whisper.

Adapted from video/pipeline/align.py. Every line's start/end in voice.wav is already known
(src/segments.json), so each line is transcribed on its own slice and its script words are matched
to the recognised words. Words Whisper misses get interpolated inside the line, never outside it.
The script text is never changed: Whisper only says WHEN each word is spoken.
usage: python3 pipeline/align.py [model_dir]   ->  src/timeline.json + alignment_report.txt
"""
import sys, os, json, re, subprocess, difflib, unicodedata
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
model_dir = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("WHISPER_MODEL", "/tmp/claude-0/whisper-small-ct2")


def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", w)


_U = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte".split()
_T = {30: "treinta", 40: "cuarenta", 50: "cincuenta", 60: "sesenta", 70: "setenta", 80: "ochenta", 90: "noventa"}
_C = {100: "cien", 200: "doscientos", 300: "trescientos", 400: "cuatrocientos", 500: "quinientos",
      600: "seiscientos", 700: "setecientos", 800: "ochocientos", 900: "novecientos"}


def num_es(n):
    if n <= 20: return [_U[n]]
    if n < 30: return ["veinti" + _U[n - 20]]
    if n < 100:
        t, u = n // 10 * 10, n % 10
        return [_T[t]] + (["y", _U[u]] if u else [])
    if n < 1000:
        c, r = n // 100 * 100, n % 100
        return ["ciento" if c == 100 and r else _C[c]] + (num_es(r) if r else [])
    if n < 1_000_000:
        m, r = n // 1000, n % 1000
        return (["mil"] if m == 1 else num_es(m) + ["mil"]) + (num_es(r) if r else [])
    m, r = n // 1_000_000, n % 1_000_000
    return (["un", "millon"] if m == 1 else num_es(m) + ["millones"]) + (num_es(r) if r else [])


def expand(token):
    """ASR token -> comparable words ('4.200.000' -> cuatro millones doscientos mil, '11,40' -> once cuarenta)."""
    t = token.lower().replace("$", " ")
    if re.fullmatch(r"\s*\d{1,3}([.,]\d{3})+\s*", t):
        return [norm(x) for x in num_es(int(re.sub(r"\D", "", t)))]
    out = []
    for part in re.split(r"[\s,.:]+", t):
        p = norm(part)
        if p.isdigit() and len(p) <= 7:
            out += [norm(x) for x in num_es(int(p))]
        elif p:
            out.append(p)
    return out


tl = json.load(open(os.path.join(ROOT, "src", "segments.json"), encoding="utf-8"))
audio = os.path.join(ROOT, "public", "voice.wav")
pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
samples = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0

from faster_whisper import WhisperModel
model = WhisperModel(model_dir, device="cpu", compute_type="int8", cpu_threads=os.cpu_count())

words, report, total, matched = [], [], 0, 0
for li, seg in enumerate(tl["segments"]):
    s0, s1 = seg["start"], seg["end"]
    clip = samples[int(max(0, s0 - 0.05) * 16000): int((s1 + 0.05) * 16000)]
    off = max(0, s0 - 0.05)
    script = [w for w in seg["text"].replace("\n", " ").split()]
    S = [norm(w) for w in script]
    asr = []
    res, _ = model.transcribe(clip, language="es", word_timestamps=True, beam_size=5, vad_filter=False,
                              condition_on_previous_text=False)
    for r in res:
        for w in r.words or []:
            parts = expand(w.word)
            for k, p in enumerate(parts):  # spread multi-word expansions over the token's span
                a = w.start + (w.end - w.start) * k / len(parts)
                b = w.start + (w.end - w.start) * (k + 1) / len(parts)
                asr.append((p, off + a, off + b))
    A = [a[0] for a in asr]
    sm = difflib.SequenceMatcher(a=S, b=A, autojunk=False)
    times = [None] * len(S)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = [asr[blk.b + k][1], asr[blk.b + k][2]]
    # fuzzy pass for near misses inside replaced spans (e.g. accents, merged words)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "replace" and (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                if difflib.SequenceMatcher(a=S[i1 + k], b=A[j1 + k]).ratio() >= 0.6:
                    times[i1 + k] = [asr[j1 + k][1], asr[j1 + k][2]]
    n = len(S)
    m = sum(1 for x in times if x is not None)
    total += n; matched += m
    # interpolate gaps by character length inside [line start, line end]
    k = 0
    while k < n:
        if times[k] is not None: k += 1; continue
        e = k
        while e < n and times[e] is None: e += 1
        t0 = times[k - 1][1] if k > 0 else s0
        t1 = times[e][0] if e < n else s1
        lens = [max(1, len(S[q])) for q in range(k, e)]
        tot, acc = sum(lens), 0
        for q in range(k, e):
            a = t0 + (t1 - t0) * acc / tot; acc += lens[q - k]
            times[q] = [a, t0 + (t1 - t0) * acc / tot]
        k = e
    for k in range(n):
        a, b = times[k]
        a = min(max(a, s0), s1); b = min(max(b, a + 0.04), s1 + 0.05)
        if words and a < words[-1]["start"]: a = words[-1]["start"]
        times[k] = [a, b]
        words.append({"w": script[k], "line": li, "start": round(a, 3), "end": round(b, 3)})
    flag = "" if m == n else f"  <-- {n-m} interpolated"
    report.append(f"{seg['id']} {seg['speaker']:9s} {s0:7.2f}-{s1:7.2f} {m}/{n}{flag}")
    print(report[-1], flush=True)

json.dump({"duration": tl["duration"], "lines": tl["segments"], "words": words},
          open(os.path.join(ROOT, "src", "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
summary = f"matched {matched}/{total} words ({100*matched/total:.1f}%), audio {tl['duration']:.2f}s"
open(os.path.join(ROOT, "alignment_report.txt"), "w", encoding="utf-8").write(summary + "\n" + "\n".join(report) + "\n")
print(summary)
