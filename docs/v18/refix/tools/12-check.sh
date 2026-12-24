#!/bin/bash
# V18-12 as one answer. A game file that comes late may leave only the reason why the
# check gave up: with a probe and without one, and when the page is closed after the
# failure. A change of the file that is wrong itself, while the page is there, has to be
# heard. Exit 0 only if all of that holds.
# Usage: 12-check.sh GAME_FOLDER SUPPORT_FOLDER
here=$(cd "$(dirname "$0")" && pwd); bad=0
for how in plain probe probe-close; do
  node "$here/12-late-game.mjs" "$1" "$2" $how > /dev/null 2>&1 || { echo "$how: something was heard beside the reason"; bad=1; }
done
node "$here/12-late-game.mjs" "$1" "$2" fault > /dev/null 2>&1; [ $? = 3 ] || { echo "fault: a wrong change of the file was not heard"; bad=1; }
[ $bad = 0 ] && echo "PASS: a late file leaves only the reason, a wrong change of it is heard"
exit $bad
