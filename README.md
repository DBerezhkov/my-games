# Игры

Все игры в одном проекте: одна страница выбора, один сервер, один адрес. Разработка всех игр идёт только здесь, старые папки в `~/projects` (`duo-games`, `horror-games`, `quests-game`, `two-souls`, `vnuchek`, `house-horror`) больше не правим.

```
./start.sh            собрать и открыть http://localhost:8090
npm run build         собрать всё в dist (или одну: npm run build nutro)
npm test              все проверки (или одна игра: npm test nutro)
npm run typecheck     только типы
npm start             сервер на готовой сборке
```

## Что где лежит

| Адрес | Папка | Что это |
|---|---|---|
| `/` | `hub/` | страница выбора, список игр в `hub/src/games.ts` |
| `/nice-try/` | `games/nice-try/` | 200 комнат-ловушек |
| `/vnuchek/` | `games/vnuchek/` | хоррор про бабу Зину |
| `/nutro/` | `games/nutro/` | хоррор про пещеру с людоедами |
| `/the-fifth/` | `games/the-fifth/` | «Пятый», сетевой хоррор на 2-5 человек, свой сервер на Colyseus |
| `/sledom/` | `games/sledom/` | «Следом», зимняя метеостанция |
| `/imeninnik/` | `games/imeninnik/` | «Именинник», заяц на празднике |
| `/poludnitsa/` | `games/poludnitsa/` | «Полудница», хоррор на солнце |
| `/sorokovoy/` | `games/sorokovoy/` | «Сороковой день», отражения |
| `/podlednoe/` | `games/podlednoe/` | «Подлёдное», льдина ночью |
| `/two-souls/` | `games/two-souls/` | «Две души», RPG на двоих, свой сервер |
| `/fourth/` | `games/fourth/` | «Четвёртый снимок», свой сервер |
| `/duo/?game=<имя>` | `games/duo/` | девять игр на двоих, один сервер на все |
| `/horror/<имя>/` | `games/horror/` | тринадцать «Ночных смен», без сборки |

«Пятый» умеет жить и отдельно, со своими зависимостями: `cd games/the-fifth && npm ci && npm run dev`, подробности в его README. На сайте его сервер работает внутри общего (`mount` в `apps/server/src/serve.ts`), пакеты Colyseus стоят в общем `package.json`: обновлять в обоих местах сразу.

Пять последних хорроров стоят на общей основе `shared/horror/`, её описание и порядок новой игры там же в README.

`games/house-horror/` - сценарий «Тёплой стены», кода пока нет. `sources/` - исходники графики, черновики и история git старых репозиториев (`history.bundle`). Папка лежит только на компьютере, в git её нет: 1,5 ГБ.

`server/index.ts` раздаёт `dist` и подключает серверы игр. Если сервер одной игры не запустился, остальные работают.

## Как добавить игру

1. Папка `games/<имя>/` со своим `vite.config.ts`: `base: './'`, `outDir: '../../dist/<имя>'`. Зависимости ставятся в общий `package.json`.
2. Запись в `hub/src/games.ts` и обложка `hub/public/covers/<имя>.webp`, 960x540.
3. Ссылка «Все игры» на `/` в меню игры.
4. Ключи в `localStorage` начинать с имени игры: адрес у всех игр общий.
5. Число игр в `tests/server.test.ts` и `tests/progress.test.ts`.
6. Прогресс: если ключ в `localStorage` не равен имени игры, вписать его в `own` в `server/progress.ts`.

## Картинки и 3D-вещи

Так сделано наполнение «Нутра» и «Внучка». Порядок: картинка, текстура, вещь.

| Файл | Что делает |
|---|---|
| `tools/draw.py` | рисует текстуры через Codex по списку `games/<игра>/tools/draw.json`. Исходники кладёт в `sources/tex/<игра>`, в git их нет |
| `tools/tex.py` | из исходников делает `public/tex/*.webp`, 512 px, со сшитыми краями |
| `tools/kit3d.py` | набор для лепки в Blender. Сами вещи описаны в `games/<игра>/tools/things.py`, результат в `public/things.bin` |
| `shared/things.ts` | читает `things.bin` в игре |
| `tools/raster.ts` | кадры без браузера, его берёт `games/<игра>/tools/look.ts` |

```
python3 tools/draw.py games/nutro/tools/draw.json
python3 tools/tex.py nutro
cd games/nutro && tools/blender.sh tools/things.py
```

## Прогресс в Postgres

Есть `DATABASE_URL` - всё лежит в базе. Нет - как раньше: в браузере и в папке `data`.

| Таблица | Что в ней |
|---|---|
| `players` | строка на игрока, у каждой из 33 игр своё поле: `nice_try`, `vnuchek`, `nutro`, `glazok`, `alibi`... |
| `duo_rooms`, `fourth_rooms` | комнаты игр на двоих: игра, сцена, всё состояние |
| `nice_try_scores` | общий рейтинг Nice Try |
| `worlds`, `heroes`, `two_souls_players` | «Две души» |

- Игры про базу не знают и пишут в `localStorage`. Скрипт `server/progress-client.js` сборка ставит первым в каждую страницу: он приносит сохранения до запуска игры и отправляет новые.
- Какие записи браузера чьи, перечислено в начале `server/progress.ts`. Настройки звука и графики остаются на устройстве.
- Игрока узнаём по cookie `igrok`. На другое устройство прогресс переносит личная ссылка внизу страницы выбора.
- Поле для новой игры появляется само при запуске, по списку `hub/src/games.ts`.

## Railway

Проект `minuta-do-vyhoda`: сервис `my-games` и база `Postgres`. Сборка `npm run build`, запуск `npm start`, проверка `/health`. Выкладка идёт сама после push в `main`.

- `DATABASE_URL` у `my-games` ссылается на базу: `${{Postgres.DATABASE_URL}}`. Без неё рейтинг, комнаты и миры стираются при каждой выкладке;
- `DEV_MODE=1` включает режим разработчика только в Nice Try. У остальных свои: `TWO_SOULS_DEV`, `DUO_DEV`, `FOURTH_DEV`.

## Переезд «Двух душ» со старого адреса

25.12.2026 старый сервис выключен, все 13 миров перенесены в общую базу. Игрока узнают по токену в браузере, а он остался на старом адресе. Чтобы игрок увидел свои миры, ему один раз нужна личная ссылка `https://АДРЕС/two-souls/#profile=ТОКЕН`. Токены по именам: `SELECT name, token, last_seen FROM two_souls_players`.
