#!/bin/sh
# Собирает игру при первом запуске и открывает её в браузере
# ./start.sh net - пустить игроков из домашней сети: им нужен адрес этого компьютера и порт 8090
# DEV_MODE=0 ./start.sh - без режима разработчика, как видят игроки на сайте
cd "$(dirname "$0")" || exit 1
[ -d node_modules ] || npm install
[ -f dist/index.html ] || npm run build
export DEV_MODE="${DEV_MODE:-1}" PORT=8090
[ "$1" = net ] && exec npm start
# уже запущена - просто открыть вкладку
if curl -s http://localhost:8090/ | grep -q 'Минута до выхода'; then exec xdg-open http://localhost:8090/; fi
(sleep 1; xdg-open http://localhost:8090/) &
HOST=127.0.0.1 exec npm start
