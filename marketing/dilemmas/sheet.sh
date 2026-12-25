#!/bin/bash
# sheet.sh <folder> <out.jpg> [columns]: every still in a folder on one sheet, for looking them over.
ffmpeg -v error -y -pattern_type glob -i "$1/*.jpg" -vf "scale=360:-1,tile=${3:-5}x$(( ($(ls "$1"/*.jpg | wc -l) + ${3:-5} - 1) / ${3:-5} )):padding=8" -frames:v 1 -q:v 3 "$2"
