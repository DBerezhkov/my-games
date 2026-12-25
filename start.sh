#!/bin/sh
# Собирает игры при первом запуске и открывает страницу выбора в браузере
# ./start.sh net - пустить игроков из домашней сети: им нужен адрес этого компьютера и порт 8090
# DEV_MODE=0 ./start.sh - Nice Try без режима разработчика, как видят игроки на сайте
cd "$(dirname "$0")" || exit 1
[ -d node_modules ] || npm install
[ -f dist/index.html ] || npm run build
export DEV_MODE="${DEV_MODE:-1}" PORT=8090
[ "$1" = net ] && exec npm start
# уже запущено - просто открыть вкладку
if curl -s http://localhost:8090/ | grep -q 'Во что сыграем'; then exec xdg-open http://localhost:8090/; fi
(sleep 3; xdg-open http://localhost:8090/) &
HOST=127.0.0.1 exec npm start
