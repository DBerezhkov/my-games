import { expect, it } from 'vitest'
import { Game } from '../src/sim/game'
import { ENDS } from '../src/sim/text'
import { Bot } from './bot'
/** первое зерно, на котором бот дошёл: концовка достижима обычной игрой */
function reach(end: string, play: (b: Bot, g: Game) => void, seeds = 12) { const l: string[] = []; for (let s = 1; s <= seeds; s++) { const g = new Game(s, 'norm'), b = new Bot(g); play(b, g); l.push(`${s}:${g.end}`); if (g.end === end) return g } throw new Error(`${end}: ${l.join(' ')}`) }
it('на крючке: рация, ракета, катер, леска цела', () => { const g = reach('hook', b => b.run()); expect(g.free).toBe(false); expect(g.called).toBe(true) })
it('сорвалось: своя леска перерезана', () => { const g = reach('free', (b, g) => { b.first(); b.radio(); b.search(['pistol', 'shells']); b.box('knife'); for (let k = 0; k < 5 && !g.free && !g.end; k++) b.cut(0); b.leave() }); expect(g.free).toBe(true) })
it('живец: снегоход утоплен вместе с тем, что внизу', () => { const g = reach('kill', b => { b.first(); b.sink() }, 24); expect(g.dead).toBe(true) })
it('клёв: сесть к своей удочке', () => { const g = reach('rod', (b, g) => { b.first(); b.ask(1); const i = [3, 4, 5, 6, 7].sort((p, q) => Math.hypot(g.m.tents[p].x - g.p.x, g.m.tents[p].z - g.p.z) - Math.hypot(g.m.tents[q].x - g.p.x, g.m.tents[q].z - g.p.z))[0]; b.ask(i); b.use(b.tentAt(0, 0, -0.35), 0.5, /остаться/, b.tentAt(0, 0, 0.6)) }); expect(g.talk[1]).toBeGreaterThan(0) })
it('подо льдом: бежать с фонарём по чистому', () => { const g = new Game(3, 'hard'); new Bot(g, false).run(); expect(g.end).toBe('under') })
it('у каждой концовки есть текст', () => { expect(Object.keys(ENDS).sort()).toEqual(['free', 'hook', 'kill', 'rod', 'under']) })
