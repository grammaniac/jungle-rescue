#!/bin/bash
# Run several copies of one check at the same time, as when many checks are started together.
# usage: 08-crowd.sh COPIES LOG-PREFIX COMMAND...
copies=$1; prefix=$2; shift 2
start=$(date +%s)
for i in $(seq "$copies"); do ( "$@" > "$prefix-$i.txt" 2>&1; echo "exit $? · $(( $(date +%s)-start ))s · one of $copies copies at once on $(nproc) processors" >> "$prefix-$i.txt" ) & done
wait
