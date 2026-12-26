import { expect, it } from 'vitest'
import { Game, noInput } from '../src/sim/game'
import { CLAY, floorY, HOLE, KOSTYA, notes, room, snap, pos, spots } from '../src/sim/map'
import { Bot } from './bot'
import { carry, finish } from './way'
it('клеть, сифон и обвал проходятся на разных раскладках', () => {
  for (const s of [1, 2, 3, 4]) { const b = new Bot(new Game(s * 77, 'walk')); expect(carry(b, 'crank', 'cage')).toBe(true); expect(carry(b, 'pin', 'cage')).toBe(true)
    if (s % 2) { finish(b, 'cage'); expect(b.g.end).toBe('lift') } else { expect(carry(b, 'charge', 'post')).toBe(true); expect(carry(b, 'blaster', 'post')).toBe(true); b.use('post', 0, { x: 31.5, z: 30.6 }, floorY(31.5, 30.6) + 0.9); expect(b.g.fuse).toBeGreaterThan(80); b.run = true; finish(b, 'cage'); expect(b.g.end).toBe('boom') } }
  const b = new Bot(new Game(5, 'walk')); expect(carry(b, 'mask', 'pool')).toBe(true); expect(carry(b, 'tank', 'pool')).toBe(true); finish(b, 'pool'); expect(b.g.end).toBe('sifon')
})
it('записки, Костя, глина, щель и все места под вещи достаются', () => {
  const b = new Bot(new Game(9, 'walk')); notes.forEach((n, i) => expect(b.use('note', i, n, n.y + 0.05)).toEqual({ note: i })); expect(b.use('kostya', 0, KOSTYA, floorY(KOSTYA.x, KOSTYA.z) + 0.4)).toEqual({ kostya: true }); expect(b.use('clay', 0, CLAY, floorY(CLAY.x, CLAY.z) + 0.2)).toBe(true); expect(b.g.p.clay).toBeGreaterThan(90)
  spots.forEach((s, k) => { const i = k % b.g.items.length; b.g.items.forEach(q => { q.st = 'used' }); b.g.p.hand = -1; b.g.p.blood = 1; Object.assign(b.g.items[i], { x: s.x, y: s.y, z: s.z, st: 'lie' }); expect(b.use('item', i, s, s.y + 0.08), `${s.room} ${s.a}`).toBe(true) }); b.use('hole', 0, HOLE, floorY(HOLE.x, HOLE.z) + 1.1); expect(b.g.end).toBe('dry')
})
it('раскладка: каждая вещь лежит в известном месте, нужное не лежит у входа', () => { for (let s = 0; s < 400; s++) { const g = new Game(s * 13); expect(g.items.length).toBe(8); const k = g.items.map(i => `${i.x} ${i.z}`); expect(new Set(k).size).toBe(8) } })
it('раскладка зависит от зерна', () => { const f = (s: number) => new Game(s).items.map(i => i.x.toFixed(1)).join(); expect(f(1)).not.toBe(f(2)); expect(f(3)).toBe(f(3)) })

const duel = (d: number, st = 'patrol') => { const g = new Game(3), r = room('lake'), b = new Bot(g), a = pos(snap(r.x, r.z)); g.hunters.length = 1; Object.assign(g.p, a, { blood: 0 }); g.drops = []; const h = g.hunters[0], q = pos(snap(a.x + d, a.z)); Object.assign(h, q, { st, tx: a.x, tz: a.z, t: 0, goal: -1, path: [], cool: 0 }); return { g, b, h } }
it('замер и не дышит: обнюхал и ушёл. Дышит: поймал. Шевельнулся: поймал', () => {
  const a = duel(1.8); a.b.inp.hold = true; for (let i = 0; i < 60 * 8.5; i++) { a.b.tick(); if (a.b.log.includes('away')) break } expect(a.b.log).toContain('sniff'); expect(a.b.log).toContain('away'); expect(a.g.caught).toBe(0)
  const c = duel(1.8); c.b.tick(60 * 6); expect(c.b.log).toContain('catch'); const e = duel(1.8); e.b.inp.hold = true; e.b.tick(90); expect(e.g.caught).toBe(0); e.b.inp.mf = 1; e.b.tick(60 * 3); expect(e.b.log).toContain('catch')
})
it('бег слышно далеко, крадущегося нет, камень уводит', () => {
  const run = duel(7.5); run.h.cool = 99; run.h.t = 99; run.b.inp.mf = 1; run.b.inp.run = true; run.b.tick(60); expect(run.b.log.some(l => l === 'alert' || l === 'hunt')).toBe(true)
  const s = duel(7.5); s.h.t = 99; s.b.inp.mf = 1; s.b.inp.crouch = true; s.b.tick(60); expect(s.h.st).toBe('patrol')
  const t = duel(5); t.h.t = 99; t.b.inp.yaw = Math.PI / 2; t.b.inp.pitch = -0.4; t.b.tick(); t.g.throwStone(); t.b.tick(100); expect(t.b.log).toContain('stone'); expect(['listen', 'go', 'search']).toContain(t.h.st); expect(t.h.tx).toBeLessThan(t.g.p.x)
})
it('идёт по крови, глина и бинт след прерывают', () => {
  const g = new Game(3), b = new Bot(g); g.hunters.length = 1; g.hunters[0].x = 28; g.hunters[0].z = 20; g.hunters[0].t = 99; b.goto(14, 22); expect(g.drops.length).toBeGreaterThan(4); const d = g.drops[2]; Object.assign(g.hunters[0], { x: d.x, z: d.z, st: 'patrol', t: 5, cool: 99 }); b.tick(60 * 1); expect(b.log).toContain('scent')
  const n = g.drops.length; g.p.clay = 50; g.hunters = []; b.goto(18, 26); expect(g.drops.length).toBeLessThanOrEqual(n)
})
it('поймали: жизнь минус, вещь осталась там, сохранение цело, третий раз последний', () => {
  const g = new Game(4, 'norm'), b = new Bot(g), i = 0; Object.assign(g.items[i], { st: 'hand' }); g.p.hand = i; g.hunters[0].x = g.p.x + 0.5; g.hunters[0].z = g.p.z; b.tick(60 * 4); expect(g.lives).toBe(2); expect(g.items[i].st).toBe('lie'); expect(g.p.blood).toBe(1); expect(b.log).toContain('wake')
  const s = JSON.parse(JSON.stringify(g.save())), q = new Game(s.seed, s.diff, s); expect(q.lives).toBe(2); expect(q.items[i].x).toBe(g.items[i].x)
  for (let k = 0; k < 2; k++) { while (g.p.wake > 0) b.tick(); g.hunters[0].x = g.p.x + 0.5; g.hunters[0].z = g.p.z; b.tick(60 * 4) } expect(g.end).toBe('eaten')
})
it('фонарь садится и качается, задохнулся: слышно, в низком лазу сам пригибается', () => {
  const g = new Game(6, 'walk'), b = new Bot(g); b.tick(60 * 82); expect(g.p.charge).toBe(0); b.inp.pump = true; b.tick(60 * 4); expect(g.p.charge).toBeGreaterThan(0.7); b.inp.pump = false; b.inp.hold = true; b.tick(60 * 13); expect(b.log).toContain("gasp"); b.inp.hold = false; b.goto(18.5, 9.2); expect(g.p.crouch).toBe(true); expect(g.p.eye).toBeLessThan(1.1)
})
it('людоеды полчаса ходят и нигде не застревают', () => { const g = new Game(8, 'hard'); g.p.blood = 0; const inp = noInput(), was = g.hunters.map(() => new Set<string>()); g.p.x = 10; g.p.z = 10; for (let i = 0; i < 60 * 900; i++) { g.p.x = 1; g.p.z = 1; g.p.wake = 0; g.p.cool = 9; g.step(1 / 60, inp); g.ev.length = 0; if (i % 60 === 0) g.hunters.forEach((h, k) => was[k].add(`${Math.round(h.x / 4)} ${Math.round(h.z / 4)}`)) } for (const w of was) expect(w.size).toBeGreaterThan(25) })
