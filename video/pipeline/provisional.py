"""Estimated timeline (no audio yet) so the video can be previewed before the voice exists."""
import re
from common import script_words, write_timeline


def syllables(w):
    return max(1, len(re.findall(r"[aeiouáéíóúü]+", w.lower())))


words = script_words()
t, out = 0.4, []
for i, x in enumerate(words):
    d = syllables(x["w"]) / 6.4
    out.append({**x, "start": t, "end": t + d})
    t += d + 0.06
    if x["w"].endswith(("…", ".")): t += 0.5
    elif x["w"].endswith((",", ":")): t += 0.22
    if i + 1 < len(words) and words[i + 1]["scene"] != x["scene"]: t += 0.15
data = write_timeline(out, t + 1.5, "provisional")
print("provisional duration", data["duration"])
for s in data["scenes"]: print(f'{s["id"]:9s} {s["start"]:6.2f} {s["end"]-s["start"]:5.2f}s')
