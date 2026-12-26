import { expect, it } from 'vitest'
import { Game, noInput } from '../src/sim/game'
import { cell, fits, floorY, free, POOL, pos, SLEEP, snap, spots, WATER, wet } from '../src/sim/map'
const DT = 1 / 60, HALL = pos(snap(33, 33, 10))
/** игрок в Котле, людоед в двух шагах и ещё не чует */
function near(d = 1.5) { const g = new Game(3); g.hunters.length = 1; g.p.wake = 0; g.p.blood = 0; g.p.x = HALL.x; g.p.z = HALL.z; const h = g.hunters[0]; for (let a = 0; a < 6.3; a += 0.3) { h.x = HALL.x + Math.sin(a) * d; h.z = HALL.z + Math.cos(a) * d; if (fits(h.x, h.z, 0.3) && free[cell(h.x, h.z)]) break } h.st = 'patrol'; h.t = 5; return { g, h } }
const run = (g: Game, s: number, inp = noInput(), each?: () => void) => { for (let i = 0; i < s / DT && !g.end; i++) { g.step(DT, inp); each?.() } }
it('подошёл вплотную: есть миг замереть, и замерший цел', () => { const { g } = near(), inp = noInput(); run(g, 0.5, inp); expect(g.hunters[0].st).toBe('sniff'); expect(g.caught).toBe(0); inp.hold = true; run(g, 6, inp); expect(g.caught).toBe(0); expect(g.ev.some(e => e.t === 'away')).toBe(true) })
it('не замер: схватил', () => { const { g } = near(); run(g, 3); expect(g.caught).toBeGreaterThan(0) })
it('пробел работает и после бега, звук вдоха один', () => { const { g } = near(), inp = noInput(); g.p.tired = true; g.p.run = 0; inp.hold = true; run(g, 5, inp); expect(g.caught).toBe(0); expect(g.ev.filter(e => e.t === 'hold').length).toBe(1) })
it('камень уводит от лица', () => { const { g, h } = near(), inp = noInput(); inp.hold = true; run(g, 1.2, inp); expect(h.st).toBe('sniff'); g.noise(HALL.x + 5, HALL.z, 12, false); run(g, 0.5, inp); expect(h.st).not.toBe('sniff'); expect(g.caught).toBe(0) })
it('вещи в воде видно: лежат у поверхности', () => { let n = 0; for (let s = 0; s < 80; s++) for (const i of new Game(s).items) { if (wet(i.x, i.z)) { n++; expect(i.y).toBeGreaterThan(WATER + 0.02) } if (Math.hypot(i.x - POOL.x, i.z - POOL.z) < 1.15) expect(i.y - 0.02).toBeGreaterThan(floorY(i.x, i.z) + 0.07) } expect(n).toBeGreaterThan(0); expect(spots.some(s => wet(s.x, s.z))).toBe(true) })
it('бинт не тратится впустую', () => { const g = new Game(1, 'walk'); g.p.wake = 0; g.p.blood = 0; const b = g.items.find(i => i.id === 'bandage')!, q = pos(snap(b.x, b.z, 8)); g.p.x = q.x; g.p.z = q.z; run(g, 0.3); g.p.yaw = Math.atan2(-(b.x - q.x), -(b.z - q.z)); g.p.pitch = -1.2; for (let k = -1.4; k < 0; k += 0.1) { g.p.pitch = k; g.act() } expect(b.st).toBe('lie') })
it('вышел во время поимки: поимка засчитана', () => { const { g } = near(), n = g.lives; run(g, 3); expect(g.caught).toBeGreaterThan(0); expect(g.save().lives).toBe(n - 1) })
it('спящие предупреждают один раз', () => { const g = new Game(2); g.p.wake = 0; g.noise(SLEEP[0].x + 1, SLEEP[0].z, 6); expect(g.ev.some(e => e.t === 'msg' && /крадучись/.test(e.s!))).toBe(true) })
