"""Final checks: durations match the narration, and subtitles are in sync with the audio of the FINAL mp4
(it re-transcribes random lines of the mixed audio with local Whisper and compares word start times).
usage: python3 pipeline/verify.py out/pov_millonario.mp4"""
import sys, os, json, subprocess, random, re, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
final = sys.argv[1]
voice = os.path.join(ROOT, "public", "voice.wav")
tl = json.load(open(os.path.join(ROOT, "src", "timeline.json"), encoding="utf-8"))

def dur(path, stream=None):
    args = ["ffprobe", "-v", "error"] + (["-select_streams", stream, "-show_entries", "stream=duration"] if stream else ["-show_entries", "format=duration"]) + ["-of", "csv=p=0", path]
    return float(subprocess.check_output(args).strip().split(b"\n")[0].strip(b","))

ok = True
def check(cond, msg):
    global ok
    print(("OK   " if cond else "FAIL ") + msg); ok &= bool(cond)

dv, df, da, dvid = dur(voice), dur(final), dur(final, "a:0"), dur(final, "v:0")
check(abs(df - dv) < 0.06, f"final duration {df:.3f}s vs narration {dv:.3f}s")
check(abs(da - dv) < 0.06, f"audio stream {da:.3f}s")
check(abs(dvid - dv) <= 1 / 30 + 0.01, f"video stream {dvid:.3f}s")
w = tl["words"]
check(all(w[i]["start"] <= w[i + 1]["start"] for i in range(len(w) - 1)), f"{len(w)} subtitle words in order")
check(w[-1]["end"] <= dv, "last word ends inside the audio")

def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", s)

from faster_whisper import WhisperModel
model = WhisperModel(os.environ.get("WHISPER_MODEL", "/tmp/claude-0/whisper-small-ct2"), device="cpu", compute_type="int8")
random.seed(3)
pool = [l for l in tl["lines"] if l["end"] - l["start"] > 3]
lines = random.sample(pool, min(10, len(pool)))
deltas = []
for li, l in [(tl["lines"].index(l), l) for l in lines]:
    s0 = l["start"] - 0.3
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-ss", f"{s0:.3f}", "-t", f"{l['end'] - l['start'] + 0.6:.3f}", "-i", final, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
    x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    res, _ = model.transcribe(x, language="es", word_timestamps=True, condition_on_previous_text=False)
    heard = [(norm(a.word), s0 + a.start) for r in res for a in r.words]
    subs = [(norm(x["w"]), x["start"]) for x in w if x["line"] == li]
    j = 0
    for word, ts in subs:
        for k in range(j, min(j + 4, len(heard))):
            if heard[k][0] == word and len(word) > 2:
                deltas.append(abs(heard[k][1] - ts)); j = k + 1; break
d = np.array(deltas)
print(f"sync sample: {len(d)} words from {len(lines)} random lines in the final mp4, mean |Δ| {d.mean()*1000:.0f} ms, p95 {np.percentile(d, 95)*1000:.0f} ms, max {d.max()*1000:.0f} ms")
print("  (info only: Whisper tends to stamp a word inside the silence before it, so this sample overstates offsets)")
check(np.median(d) < 0.1, "Whisper sample median offset under 100 ms")

# 1) the voice inside the final mp4 sits exactly where voice.wav is (cross-correlation, several windows)
def pcm16(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
xv, xf = pcm16(voice), pcm16(final)
offs = []
for c in np.linspace(30, dv - 30, 8):
    a = int(c * 16000); seg_v = xv[a:a + 16000 * 4]; seg_f = xf[a - 1600:a + 16000 * 4 + 1600]
    corr = np.correlate(seg_f, seg_v, mode="valid")
    offs.append((np.argmax(corr) - 1600) / 16)  # ms
print("voice offset in final mp4 (ms) at 8 points:", " ".join(f"{o:+.1f}" for o in offs))
check(max(abs(o) for o in offs) <= 5, "voice in the final mp4 is not shifted (<= 5 ms)")

# 2) every word after a pause starts when the voice starts (measured on the music-free voice track)
from refine import energy, onset_after_silence, SIL
db = energy(voice)
errs = []
for k in range(1, len(w)):
    if w[k]["start"] - w[k - 1]["end"] < 0.2:
        continue
    t0 = max(w[k - 1]["end"] + 0.05, w[k]["start"] - 0.35)
    # find the last silent frame before the word, then the onset after it
    i0 = int(t0 * 100)
    seg = db[i0:int((w[k]["start"] + 0.6) * 100)]
    sil = np.where(seg < SIL)[0]
    if not len(sil):
        continue  # breathy / no clean pause: skip
    on = onset_after_silence(db, (i0 + sil[0]) / 100, w[k]["start"] + 0.6)
    if on is not None:
        errs.append(w[k]["start"] - on)
e = np.array(errs)
print(f"onset check: {len(e)} words after pauses, mean |Δ| {np.abs(e).mean()*1000:.0f} ms, p95 {np.percentile(np.abs(e), 95)*1000:.0f} ms, max {np.abs(e).max()*1000:.0f} ms")
check(np.percentile(np.abs(e), 95) < 0.1, "subtitle word starts within 100 ms of the voice onset (p95)")
sys.exit(0 if ok else 1)
