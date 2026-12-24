#!/bin/bash
# The whole film in ten-second pieces, each in a fresh browser so memory stays low, then joined with the sound.
#   bash film.sh work/story.mp4
set -e -o pipefail
cd "$(dirname "$0")"; mkdir -p work/pieces; : > work/pieces/list.txt
for ((a = 0; a < 119; a += 10)); do b=$((a + 10 < 119 ? a + 10 : 119)); f=$(printf 'work/pieces/%03d.mp4' $a)
  if [ ! -f "$f" ]; then
    free=$(df -m . | tail -1 | awk '{print $4}'); [ "$free" -gt 250 ] || { echo "only ${free} MB free, stopping before $f"; exit 1; }
    Q=${Q:-44} node render.mjs video "work/pieces/part.mp4" - $a $b; mv work/pieces/part.mp4 "$f"; fi
  echo "file '$(basename "$f")'" >> work/pieces/list.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i work/pieces/list.txt -i work/soundtrack.wav -map 0:v -map 1:a -c:v copy -af 'volume=3.2dB,alimiter=limit=0.8:level=disabled:attack=3:release=80' -ar 48000 -c:a aac -b:a 256k -movflags +faststart "${1:-work/story.mp4}"
