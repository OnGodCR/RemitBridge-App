#!/bin/bash
# full.sh <story> <out.mp4>: draws the whole story, waiting its turn like still.sh does, and joins the sound.
for i in $(seq 1 900); do for k in 1 2; do STORY=$1 Q=32 lockf -s -t 0 work/slot$k.lock node render.mjs video work/silent$1.mp4 - 2>&1 | grep -v 404 | tail -1; r=${PIPESTATUS[0]}; [ "$r" -eq 75 ] && continue; [ "$r" -ne 0 ] && exit "$r"; exec ./finish.sh "$1" "$2"; done; sleep 2; done; exit 1
