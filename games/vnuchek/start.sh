#!/bin/sh
# Собирает игру и открывает её в браузере: http://localhost:8095
cd "$(dirname "$0")" || exit 1
[ -d node_modules ] || npm install
if curl -s http://localhost:8095/ | grep -q 'Внучек'; then exec xdg-open http://localhost:8095/; fi
npm run build || exit 1
(sleep 1; xdg-open http://localhost:8095/) &
exec npm run preview
