#!/bin/bash
# pictures.sh <story> <folder> <how many>: a picture post, one 1080x1350 jpg per second of the story.
set -e; n=$1; out=$2; tmp=work/pics$n; rm -rf "$tmp"; mkdir -p "$out"
./still.sh "$n" "$tmp" "${4:-40}" $(seq 0.5 1 "$(( $3 - 1 )).5"); i=1
for f in "$tmp"/*.jpg; do ffmpeg -v error -y -i "$f" -vf "crop=1080:1350:0:285" -q:v 2 "$out/$i.jpg"; i=$((i+1)); done; rm -rf "$tmp"
