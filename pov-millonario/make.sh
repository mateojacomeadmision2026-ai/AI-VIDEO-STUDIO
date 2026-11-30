#!/usr/bin/env bash
# Full pipeline for "POV: Te haces millonario pero lo ocultas" (16:9, 1920x1080, 30 fps)
# Voice takes (ElevenLabs) are already in audio/raw/. Nothing here calls ElevenLabs again.
# 1) master voice  2) local Whisper alignment  3) mouth envelope  4) music
# 5) Remotion render (silent)  6) mix voice + ducked music  7) light version  8) verify
set -euo pipefail
cd "$(dirname "$0")"
MODEL="${WHISPER_MODEL:-/tmp/claude-0/whisper-small-ct2}"
mkdir -p out public
python3 pipeline/build_voice.py
python3 pipeline/align.py "$MODEL"
python3 pipeline/refine.py
python3 pipeline/envelope.py
DUR=$(python3 -c "import json;print(json.load(open('src/timeline.json'))['duration'])")
python3 pipeline/music.py "$DUR" public/music.wav
npx remotion render src/index.ts Millonario out/video_silent.mp4 --codec h264 --crf 20 --concurrency 4 --log error
./mix.sh
python3 pipeline/verify.py out/pov_millonario.mp4
echo "Listo: out/pov_millonario.mp4 y out/pov_millonario_ligero.mp4"
