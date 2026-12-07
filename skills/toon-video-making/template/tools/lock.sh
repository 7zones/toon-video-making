# one render at a time on this machine (stills, drafts and finals of every project share it); source from a zsh script.
# The lock records its owner's pid, so a lock left by a killed job is cleared instead of blocking the queue.
LOCK=/tmp/mac-render.lock
for i in {1..7200}; do
  if mkdir $LOCK 2>/dev/null; then echo $$ > $LOCK/pid; break; fi
  owner=$(cat $LOCK/pid 2>/dev/null || true)
  if [ -n "$owner" ] && ! kill -0 $owner 2>/dev/null; then rm -rf $LOCK; continue; fi
  sleep 1
done
[ "$(cat $LOCK/pid 2>/dev/null)" = "$$" ] || { echo "render queue busy for 2 h, giving up" >&2; exit 1; }
trap "rm -rf $LOCK" EXIT INT TERM
