import { expect, it } from 'vitest'
import { hyp } from '../../../shared/horror/world'
import { cell, Floe, IN, local, N, PLANK, WATER } from '../src/sim/map'
import { Game } from '../src/sim/game'
const from = (f: Floe) => local(f.tents[0], 0.75, -0.2)
it('сорок льдин: восемь палаток, дорога ко всему, снега и чистого льда хватает', () => {
  const seen = new Set<string>(); for (let s = 0; s < 40; s++) { const f = new Floe(s), a = from(f); expect(f.tents.length).toBe(8); for (const g of f.goals()) expect(f.w.path(a.x, a.z, g.x, g.z), `зерно ${s}`).not.toBeNull(); const land = f.kind.filter(k => k !== WATER).length, snow = f.snow.reduce((p, q) => p + q, 0); expect(land).toBeGreaterThan(4200); expect(snow / land).toBeGreaterThan(0.35); expect(snow / land).toBeLessThan(0.72); expect(f.flags.length).toBeGreaterThan(7); expect(hyp(f.exit.x - a.x, f.exit.z - a.z)).toBeGreaterThan(35); for (const t of f.tents) for (const p of [IN.man, IN.hole, IN.stove, IN.box]) { const q = local(t, p[0], p[1]); expect(f.home[cell(q.x, q.z)]).toBe(1) } seen.add(f.tents.map(t => `${t.x},${t.z}`).join()) } expect(seen.size).toBe(40)
}, 60000)
it('двести ударов подряд: дорога остаётся всегда', () => {
  for (let s = 0; s < 4; s++) { const f = new Floe(s), a = from(f); let q = s * 17 + 3; const r = () => { q = (q * 1103515245 + 12345) % 2147483648; return q / 2147483648 }; for (let i = 0; i < 200; i++) { f.smash(8 + r() * 80, 8 + r() * 80, 2.3, () => r() < 0.5); f.keep(a) } let n = 0; for (const g of f.goals()) if (f.w.path(a.x, a.z, g.x, g.z)) n++; expect(n, `зерно ${s}`).toBe(f.goals().length); for (const t of f.tents) expect(f.at(t.x, t.z)).not.toBe(WATER) }
}, 60000)
it('вещи по палаткам: каждая нужная ровно одна, у каждой партии свои места', () => {
  const where = new Set<number>(); for (let s = 0; s < 30; s++) { const g = new Game(s, 'norm'); for (const i of ['battery', 'pistol', 'shells', 'canister', 'bur', 'knife', 'bucket', 'kit', 'vest']) expect(g.boxes.filter(b => b.item === i).length, i).toBe(1); where.add(g.boxes.find(b => b.item === 'battery')!.tent) } expect(where.size).toBe(5); expect(N * N).toBe(new Floe(1).kind.length); expect(PLANK).toBe(4)
}, 60000)
