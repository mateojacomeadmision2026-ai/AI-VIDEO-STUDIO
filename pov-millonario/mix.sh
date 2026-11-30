#!/usr/bin/env bash
# Mix: voice normalised to -14 LUFS (YouTube), music ~24 dB under it and ducked further while anyone speaks.
set -euo pipefail
cd "$(dirname "$0")"
DUR=$(python3 -c "import json;print(json.load(open('src/timeline.json'))['duration'])")
ffmpeg -y -loglevel error -i out/video_silent.mp4 -i public/voice.wav -i public/music.wav -filter_complex "\
[1:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,asplit=2[v][key];\
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=-24dB[m0];\
[m0][key]sidechaincompress=threshold=0.015:ratio=6:attack=40:release=700[m];\
[v][m]amix=inputs=2:normalize=0:duration=first[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t "$DUR" -movflags +faststart out/pov_millonario.mp4
# light version for phones / quick sharing
ffmpeg -y -loglevel error -i out/pov_millonario.mp4 -vf scale=1280:720 -c:v libx264 -preset medium -crf 27 -c:a aac -b:a 128k -movflags +faststart out/pov_millonario_ligero.mp4
ls -la out/pov_millonario*.mp4
