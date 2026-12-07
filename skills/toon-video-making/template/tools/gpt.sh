#!/bin/zsh
# GPT writes the script in three passes, each a fresh Codex run that reads a prompt file and writes its own outputs:
#   tools/gpt.sh write    docs/prompts/write.md  -> docs/script_draft.json, docs/notes_write.md
#   tools/gpt.sh review   docs/prompts/review.md -> docs/script_review.json, docs/notes_review.md   (a cold editor)
#   tools/gpt.sh settle   docs/prompts/settle.md -> docs/script_final.json, docs/notes_settle.md   (flow wins)
#   tools/gpt.sh hooks    docs/prompts/hooks.md  -> docs/hooks.json                               (10 hook options)
# Model and account: GPT_MODEL (default gpt-6.2-sol), GPT_EFFORT (default high), CODEX_HOME (set it to use another
# Codex account than the one you are signed in to). The last message is kept in docs/gpt_<pass>.txt. Every run is told to work only
# from docs/ (no web, browser or skills): Codex otherwise loads its own global instructions and wanders off the task.
set -e
cd "${0:A:h:h}"
P=$1; [[ -f docs/prompts/$P.md ]] || { echo "usage: tools/gpt.sh write|review|settle|hooks" >&2; exit 1; }
timeout 1500 codex exec -m ${GPT_MODEL:-gpt-6.2-sol} -c model_reasoning_effort=${GPT_EFFORT:-high} -s workspace-write --skip-git-repo-check \
  -o docs/gpt_$P.txt "Read docs/prompts/$P.md and do exactly what it says. Work only from the files it names: everything you need is in docs/. Do not browse the web, open a browser, load or read any skill, or read files outside this project. This is a writing task only." < /dev/null > out/gpt_$P.log 2>&1 || { tail -20 out/gpt_$P.log; exit 1; }
tail -8 docs/gpt_$P.txt
