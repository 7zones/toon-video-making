#!/bin/zsh
# The owner's review page: builds out/index.html (every draft, with its length) and serves out/ on this machine only, in the
# background (nginx in Docker: videos seek properly). Re-run after new drafts; it rebuilds the page and restarts.
# usage: tools/serve.sh [port]   (default 4951)  ->  http://localhost:<port>
set -e
cd "${0:A:h:h}"
PORT=${1:-4951}
docker run --rm -v "$PWD":/w -w /w reel-py python tools/review.py >/dev/null
NAME=review-$(node -p 'require("./reel.json").id')
docker rm -f $NAME >/dev/null 2>&1 || true
docker run -d --rm --name $NAME -p 127.0.0.1:$PORT:80 -v "$PWD/out":/usr/share/nginx/html:ro nginx:alpine >/dev/null
for i in {1..40}; do curl -sf -o /dev/null http://localhost:$PORT/ && break; sleep 0.25; done
echo "http://localhost:$PORT"
