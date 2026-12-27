#!/bin/bash
# join.sh 1 2 3 ...: puts the outro on finished stories (work/storyN.mp4 to work/final/N.mp4). A story with a 3-2-1 keeps
# its question on screen for 1.6 s first. One that gives its answer goes straight to the outro, and so does one with no countdown (story 9).
# A scam video ends on the app's scam check instead (story 98), a word on the app's word list (97), a guess on the app doing the math (96), and
# a true or false on typing in a receipt (95). Give a video its own ending whenever the app has something for it.
mkdir -p work/final; for n in "$@"; do k=$(python3 -c "
import json;c=json.load(open('work/cues.json'))['$n'];print(round(min(c['dur'],c['end']+(1.6 if c['words'][-1][0]<c['count'] else .1)),2))"); case $n in 9|14|19|24|30|37|44|51|58) o=98;; 11|16|21|26|33|40|47|54|61) o=97;; 12|27|34|41|48|55|62|22) o=96;; 13|18|23|28|35|42|49|56|63) o=95;; *) o=99;; esac; OUTRO=$o ./outro.sh work/story$n.mp4 $k work/final/$n.mp4; echo "$n keeps $k s, now $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 work/final/$n.mp4)"; done
