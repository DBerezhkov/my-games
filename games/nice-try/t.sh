#!/bin/sh
# Проверка комнат в четырнадцать потоков: ./t.sh ["номер или имя"]
for p in 0 1 2 3 4 5 6 7 8 9 10 11 12 13; do PART=$p/14 npx vitest run tests/rooms.test.ts tests/cheese.test.ts tests/corpse.test.ts tests/god.test.ts ${1:+-t "$1"} 2>&1 | grep -E '^\+ +"|FAIL|Error: |Tests ' & done; wait
