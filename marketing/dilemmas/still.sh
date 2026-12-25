#!/bin/bash
# still.sh <story> <folder> <quality> t1 t2 ...   still pictures of a story
# still.sh <story> events                         its moves, then its music (work/evN.json, work/mixN.wav)
# At most two stories draw at once, so the Mac keeps up.
s=$1; shift; if [ "$1" = events ]; then set -- events "work/ev$s.json"; else mkdir -p "$1"; set -- stills "$@"; fi
for i in $(seq 1 280); do for k in 1 2; do STORY=$s lockf -s -t 0 work/slot$k.lock node render.mjs "$@" 2>&1 | grep -v 404; r=${PIPESTATUS[0]}; [ "$r" -eq 75 ] && continue; [ "$r" -ne 0 ] && exit "$r"; [ "$1" = events ] && exec uv run --no-project --python 3.12 --with numpy --with scipy python music.py "$s"; exit 0; done; sleep 2; done; echo "still waiting for a slot, run it again"; exit 1
