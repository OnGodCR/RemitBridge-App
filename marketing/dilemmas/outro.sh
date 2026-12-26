#!/bin/bash
# outro.sh <video> <seconds to keep, or all> <out.mp4>: puts the RemitBridge outro (work/story99.mp4, or OUTRO=98 for story98) on the end of any
# upright video. The sound fades for the last 0.35 s, so the narrator starts on a clean cut.
o="$(dirname "$0")/work/story${OUTRO:-99}.mp4"; d=$2; [ "$d" = all ] && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"); f=$(python3 -c "print(max(0,$d-.35))")
ffmpeg -v error -y -i "$1" -i "$o" -filter_complex "[0:v]trim=0:$d,setpts=PTS-STARTPTS,fps=24,scale=1080:1920,setsar=1,format=yuv420p[a];[0:a]atrim=0:$d,asetpts=PTS-STARTPTS,afade=t=out:st=$f:d=0.35,aresample=48000,aformat=channel_layouts=stereo[b];[1:v]setsar=1,format=yuv420p[c];[1:a]aresample=48000,aformat=channel_layouts=stereo[e];[a][b][c][e]concat=n=2:v=1:a=1[v][s]" -map "[v]" -map "[s]" -c:v libx264 -preset medium -crf 23 -maxrate 9M -bufsize 18M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart "$3"
