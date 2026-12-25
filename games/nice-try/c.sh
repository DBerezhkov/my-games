#!/bin/sh
# Короткий отчёт в четырнадцать потоков: ./c.sh 101 125
npx tsc --noEmit | head -8 | grep . && exit 1
d=$(mktemp -d); for p in 0 1 2 3 4 5 6 7 8 9 10 11 12 13; do npx vite-node tests/check.ts $1 $2 $p/14 > $d/$p 2>&1 & done; wait; cat $d/* | cut -c1-400 | grep -E "^([0-9]+ |   [А-Яа-я]|==)" | head -150; rm -r $d
