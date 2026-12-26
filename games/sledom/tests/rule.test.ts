import { expect, it } from 'vitest'
import { Game } from '../src/sim/game'
import { floorY, JOBS } from '../src/sim/map'
import { Bot, game } from './bot'
const out = (b: Bot) => { b.goto(44.25, 54.5); expect(b.g.out).toBe(true) }
it('идёшь: отставание прежнее, бежишь: растёт до потолка, стоишь: тает', () => {
  const b = new Bot(game(3), true, false), g = b.g; out(b); b.goto(39, 58.5); const a = g.gap; b.goto(34, 64); expect(Math.abs(g.gap - a)).toBeLessThan(1.5); b.halt(); b.tick(600); expect(a - g.gap).toBeGreaterThan(8); expect(a - g.gap).toBeLessThan(10.5); const s = g.gap; b.dash = true; b.goto(45.5, 74); b.goto(50, 82); expect(g.gap).toBeGreaterThan(s + 2.5); expect(g.gap).toBeLessThanOrEqual(g.cap + 0.1)
})
it('оно повторяет путь, выходит от койки и хлопает теми же дверями', () => {
  const b = new Bot(game(3), true, false), g = b.g; out(b); const pts: [number, number][] = []; for (const [x, z] of [[39, 58.5], [34, 64.25], [39.25, 69], [45.5, 74], [50, 82], [60, 84], [79, 80], [87, 74.5], [79, 66], [70, 60]] as [number, number][]) { pts.push([g.p.x, g.p.z]); b.goto(x, z) } b.dash = false; b.log = []
  for (let k = 0; !g.tail.on && k < 40; k++) b.goto(...(k % 2 ? [87, 74.5] : [70, 60]) as [number, number], 0.35, 200, () => g.tail.on); expect(Math.hypot(g.tail.x - 42.75, g.tail.z - 49.75)).toBeLessThan(3)
  const near = pts.map(() => 99); b.smart = false; for (let i = 0; i < 60 * 60 && !g.caught; i++) { b.tick(); pts.forEach((q, k) => { near[k] = Math.min(near[k], Math.hypot(g.tail.x - q[0], g.tail.z - q[1])) }) } expect(near.filter(d => d < 0.8).length).toBeGreaterThan(5); expect(b.log.filter(l => l === 'sfx slam').length).toBeGreaterThan(0)
})
it('свежий след под ногой срезает петлю, пройденный - нет', () => {
  const b = new Bot(game(3), false, false), g = b.g; out(b); b.goto(39, 58.5); b.goto(34, 64.25); const a = g.gap; b.goto(39, 58.5); b.goto(44.25, 54.5); expect(a - g.gap).toBeGreaterThan(5); expect(b.log.some(l => l.startsWith('cross')) || a - g.gap < 8).toBe(true)
})
it('засов держит пятнадцать секунд и ломается, доска возвращается', () => {
  const b = new Bot(game(3), true, false), g = b.g; out(b); b.goto(58, 57.25, 1); b.goto(60, 57.25); const l = g.things.find(q => q.kind === 'bolt' && q.id === 'diesW')!; for (let i = 0; i < 200 && g.doors.diesW.open; i++) b.tick(); expect(b.near('diesW', 'bolt', l)).toBe(true); const a = g.gap; g.act(); b.tick(); expect(g.gap - a).toBeGreaterThan(14); expect(g.waits.length).toBe(1)
  b.goto(67, 57.25); b.goto(79, 66); while (g.waits.length && !g.caught) b.goto(...(b.t % 2 ? [87, 74.5] : [79, 80]) as [number, number]); if (!g.caught) expect(g.broken.has('diesW')).toBe(true)
  const c = new Bot(game(4)), h = c.g; out(c); c.goto(44.25, 41.5); c.goto(92, 30); c.goto(107, 30); expect(c.near('plank', 'plank', h.things.filter(q => q.id === 'plank')[1])).toBe(true); c.inp.use = true; for (let i = 0; i < 240 && h.plank.off; i++) c.tick(); c.inp.use = false; expect(h.plank.off).toBe(false); expect(h.waits.some(w => w.id === 'plank')).toBe(true); expect(h.free.path(107, 30, 92, 30)).not.toBeNull()
})
it('стоять на месте в снегу смертельно: поимка, койка, дела целы', () => {
  const b = new Bot(game(5), false, false), g = b.g; b.work('diesel'); expect(g.done.has('diesel')).toBe(true); b.goto(51, 55.6); b.halt(); for (let i = 0; i < 60 * 200 && !b.catches; i++) b.tick(); expect(b.catches).toBe(1); b.tick(200); expect(g.lives).toBe(2); expect(Math.hypot(g.p.x - 42.75, g.p.z - 49.75)).toBeLessThan(0.1); expect(g.done.has('diesel')).toBe(true); expect(g.cap).toBeLessThan(g.T.gap[0])
})
it('сохранение: ночь, дела, вещи и жизни возвращаются', () => { const b = new Bot(game(6)), g = b.g; b.night(); expect(g.night).toBe(2); b.take('can'); const s = JSON.parse(JSON.stringify(g.save())), n = new Game(0, 'norm', s); expect(n.save()).toEqual(s); expect(n.where).toEqual(g.where); expect(n.look()).toBeDefined(); const c = new Bot(n); c.night(); expect(n.night).toBe(3) })
it('после срока оно торопится', () => { const g = game(7); g.out = true; g.nt = g.T.limit[0]; const a = g.cap; g.nt += 60; expect(a - g.cap).toBeCloseTo(20, 0) })
void floorY; void JOBS
