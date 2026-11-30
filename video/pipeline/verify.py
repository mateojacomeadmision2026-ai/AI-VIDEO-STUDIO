"""Check the final video: duration equals the narration, A/V streams match, every word has a timing."""
import sys, json, subprocess
from common import TIMELINE

def dur(path, stream=None):
    args = ["ffprobe", "-v", "error"] + (["-select_streams", stream, "-show_entries", "stream=duration"] if stream else ["-show_entries", "format=duration"]) + ["-of", "csv=p=0", path]
    return float(subprocess.check_output(args).strip().split(b"\n")[0].strip(b","))

voice, final = sys.argv[1], sys.argv[2]
tl = json.load(open(TIMELINE, encoding="utf-8"))
dv, df, da, dvid = dur(voice), dur(final), dur(final, "a:0"), dur(final, "v:0")
ok = True
def check(cond, msg):
    global ok
    print(("OK   " if cond else "FAIL ") + msg); ok &= cond
check(abs(df - dv) < 0.05, f"final duration {df:.3f}s vs narration {dv:.3f}s")
check(abs(da - dv) < 0.05, f"audio stream {da:.3f}s")
check(abs(dvid - dv) <= 1/30 + 0.005, f"video stream (±1 frame) {dvid:.3f}s")
w = tl["words"]
check(all(w[i]["start"] <= w[i + 1]["start"] for i in range(len(w) - 1)), f"{len(w)} subtitle words in order")
check(w[-1]["end"] <= dv + 0.01, "last word ends inside the audio")
lens = [s["end"] - s["start"] for s in tl["scenes"]]
print("scene lengths:", " ".join(f"{s['id']}={l:.1f}s" for s, l in zip(tl["scenes"], lens)))
sys.exit(0 if ok else 1)
