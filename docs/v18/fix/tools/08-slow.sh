#!/bin/bash
# Run one command beside a number of busy loops, as on a machine that is several times slower.
# usage: 08-slow.sh LOOPS LOG COMMAND...
loops=$1; log=$2; shift 2
pids=()
for i in $(seq "$loops"); do (while :; do :; done) & pids+=($!); done
start=$(date +%s)
"$@" > "$log" 2>&1; code=$?
kill "${pids[@]}" 2>/dev/null
echo "exit $code · $(( $(date +%s)-start ))s · $loops busy loops beside it on $(nproc) processors" >> "$log"
