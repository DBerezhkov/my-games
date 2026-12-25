# Игры на двоих

Девять кооперативных браузерных игр на одной основе (движок из «Четвёртого снимка»). Два устройства, комната по коду, у каждого своя картинка.

    npm run build && npm start      # http://localhost:8087, порт: PORT=9000
    npm test                        # все проверки; одна игра: GAME=<id> npx vitest run
    npx tsx tools/preview.tsx <id>  # картинки сцен в tmp/preview/<id> без браузера

- `games/<id>/` - игра целиком: `index.ts` (описание), сцены, `art.ts` (рисунки SVG кодом), `game.test.ts`, `WALKTHROUGH.md` (полные спойлеры). Попадает в меню сама.
- `server/`, `client/`, `shared/` - общая основа. `games/_demo` - образец. Как делать игру: `docs/GUIDE.md`. Идеи: `docs/IDEAS-9-GAMES.md`.
