#!/bin/zsh
# Start a new explainer video project from the skill's template.
# usage: scripts/new.sh <project dir> <reel id>
#   e.g. scripts/new.sh ~/videos/backup-reel backup
# The ElevenLabs key goes in the project's .env (see .env.example), in a .env in any folder above it, or in the
# environment as ELEVENLABS_API_KEY.
set -e
SK=${0:A:h:h}
DIR=${1:?project dir}; ID=${2:?reel id (short, lowercase, no spaces)}
[[ -e $DIR && -n "$(ls -A $DIR 2>/dev/null)" ]] && { echo "$DIR exists and is not empty" >&2; exit 1; }
mkdir -p $DIR
cp -R $SK/template/. $DIR/
cd $DIR
python3 - $ID <<'PY'
import json, sys
R = json.load(open('reel.json')); R['id'] = sys.argv[1]; json.dump(R, open('reel.json', 'w'), ensure_ascii=False, indent=1)
PY
zsh tools/setup.sh
echo "new project: $DIR (reel id $ID)"
