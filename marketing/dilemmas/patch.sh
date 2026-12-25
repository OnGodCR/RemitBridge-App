#!/bin/bash
# patch.sh <story> <first word> <last word or end>: redraws only the shot between two words and puts it back in the silent picture.
set -e; n=$1; read A B < <(python3 -c "
import json,sys;c=json.load(open('work/cues.json'))[sys.argv[1]];g=lambda i:min((q for q in c['words'] if q[3]>=i),key=lambda q:q[3])[0]
end=round(c['dur']*12);print(max(0,int(g(int(sys.argv[2]))*12)-1), end if sys.argv[3]=='end' else int(g(int(sys.argv[3]))*12)+1)" $1 $2 $3)
STORY=$n Q=32 node render.mjs video work/patch$n.mp4 - $(python3 -c "print($A/12,$B/12)") 2>&1 | grep -v 404 || true
ffmpeg -v error -y -i work/silent$n.mp4 -i work/patch$n.mp4 -filter_complex "[0:v]trim=end_frame=$((A*2)),setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[0:v]trim=start_frame=$((B*2)),setpts=PTS-STARTPTS[c];[a][b]$([ $3 = end ] && echo 'concat=n=2:v=1[v];[c]nullsink' || echo '[c]concat=n=3:v=1[v]')" -map "[v]" -c:v libx264 -preset fast -crf 17 -pix_fmt yuv420p work/p$n.mp4
for f in work/silent$n.mp4 work/p$n.mp4; do ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 $f; done; mv work/p$n.mp4 work/silent$n.mp4; ./finish.sh $n work/story$n.mp4
