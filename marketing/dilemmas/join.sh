#!/bin/bash
# join.sh 1 2 3 ...: puts the outro on finished stories (work/storyN.mp4 to work/final/N.mp4). A story with a 3-2-1 keeps
# its question on screen for 1.6 s first. One that gives its answer goes straight to the outro, and so does one with no countdown (story 9).
mkdir -p work/final; for n in "$@"; do k=$(python3 -c "
import json;c=json.load(open('work/cues.json'))['$n'];print(round(min(c['dur'],c['end']+(1.6 if c['words'][-1][0]<c['count'] else .1)),2))"); ./outro.sh work/story$n.mp4 $k work/final/$n.mp4; echo "$n keeps $k s, now $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 work/final/$n.mp4)"; done
