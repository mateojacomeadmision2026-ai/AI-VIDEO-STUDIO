"""Snap word starts to the real voice onset.

Whisper often places the start of a word that follows a pause inside the silence before it (up to ~0.3 s
early), which would light the subtitle (and cut the shot) before the word is heard. For every word whose
start lies in silence, move the start forward to where the voice energy actually rises.
usage: python3 pipeline/refine.py   (edits src/timeline.json in place; run after align.py)"""
import os, json, subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIL, VOICE = -50.0, -40.0  # dB per 10 ms frame (voice peaks around -15 dB)

def energy(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    return 20 * np.log10(np.sqrt(np.mean(x[: len(x) // 160 * 160].reshape(-1, 160) ** 2, axis=1)) + 1e-9)

def onset_after_silence(db, t, limit):
    """If time t is silent, return the time the voice starts (first frame >= VOICE) before `limit`."""
    i = int(round(t * 100))
    if i >= len(db) or db[i] > SIL or db[min(i + 2, len(db) - 1)] > SIL:
        return None
    for j in range(i, min(len(db), int(limit * 100))):
        if db[j] >= VOICE:
            return max(t, j / 100 - 0.02)
    return None

if __name__ == "__main__":
    path = os.path.join(ROOT, "src", "timeline.json")
    tl = json.load(open(path, encoding="utf-8"))
    db = energy(os.path.join(ROOT, "public", "voice.wav"))
    moved = []
    for w in tl["words"]:
        new = onset_after_silence(db, w["start"], min(w["end"] - 0.04, w["start"] + 0.6))
        if new is not None and new - w["start"] > 0.03:
            moved.append(new - w["start"])
            w["start"] = round(new, 3)
    json.dump(tl, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    m = np.array(moved) if moved else np.zeros(1)
    print(f"refined {len(moved)} word starts (mean shift {m.mean()*1000:.0f} ms, max {m.max()*1000:.0f} ms)")
