"""Final checks: durations match the narration, and subtitles are in sync with the audio of the FINAL mp4
(it re-transcribes random lines of the mixed audio with local Whisper and compares word start times).
usage: python3 pipeline/verify.py out/pov_millonario.mp4"""
import sys, os, json, subprocess, random, re, unicodedata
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
lines = random.sample([l for l in tl["lines"] if l["end"] - l["start"] > 3], 10)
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
print(f"sync sample: {len(d)} words from 10 random lines in the final mp4, mean |Δ| {d.mean()*1000:.0f} ms, p95 {np.percentile(d, 95)*1000:.0f} ms, max {d.max()*1000:.0f} ms")
check(np.percentile(d, 95) < 0.15, "subtitles within 150 ms of the spoken words (p95)")
sys.exit(0 if ok else 1)
