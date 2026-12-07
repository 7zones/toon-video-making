#!/bin/zsh
# usage: tools/still.sh [--shape 16x9] 0.5 3 7.2 ...  -> out/stills/<shape>/t<sec>.jpg + contact sheets of 24 (sheet.jpg, sheet2.jpg ...)
set -e
cd "${0:A:h:h}"
SHAPE=9x16; if [[ $1 == --shape ]]; then SHAPE=$2; shift 2; fi
source tools/shape.sh
source tools/lock.sh
D=out/stills/$SHAPE; mkdir -p $D
node tools/still.mjs $COMP $D ${=@}
# contact sheets, 24 stills each: sheet.jpg, then sheet2.jpg, sheet3.jpg ...
T=(${=@}); k=1
while (( ${#T} > 0 )); do
  files=(); for s in "${T[@]:0:24}"; do files+=($D/t$s.jpg); done; T=("${T[@]:24}")
  n=${#files}; if (( k > 1 )); then out=$D/sheet$k.jpg; else out=$D/sheet.jpg; fi; k=$((k + 1))
  (( n > 1 )) || continue
  args=(); for f in $files; do args+=(-i $f); done
  cols=$(( n < 6 ? n : 6 ))
  th=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 ${files[1]} | awk -F, '{printf "%d", 270*$2/$1}')
  ffmpeg -v error -y "${args[@]}" -filter_complex "$(node -e "
const n = ${n}, c = ${cols}, h = ${th}, r = [...Array(n).keys()];
console.log(r.map((i) => '[' + i + ':v]scale=270:-1[v' + i + '];').join('') + r.map((i) => '[v' + i + ']').join('') +
  'xstack=inputs=' + n + ':layout=' + r.map((i) => (i % c) * 270 + '_' + Math.floor(i / c) * h).join('|') + ':fill=black');
")" -frames:v 1 $out
  echo $out
done
