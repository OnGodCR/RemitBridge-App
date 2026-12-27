#!/bin/sh
# Every slide of a carousel in one picture, to look over: ./sheet.sh <id>. It lands in out/<id>.jpg.
cd "$(dirname "$0")" && ffmpeg -y -loglevel error -framerate 1 -i "out/$1/%d.jpg" -vf "scale=440:-1,tile=5x$(( ($(ls "out/$1" | wc -l) + 4) / 5 )):padding=10:color=gray" -frames:v 1 "out/$1.jpg"
