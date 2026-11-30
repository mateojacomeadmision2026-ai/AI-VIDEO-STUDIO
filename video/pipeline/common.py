"""Shared helpers: script tokenization, normalization and timeline writing."""
import json, re, unicodedata, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCENES = os.path.join(ROOT, "src", "scenes.json")
TIMELINE = os.path.join(ROOT, "src", "timeline.json")


def script_words():
    """Words of the script in order, with the scene index each belongs to."""
    out = []
    for si, s in enumerate(json.load(open(SCENES, encoding="utf-8"))):
        for w in s["text"].split():
            out.append({"w": w, "scene": si})
    return out


def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", w)


_U = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte".split()
_T = {30: "treinta", 40: "cuarenta", 50: "cincuenta", 60: "sesenta", 70: "setenta", 80: "ochenta", 90: "noventa"}
_C = {100: "cien", 200: "doscientos", 300: "trescientos", 400: "cuatrocientos", 500: "quinientos",
      600: "seiscientos", 700: "setecientos", 800: "ochocientos", 900: "novecientos"}


def num_es(n):
    """Spanish words for 0..9999 (enough for this script)."""
    if n <= 20: return [_U[n]]
    if n < 30: return ["veinti" + _U[n - 20]]
    if n < 100:
        t, u = n // 10 * 10, n % 10
        return [_T[t]] + (["y", _U[u]] if u else [])
    if n < 1000:
        c, r = n // 100 * 100, n % 100
        head = "ciento" if c == 100 and r else _C[c]
        return [head] + (num_es(r) if r else [])
    m, r = n // 1000, n % 1000
    return (["mil"] if m == 1 else num_es(m) + ["mil"]) + (num_es(r) if r else [])


def expand(token):
    """Normalize an ASR token into one or more comparable words (digits -> words)."""
    t = norm(token)
    if t.isdigit() and len(t) <= 4:
        return [norm(x) for x in num_es(int(t))]
    return [t] if t else []


def write_timeline(words, duration, source):
    """words: list of {w, scene, start, end}. Scenes start at their first word."""
    scenes = json.load(open(SCENES, encoding="utf-8"))
    starts = []
    for si in range(len(scenes)):
        ws = [x for x in words if x["scene"] == si]
        starts.append(ws[0]["start"])
    sc = []
    for si, s in enumerate(scenes):
        start = 0.0 if si == 0 else max(0.0, starts[si] - 0.15)
        end = duration if si == len(scenes) - 1 else max(0.0, starts[si + 1] - 0.15)
        sc.append({"id": s["id"], "start": round(start, 3), "end": round(end, 3)})
    data = {"source": source, "duration": round(duration, 3),
            "words": [{"w": x["w"], "scene": x["scene"], "start": round(x["start"], 3), "end": round(x["end"], 3)} for x in words],
            "scenes": sc}
    json.dump(data, open(TIMELINE, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return data
