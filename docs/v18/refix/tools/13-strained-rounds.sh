#!/bin/bash
# V18-13. The round of the gamepad check under strain, and the old way as a measurement.
# 13-stress.py writes a copy of the check that can slow the page, draw fewer pictures or
# slow the clock of the stage's sound. This runs that copy under each condition, one
# after the other, and keeps the lines that tell the result.
# Usage: 13-strained-rounds.sh GAME_FOLDER OUT_FILE
# GAME_FOLDER is a checkout of the commit under test, built with python3 scripts/offline.py.
# Playwright has to be found by node. About twenty minutes; nothing else should run beside it.
here=$(cd "$(dirname "$0")" && pwd); game=$(cd "$1" && pwd); out=$2
python3 "$here/13-stress.py" "$game" > /dev/null || exit 4
: > "$out"
run(){ # run LABEL BUSY_PROGRAMS [arguments of the check…]
  local label=$1 busy=$2 pids="" code; shift 2
  for i in $(seq 1 "$busy"); do (while :; do :; done) & pids="$pids $!"; done
  echo "-- $label" >> "$out"
  ( cd "$game" && timeout 560 node tests/pad-stress.mjs "$@" ) > "$out.last" 2>&1; code=$?
  grep -E "^PASS: 정글 비트|^      [0-9]|^      the A |AssertionError|Error:|^MEASURED|^  beat " "$out.last" | cut -c1-330 >> "$out"
  echo "exit $code" >> "$out"
  for p in $pids; do kill "$p" 2>/dev/null; done
}
export ROUND_ONLY=1
run "alone" 0
run "alone, again" 0
run "4 other programs busy" 4
run "8 other programs busy" 8
SLOWER=4 run "the page 4 times slower" 0
SLOWER=20 run "the page 20 times slower" 0
FRAME_EVERY=2 run "every 2nd picture" 0
FRAME_EVERY=3 run "every 3rd picture" 0
FRAME_EVERY=4 run "every 4th picture" 0
FRAME_EVERY=6 run "every 6th picture" 0
FRAME_EVERY=8 run "every 8th picture" 0
FRAME_EVERY=6 run "every 6th picture, 4 other programs busy" 4
SOUND_CLOCK=0.99 run "sound clock 0.99" 0
SOUND_CLOCK=0.98 run "sound clock 0.98" 0
SOUND_CLOCK=0.97 run "sound clock 0.97" 0
SOUND_CLOCK=0.95 run "sound clock 0.95" 0
JUNGLE_PATIENCE=0.4 SOUND_CLOCK=0.0001 run "the clock of the stage stands still, limit 36 s: this one has to fail" 0
unset ROUND_ONLY
run "measured the old way, alone" 0 '' clock
SOUND_CLOCK=0.98 run "measured the old way, sound clock 0.98" 0 '' clock
FRAME_EVERY=6 run "measured the old way, every 6th picture" 0 '' clock
rm -f "$out.last" "$game/tests/pad-stress.mjs"
echo done >> "$out"
