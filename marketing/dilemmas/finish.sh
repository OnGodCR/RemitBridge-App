#!/bin/bash
# finish.sh <story> <out.mp4>: the silent picture and the mix together, loud enough for a phone and small enough to post.
ffmpeg -v error -y -i work/silent$1.mp4 -i work/mix$1.wav -c:v libx264 -preset medium -crf 25 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -af loudnorm=I=-15:TP=-1.2 -ar 48000 -shortest -movflags +faststart "$2"
