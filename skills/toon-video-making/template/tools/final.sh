#!/bin/zsh
# usage: tools/final.sh [9x16|4x5|1x1|16x9]  -> out/final/<shape>_<reel id>.mp4 (full resolution, high quality, with the mix)
set -e
cd "${0:A:h:h}"
SHAPE=${1:-9x16}; source tools/shape.sh
ID=$(node -p 'require("./reel.json").id')
mkdir -p out/final
source tools/lock.sh
npx remotion render src/index.ts $COMP out/final/${SHAPE}_$ID.mp4 --scale=1 --concurrency=4 --crf=16 --x264-preset=slow --audio-codec=aac --audio-bitrate=320k --gl=angle --log=error
ffprobe -v error -show_entries stream=width,height -show_entries format=duration -of csv=p=0 out/final/${SHAPE}_$ID.mp4 | tr '\n' ' '; echo
