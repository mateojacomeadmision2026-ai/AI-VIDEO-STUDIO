"""Per-frame (30 fps) mouth opening from the voice track: RMS -> dB -> 0..100, lightly smoothed.
Used to animate the mouth of whichever character is speaking.  -> src/envelope.json"""
import os, json, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, FPS = 16000, 30
pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "public", "voice.wav"), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"])
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
hop = SR // FPS
n = len(x) // hop
rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
db = 20 * np.log10(rms)
v = np.clip((db + 46) / 30, 0, 1)            # -46 dB = closed, -16 dB = fully open
v = np.convolve(v, [0.25, 0.5, 0.25], mode="same")
# add syllable flutter so long vowels don't freeze the mouth wide open
v = v * (0.78 + 0.22 * np.abs(np.sin(np.arange(n) * 1.9)))
json.dump([int(round(a * 100)) for a in v], open(os.path.join(ROOT, "src", "envelope.json"), "w"))
print("envelope frames:", n)
