#!/usr/bin/env bash
# Versión ligera del video final (≈90 MB) para compartir o subir al repositorio.
# Uso: bash tools/compress.sh [entrada] [salida]
set -euo pipefail
IN="${1:-out/neuroplasticidad.mp4}"
OUT="${2:-video/neuroplasticidad.mp4}"
mkdir -p "$(dirname "$OUT")"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
# Presupuesto: 90 MB en total, 160 kb/s para el audio
VBIT=$(python3 -c "print(int(90*8*1024*1024/float('$DUR')/1000 - 160))")
echo "Duración ${DUR}s → video ${VBIT} kb/s"
LOG=$(mktemp -d)/x264
ffmpeg -loglevel error -y -i "$IN" -c:v libx264 -preset slow -b:v "${VBIT}k" -pass 1 -passlogfile "$LOG" \
  -pix_fmt yuv420p -an -f mp4 /dev/null
ffmpeg -loglevel error -y -i "$IN" -c:v libx264 -preset slow -b:v "${VBIT}k" -pass 2 -passlogfile "$LOG" \
  -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
ls -la "$OUT"
