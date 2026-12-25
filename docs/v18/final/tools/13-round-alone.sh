#!/bin/bash
# V18-13. The eight defects of the pad against the part of the gamepad check that plays
# 정글 비트, by itself. The whole check stops at the first thing that is wrong, and for
# five of the eight that comes before the round: for four in the photo studio, which is
# its first part, for one at the pause of 정글 비트. This runs only the part with the
# round (13-stress.py, ROUND_ONLY) and tells what that part says: once without a defect,
# then with each of the eight.
# Usage: DEFECTS=FOLDER 13-round-alone.sh CHECKOUT COMMIT
# CHECKOUT is a git worktree that may be overwritten. Playwright has to be found by node.
# FOLDER holds the eight defects 13-*.py and plant.py: docs/v18/refix/tools/defects.
# Nothing else should run beside it. In this round the part with the round also lets the
# pad go and come back with buttons down, after the round.
here=$(cd "$(dirname "$0")" && pwd); T=$1; commit=$2; defects=${DEFECTS:?the folder with the defects 13-*.py}
fresh(){ git -C "$T" checkout -q -f --detach "$commit" && git -C "$T" clean -q -fd && cd "$T"; }
# What the round itself can say when it fails. Anything else is said on the way to it.
round='The direction pad hit|The stage counts|The game read|The round on the direction pad did not come to its end|The round by pad was saved'
one(){ # one [DEFECT]
  local name=${1:-no defect} log code says where
  fresh || exit 3
  if [ -n "$1" ]; then PYTHONPATH=$defects python3 "$defects/$1.py" || { echo "$name | DEFECT NOT PLANTED"; return; }; fi
  python3 scripts/offline.py > /dev/null 2>&1 || { echo "$name | BUILD FAILED"; return; }
  python3 "$here/13-stress.py" . > /dev/null || { echo "$name | NO COPY OF THE CHECK"; return; }
  log=$(mktemp); ROUND_ONLY=1 timeout 400 node tests/pad-stress.mjs > "$log" 2>&1; code=$?
  if [ $code = 0 ]; then echo "$name | passes | $(grep -E '^PASS' "$log" | tail -1 | cut -c1-150)"
  else
    says=$(grep -E "^AssertionError|^[A-Za-z]*Error:|Timeout [0-9]+ms exceeded" "$log" | head -1 | sed 's/AssertionError \[ERR_ASSERTION\]: //' | cut -c1-170)
    where=$(grep -oE "tests/[A-Za-z0-9_./-]+\.mjs:[0-9]+" "$log" | head -1)
    if echo "$says" | grep -qE "$round"; then echo "$name | fails in the round (exit $code) | $says"
    else echo "$name | FAILS ON THE WAY TO THE ROUND (exit $code) | ${says:-no word of what was wrong}${where:+ · $where}"; fi
  fi
  [ -n "$LOGS" ] && cp "$log" "$LOGS/round-alone-$(echo "$name" | tr -c 'A-Za-z0-9\n' '_').log"
  rm -f "$log"
}
one
for d in 13-every-second-strike-lost 13-strike-a-third-of-a-second-late 13-only-real-keys-strike \
  13-left-and-right-swapped 13-up-and-down-swapped 13-every-second-press-lost \
  13-press-a-third-of-a-second-late 13-directions-not-handed-on; do one "$d"; done
git -C "$T" checkout -q -f --detach "$commit" && git -C "$T" clean -q -fd
