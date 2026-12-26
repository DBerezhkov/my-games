# Общая основа хорроров от первого лица

Игра пишет только своё: правило, карту, врага, вещи, тексты. Меню, две сложности, пауза, записки, настройки, концовки, сохранение, мышь, клавиши, касания, субтитры - здесь.

| Файл | Что даёт |
|---|---|
| `play.ts` | договор `GameLike`, события `Ev`, `Walker` (ходьба, бег, силы), `aim()` (что под прицелом) |
| `world.ts` | `World` (стены-прямоугольники, `slide`, `sight`, `path` с надбавкой за клетку), `Mover` (враг ходит сам), `Rng` |
| `shell.ts` | `run(spec)`: вся оболочка, `Spec` описывает игру |
| `stage.ts` | `Stage`: сцена, фонарь, материалы, `box`/`quad`/`place`, запечённый свет ламп, `make()` для подвижного |
| `figure.ts` | `Figure`: человекоподобная фигура с суставами из вещей things.bin, позы, `grab()` для поимки |
| `audio.ts`, `touch.ts`, `style.css` | звук, касания, вид. Цвета игра меняет переменными `:root` в своём css |
| `look.ts` | кадры без браузера |
| `testkit.ts` | проверка всей оболочки в happy-dom |

Рабочий пример на полстраницы: `tests/horror.test.ts` в корне проекта.

Правила: `src/sim/*` не знает о three.js и браузере, всё случайное через `Rng` с зерном, шаг 1/60 с. Ось y вверх, перёд игрока при yaw = 0 смотрит на -z, `Mover.yaw` и фигуры смотрят на +z. Мир начинается в (0, 0). Ключи localStorage начинаются с имени игры (`key` в Spec).

`Stage.bakeAll` один раз считает свет всех `lamps` с тенями от стен `World`. Всё, что потом гаснет или двигается, делайте лампами three.js (не больше трёх в кадре) или материалом `glow`.

Кадры: `cd games/<игра> && LOOK_OUT=/путь.png npx vite-node tools/look.ts`

```ts
import { fake, shoot, stock } from '../../../shared/horror/look'
const gl = fake(), v = new View({} as never, gl) // View создаёт Stage и передаёт ему gl
await stock(v.stage); await v.build(async () => {}, () => {}); const g = new Game(1, 'norm'); v.start(g)
await shoot(v.stage, [() => { g.p.x = 5; g.p.yaw = 1; for (let i = 0; i < 20; i++) v.frame(g, 0.1, 0) }], process.env.LOOK_OUT!)
```

Звуки: `tools/sndkit.py`, голоса: `tools/voicekit.py`, вещи: `tools/kit3d.py`, рисунки: `tools/draw.py` и `tools/tex.py`.
