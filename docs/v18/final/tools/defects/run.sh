#!/bin/bash
# Every trial of list.txt: plants the defect in a clean checkout of the commit under
# test, builds, runs the check and tells whether the check failed, as it has to. Before
# that each check runs once without a defect and has to pass.
# Usage: run.sh CHECKOUT COMMIT            the whole list
#        PART=1/2 run.sh CHECKOUT COMMIT   every second trial, to share the work between
#        PART=2/2 run.sh CHECKOUT2 COMMIT  two checkouts
# CHECKOUT is a git worktree that may be overwritten. Playwright has to be found by node.
# With LOGS=FOLDER the whole output of every run is kept there.
# With ONLY=REGEX only the lines of list.txt that match are tried, with NOT=REGEX all but
# those: the trials of the gamepad check in a browser run best with nothing beside them,
#   ONLY='tests/pad\.mjs' run.sh CHECKOUT COMMIT     and     NOT='tests/pad\.mjs' run.sh CHECKOUT COMMIT
here=$(cd "$(dirname "$0")" && pwd); tools=$(dirname "$here"); T=$1; commit=$2
part=${PART:-1/1}; mine=${part%/*}; of=${part#*/}
# Both single files: the check without a network opens every one that is there, and a
# defect of the second cover shows only in the second file.
build(){ python3 scripts/offline.py > /dev/null 2>&1 && python3 scripts/offline.py --cover b > /dev/null 2>&1; }
lines(){ grep -v '^#' "$here/list.txt" | { if [ -n "$ONLY" ]; then grep -E "$ONLY"; else cat; fi; } | { if [ -n "$NOT" ]; then grep -vE "$NOT"; else cat; fi; }; }
fresh(){ git -C "$T" checkout -q -f --detach "$commit" && git -C "$T" clean -q -fd && cd "$T"; }
try(){ # try CHECK… → sets code and says
  local log; log=$(mktemp); ( eval "timeout 900 ${1//TOOLS/$tools}" ) > "$log" 2>&1; code=$?
  # A check that passed: its last line of praise. One that failed: the first thing it said
  # was wrong, and the line of the check where that was said. A check that only ran out
  # of time says so here, and that is not the failure that a defect is planted for.
  if [ $code = 0 ]; then says=$(grep -E "^PASS" "$log" | tail -1 | cut -c1-150)
  else
    says=$(grep -E "^AssertionError|^[A-Za-z]*Error:|Timeout [0-9]+ms exceeded|heard" "$log" | head -1 | sed 's/AssertionError \[ERR_ASSERTION\]: //' | cut -c1-150)
    local where; where=$(grep -oE "(tests|arcade|scripts)/[A-Za-z0-9_./-]+\.(mjs|cjs|js):[0-9]+" "$log" | head -1)
    says="${says:-no word of what was wrong}${where:+ · $where}"
  fi
  [ -n "$LOGS" ] && cp "$log" "$LOGS/$(echo "${name:-no defect} $1" | tr -c 'A-Za-z0-9\n' '_' | cut -c1-90).log"
  rm -f "$log"
}
n=0
if [ "$mine" = 1 ]; then
  lines | cut -d'|' -f3 | sed 's/^ *//;s/ *$//' | sort -u | while read -r check; do
    fresh || exit 3; build; try "$check"
    echo "no defect | $check | $([ $code = 0 ] && echo passes || echo "FAILS (exit $code)") | $says"
  done
fi
lines | while IFS='|' read -r item name check; do
  n=$((n+1)); [ $(( (n-1) % of + 1 )) = "$mine" ] || continue
  item=$(echo $item); name=$(echo $name); check=$(echo "$check" | sed 's/^ *//;s/ *$//')
  fresh || exit 3
  PYTHONPATH=$here python3 "$here/$name.py" || { echo "$item | $name | $check | DEFECT NOT PLANTED"; continue; }
  build || { echo "$item | $name | $check | BUILD FAILED"; continue; }
  try "$check"
  echo "$item | $name | $check | $([ $code = 0 ] && echo "NOT CAUGHT" || echo "caught (exit $code)") | $says"
done
