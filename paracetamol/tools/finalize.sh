#!/usr/bin/env bash
# Coloca la narración en su tiempo, mezcla la música atenuada y une el video final.
set -euo pipefail
cd "$(dirname "$0")/.."
ffmpeg -y -loglevel error -i audio/s1.mp3 -i audio/s2.mp3 -i audio/s3.mp3 -i audio/s4.mp3 -i audio/s5.mp3 -i audio/s6.mp3 -filter_complex \
 "[0]adelay=2000:all=1[a0];[1]adelay=26500:all=1[a1];[2]adelay=57000:all=1[a2];[3]adelay=89500:all=1[a3];[4]adelay=120000:all=1[a4];[5]adelay=154500:all=1[a5];[a0][a1][a2][a3][a4][a5]amix=inputs=6:normalize=0,apad=whole_dur=180,atrim=0:180,aresample=48000[out]" \
 -map "[out]" -ac 2 build/narration.wav
ffmpeg -y -loglevel error -i build/narration.wav -i audio/music.mp3 -filter_complex \
 "[1]aresample=48000,volume=0.30,afade=t=in:d=2,afade=t=out:st=176:d=4[m];[0]asplit=2[v][key];[m][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];[v][md]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]" \
 -map "[out]" -ar 48000 -ac 2 build/mix.wav
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > build/parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i build/parts.txt -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest paracetamol_documental.mp4
echo "OK: paracetamol_documental.mp4"
