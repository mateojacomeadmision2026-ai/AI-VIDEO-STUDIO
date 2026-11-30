#!/usr/bin/env bash
# Full pipeline:  ./make.sh path/to/narration.(wav|m4a|mp3)
# 1) align script to the narration with local Whisper  2) generate quiet music
# 3) render the silent video in Remotion  4) mix voice + ducked music  5) verify
set -euo pipefail
cd "$(dirname "$0")"
IN="$1"
MODEL="${WHISPER_MODEL:-/tmp/claude-0/whisper-small-ct2}"
mkdir -p public out
ffmpeg -y -loglevel error -i "$IN" -ac 1 -ar 48000 -c:a pcm_s16le public/voice.wav
(cd pipeline && python3 align.py ../public/voice.wav "$MODEL")
DUR=$(python3 -c "import json;print(json.load(open('src/timeline.json'))['duration'])")
WARM=$(python3 -c "import json;print([s['start'] for s in json.load(open('src/timeline.json'))['scenes'] if s['id']=='flag'][0])")
python3 pipeline/music.py "$DUR" public/music.wav "$WARM"
npx remotion render src/index.ts Mineros out/video_silent.mp4 --codec h264 --crf 18 --log error
# voice normalized for TikTok (-14 LUFS), music ~24 dB below and ducked further under the voice
ffmpeg -y -loglevel error -i out/video_silent.mp4 -i public/voice.wav -i public/music.wav -filter_complex "\
[1:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,asplit=2[v][key];\
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=-24dB[m0];\
[m0][key]sidechaincompress=threshold=0.02:ratio=4:attack=30:release=600[m];\
[v][m]amix=inputs=2:normalize=0:duration=first[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t "$DUR" -movflags +faststart out/mineros_chile_tiktok.mp4
(cd pipeline && python3 verify.py ../public/voice.wav ../out/mineros_chile_tiktok.mp4)
echo "Listo: out/mineros_chile_tiktok.mp4"
