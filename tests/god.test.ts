import { expect, it } from 'vitest'
import { Core } from '../src/core/core'
import { ROOM_DEFS, ROOMS } from '../src/rooms'
import { Bot } from './bot'
const [part, of] = (process.env.PART ?? '0/1').split('/').map(Number)
const start = (n: number) => { const b = new Bot('01.1'), seen = new Set<string>(), dead: string[] = [], pass: boolean[] = []; b.core = new Core(ROOMS); b.core.save.open = 200; b.core.god = true; b.core.onDeath = w => dead.push(w); b.core.onSpared = w => seen.add(w); b.core.onPass = () => pass.push(b.core.cheat); b.core.load(n); b.inp.yaw = 0; return { b, seen, dead, pass } }
it('бессмертие: стоящего ничто не двигает, не роняет и не убивает, ловушки при этом срабатывают', () => {
  const bad: string[] = []; let sprung = 0
  ROOM_DEFS.forEach((d, i) => {
    if (i % of !== part) return
    const { b, seen, dead } = start(i + 1), p = b.p, L = d.o.L ?? 14
    for (let f = 1; f < L; f += 1.5) { p.pos.set(0, 0, 0).setZ(-f); p.vel.set(0, 0, 0); p.ground = null; for (let t = 0; t < 180; t++) b.core.tick(b.inp); if (b.core.level.def.n !== i + 1) break; if (Math.abs(p.pos.y) > 1e-6 && !p.ground) bad.push(`${i + 1} f ${f}: высота ${p.pos.y}`); if (Math.hypot(p.pos.x, p.pos.z + f) > 0.8) bad.push(`${i + 1} f ${f}: сдвинуло до ${p.pos.x.toFixed(2)} ${(-p.pos.z).toFixed(2)}`) }
    if (dead.length) bad.push(`${i + 1}: умер`); sprung += seen.size
  }); console.log('сработало ловушек', sprung); expect(bad).toEqual([]); expect(sprung).toBeGreaterThan(200 / of)
}, 300000)
it('бессмертие: идёт над ямой, прыгает в воздухе, проход помечен', () => {
  if (part) return
  const { b, dead, pass } = start(10), L = b.core.level; b.p.pos.set(0, 0, -7); b.inp.mf = 1; for (let i = 0; i < 60; i++) b.core.tick(b.inp); expect(b.p.pos.y).toBe(0); expect(b.f).toBeGreaterThan(8)
  b.inp.mf = 0; for (let k = 0; k < 3; k++) { b.inp.jump = true; b.core.tick(b.inp); b.inp.jump = false; for (let i = 0; i < 25; i++) b.core.tick(b.inp) } expect(b.p.pos.y).toBeGreaterThan(2)
  for (let i = 0; i < 300; i++) b.core.tick(b.inp); expect(b.p.pos.y).toBe(0)
  const e = L.def.end; b.p.pos.set((e[0] + e[1]) / 2, e[4], -(e[2] + e[3]) / 2); b.core.tick(b.inp); expect(pass).toEqual([true]); expect(b.core.cheat).toBe(false); expect(dead).toEqual([])
})
