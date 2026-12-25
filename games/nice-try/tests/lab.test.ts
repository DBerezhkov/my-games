import { expect, it } from 'vitest'
import { Core } from '../src/core/core'
import { LAB, LAB_DEFS } from '../src/rooms/lab'
import { Bot } from './bot'
import { playRoom, run, toExit } from './lang'
const go = (n: number, src: string) => playRoom(LAB, n, function* (b) { yield* run(b, src); yield* run(b, toExit(b)); yield* b.wait(0.5) }, 40)
it('пробные сцены проходятся верным путём, новичок гибнет', () => {
  for (const n of [1, 3, 4]) { const q = go(n, LAB_DEFS[n - 1]!.steps[0][1]); expect([n, q.b.deaths, q.err, q.out]).toEqual([n, [], '', true]) }
  expect(go(4, 'g -1 3;g -1 8').b.deaths[0]).toBe('Кнопка была нарисована.')
})
it('коробка: складывается ровно по видимым стенам, цел только след на полу', () => {
  const at = (x: number, f: number) => go(1, `g ${x} ${f};w 3.2`).b.deaths[0] ?? 'жив'
  expect(at(-1.3, 5.75)).toBe('жив'); expect([at(-1.5, 5.6), at(-1.1, 5.9)]).toEqual(['жив', 'жив']); for (const [x, f] of [[1, 5.75], [-1.3, 8], [-2.4, 5.75], [0, 5.75], [0, 10.5], [-1.3, 3.6]]) expect([x, f, at(x, f)]).toEqual([x, f, 'Коробка закрылась. Вместе с содержимым.'])
})
it('переворот: с вращением и без него игрок оказывается в той же точке второй комнаты', () => {
  for (const calm of [false, true]) {
    const b = new Bot('01.1'); b.core = new Core(LAB); b.core.save.open = 4; b.core.calm = calm; let turn: number[] = [], roll = 0, out = false; b.core.onTurn = (y, p) => { turn = [y, p]; b.inp.yaw = y; b.inp.pitch = p }; b.core.onPass = () => { out = true }; b.core.load(2)
    const g = (function* () { yield* run(b, 'g 0.2 6.9;G 0.2 9 0.2'); b.inp.pitch = 0.3; for (let i = 0; i < 300 && !turn.length; i++) { roll = Math.max(roll, b.core.view.roll); yield } yield* b.wait(0.6); yield* run(b, 'g 20 11'); yield* run(b, toExit(b)); yield* b.wait(0.3) })()
    for (let i = 0; i < 4000 && !out; i++) { if (g.next().done) break; b.core.tick(b.inp) } expect(turn[1]).toBeCloseTo(-0.3); expect(roll > 3).toBe(!calm); expect(out).toBe(true)
  }
})
it('мама босса: сценку можно пропустить клавишей E', () => {
  const f = (skip: boolean) => { const b = new Bot('01.1'); b.core = new Core(LAB); b.core.load(3); let out = false, said = ''; b.core.onPass = () => { out = true }; b.core.onLine = k => { said = k }; b.inp.mf = 1; for (let i = 0; i < 6 * 120 && !out; i++) { b.inp.use = skip && i > 90 && i < 110; b.core.tick(b.inp) } return [out, said] }
  expect(f(true)).toEqual([true, '']); expect(f(false)).toEqual([false, 'mama'])
})
