#!/bin/sh
# Все проверки параллельно, короткий отчёт
d=$(mktemp -d); npx tsc --noEmit > $d/types.log 2>&1 &
for f in tests/*.test.ts; do timeout 100 npx vitest run $f --testTimeout 60000 > $d/$(basename $f).log 2>&1 & done; wait
head -20 $d/types.log; grep -hE "×|Error:|Tests |не вышло|test.ts:[0-9]+" $d/*.test.ts.log | cut -c1-300; rm -r $d
