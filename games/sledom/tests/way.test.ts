import { expect, it } from 'vitest'
import { Bot, game } from './bot'
/** играем до нужной концовки настоящими нажатиями, пробуя зёрна по очереди */
const until = (f: (b: Bot) => string | null, end: string) => { const got: (string | null)[] = []; for (let s = 1; s < 9; s++) { const b = new Bot(game(s * 31)), e = f(b); got.push(e); if (e === end) return b } throw new Error(`${end}: вышло ${got}`) }
it('борт: четыре ночи, три бочки, вертолёт', () => { const b = until(b => b.play(), 'bort'); expect(b.log.filter(l => l.startsWith('radio')).length).toBe(4); expect(b.g.done.has('fires')).toBe(true) }, 200000)
it('по реке: найти лыжи и уйти на юг в последнюю ночь', () => { const b = until(b => b.play('reka'), 'reka'); expect(b.g.have.has('ski')).toBe(true); expect(b.g.night).toBe(4) }, 200000)
it('передний: догнать того, чьи следы впереди', () => { until(b => { while (!b.off && b.g.night < 4) b.night(); b.chase(); return b.g.end }, 'front') }, 200000)
it('круг: пройти за ним след в след и вернуться в дом', () => { const b = until(b => { while (!b.off && b.g.night < 3) b.night(); b.ring(); return b.g.end }, 'krug'); expect(b.log).toContain('closed ') }, 200000)
it('звено: стоять и ждать', () => { const b = new Bot(game(9), false); while (!b.g.end && b.t < 60 * 1200) { if (!b.g.caught) b.goto(44.25, 56, 0.4, 20); b.halt(); b.tick(600) } expect(b.g.end).toBe('zveno'); expect(b.catches).toBe(3) }, 60000)
