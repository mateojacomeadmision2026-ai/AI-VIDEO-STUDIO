#!/usr/bin/env bash
# usage: dl.sh <<< "segid session/genid/content.mp3?query"   (downloads into raw/<segid>.mp3)
B=https://elevenlabsusercontent.com/database/workspace/032b4d57db604c06bee04b0ab51c97af/content_generation/
cd "$(dirname "$0")/raw"
while read -r id suf; do [ -z "$id" ] && continue; curl -sSf -o "$id.mp3" "$B$suf" && printf "%s %.2fs\n" "$id" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 $id.mp3)"; done
