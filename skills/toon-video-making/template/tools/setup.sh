#!/bin/zsh
# One-time setup for a project: node modules and the render browser, the Python image for audio and checks, the Whisper
# environment.
set -e
cd "${0:A:h:h}"
[[ -d node_modules ]] || { [[ -f package-lock.json ]] && npm ci --no-audit --no-fund || npm install --no-audit --no-fund; }
npx remotion browser ensure >/dev/null
docker run --rm reel-py python -c "import librosa, cv2, pyloudnorm" >/dev/null 2>&1 || docker build -t reel-py -f Dockerfile .
if [[ ! -x ~/.venvs/reel/bin/python ]] || ! ~/.venvs/reel/bin/python -c "import mlx_whisper, pyloudnorm, soundfile, scipy" 2>/dev/null; then
  uv venv --python 3.12 ~/.venvs/reel
  uv pip install --python ~/.venvs/reel/bin/python mlx-whisper numpy scipy soundfile pyloudnorm
fi
mkdir -p out docs voice src/data
sfx=(assets/sfx/*.mp3(N)); (( $#sfx )) || echo "no sound effects in assets/sfx yet: assets/sfx/SOURCES.md lists each file and its page (node tools/cues.mjs names the ones this video needs)"
echo "setup done"
