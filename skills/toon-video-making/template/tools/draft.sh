#!/bin/zsh
# usage: tools/draft.sh [9x16|4x5|1x1|16x9]  -> out/drafts/reel_<shape>.mp4 (fast draft with the mix, for review)
set -e
cd "${0:A:h:h}"
SHAPE=${1:-9x16}; source tools/shape.sh
# 0.75 gives whole, even sizes for 9:16, 1:1 and 16:9; 4:5 needs 0.8 (1350 x 0.75 is not a whole pixel)
SCALE=$([[ $SHAPE == 4x5 ]] && echo 0.8 || echo 0.75)
mkdir -p out/drafts
source tools/lock.sh
npx remotion render src/index.ts $COMP out/drafts/reel_$SHAPE.mp4 --scale=$SCALE --concurrency=4 --crf=21 --x264-preset=fast --audio-codec=aac --audio-bitrate=192k --gl=angle --log=error
ffprobe -v error -show_entries format=duration -of csv=p=0 out/drafts/reel_$SHAPE.mp4
