#!/bin/zsh
# Rebuild everything derived from reel.json and the code, in order; each step only redoes what changed:
#   voice takes (only passages whose text changed are recorded) -> layout and word times -> sound cues -> mix
# usage: tools/build.sh [line ids...] [--takes 3]   (the arguments go to tools/record.py; then tools/keys.mjs to read the
#        timing, tools/still.sh and tools/draft.sh to look)
set -e
cd "${0:A:h:h}"
mkdir -p out docs
~/.venvs/reel/bin/python tools/record.py "$@"
~/.venvs/reel/bin/python tools/assemble.py
node tools/cues.mjs
docker run --rm -v "$PWD":/w -w /w reel-py python tools/mix.py
