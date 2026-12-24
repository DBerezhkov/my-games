#!/bin/sh
# Собирает игру при первом запуске и открывает её в браузере
# ./start.sh net - пустить игроков из домашней сети, адрес для них напишется в окне (Network)
cd "$(dirname "$0")" || exit 1
[ -d node_modules ] || npm install
[ -f dist/index.html ] || npm run build
[ "$1" = net ] && exec npm run preview -- --port 8090 --strictPort --host
# уже запущена - просто открыть вкладку
if curl -s http://localhost:8090/ | grep -q 'Минута до выхода'; then exec xdg-open http://localhost:8090/; fi
exec npm run preview -- --port 8090 --open
