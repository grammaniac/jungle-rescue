#!/bin/bash
# Usage: 13-run.sh SUPPORT_FOLDER OUT_FILE BUSY_LOOPS ROUNDS
S="$1"; OUT="$2"; BUSY="$3"; ROUNDS="$4"
export NODE_PATH=/opt/node-tools/node_modules ROUND_ONLY=1
pids=""
for i in $(seq 1 "$BUSY"); do (while :; do :; done) & pids="$pids $!"; done
for r in $(seq 1 "$ROUNDS"); do
  echo "-- round $r, $BUSY other programs busy" >> "$OUT"
  timeout 400 node "$(dirname "$0")/13-pad-rounds.mjs" "$S" 2>&1 | grep -E "ROUND|AssertionError|Error:|PASS: 정글 비트" | cut -c1-330 >> "$OUT"
  echo "exit ${PIPESTATUS[0]}" >> "$OUT"
done
for p in $pids; do kill "$p" 2>/dev/null; done
echo "done" >> "$OUT"
