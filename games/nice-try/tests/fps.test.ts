import { expect, it } from 'vitest'
import { Core } from '../src/core/core'
import { Level } from '../src/core/level'
import { ROOM_DEFS, ROOMS } from '../src/rooms'
import { Bot } from './bot'
import { run, toExit } from './lang'
/** как в игре: кадр приходит 30, 60 или 144 раза в секунду, нажатие держится весь кадр, физика идёт шагами по 1/120 */
const pass = (n: number, fps: number, script?: string) => {
  const b = new Bot('01.1'); b.core = new Core(ROOMS); b.core.save.open = 200; b.core.onDeath = w => b.deaths.push(w); let out = false; b.core.onPass = () => { out = true }; b.core.load(n); b.inp.yaw = 0
  const g = (function* () { if (script !== undefined) yield* run(b, script); else for (const s of ROOM_DEFS[n - 1].steps) yield* run(b, s[1]); yield* run(b, toExit(b)); yield* b.wait(0.5) })(); let acc = 0
  let tap = false, seen = false
  for (let k = 0; k < 60 * fps && !out && !b.deaths.length; k++) { // клавиша, нажатая между кадрами, видна игре в следующем кадре
    const held = { ...b.inp, jump: b.inp.jump || tap }; tap = false; acc += 1 / fps
    while (acc >= Level.DT && !out && !b.deaths.length) { acc -= Level.DT; if (g.next().done) return { out, b }; if (b.inp.jump && !seen) tap = true; seen = b.inp.jump; b.core.tick(held) }
  }
  return { out, b }
}
for (const n of [1, 2, 3, 13]) for (const fps of [30, 60, 144]) it(`комната ${n} проходится при ${fps} кадрах без бессмертия`, () => { const { out, b } = pass(n, fps); expect(b.deaths).toEqual([]); expect(out).toBe(true); expect(b.core.cheat).toBe(false) })
it('комнаты 1-3: новичка, который просто идёт вперёд, ловит первая задуманная ловушка', () => { expect([1, 2, 3].map(n => pass(n, 60, '').b.deaths[0])).toEqual(['Пол тоже умеет уходить.', 'Чёрное тоже врёт, но позже.', 'Мостик был для красоты.']) })
it('прыжок комнаты 1: запас на разбег не меньше полутора метров на экране даже при 30 кадрах', () => { const ok = [1.8, 2, 2.2, 2.4, 2.6, 2.8, 3].filter(f => pass(1, 30, `r 0 ${f};J 0 6`).out); expect(ok.length).toBeGreaterThanOrEqual(5) })
