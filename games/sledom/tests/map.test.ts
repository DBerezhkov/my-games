import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { readThings } from '../../../shared/things'
import { Game } from '../src/sim/game'
import { DOORS, doorAt, floorY, HOUSES, JOBS, NOTES_AT, PLANK, SLOTS, snowY, TREES } from '../src/sim/map'
import { NOTES } from '../src/sim/text'
import { TEX } from '../src/view/scene'
it('до каждого дела, вещи и записки можно дойти и дотянуться', () => {
  const g = new Game(1, 'norm'); for (const [id, q] of [...Object.entries(JOBS), ...Object.entries(SLOTS), ...NOTES_AT.map((n, i) => ['n' + i, n] as const), ...PLANK.map((n, i) => ['p' + i, n] as const)]) { let ok = false; for (let a = 0; a < 16 && !ok; a++) { const x = q.x + Math.cos(a / 16 * 6.283) * 1.05, z = q.z + Math.sin(a / 16 * 6.283) * 1.05; ok = g.w.fits(x, z, 0.3) && g.w.sight(x, z, q.x, q.z, 1) && !!g.free.path(42.75, 49.75, x, z) } expect(ok, id).toBe(true) }
  expect(NOTES_AT.length).toBe(NOTES.length); expect(TREES.length).toBeGreaterThan(400); for (const t of TREES) expect(HOUSES.some(h => t.x > h.x0 - 1 && t.x < h.x1 + 1 && t.z > h.z0 - 1 && t.z < h.z1 + 1)).toBe(false)
})
it('двери: закрытая держит, открытая пускает; снег под ногой там, где нарисован', () => { const g = new Game(1, 'norm'); for (const id of DOORS) { const q = doorAt(id), s = q.flat ? [0, 0.8] : [0.8, 0]; const o = { x: q.x - s[0], z: q.z - s[1] }; g.w.slide(o, s[0] * 2, s[1] * 2, 0.26); expect(Math.hypot(o.x - q.x - s[0], o.z - q.z - s[1]), id).toBeGreaterThan(0.8); g.doors[id].wall.off = true; g.w.slide(o, s[0] * 2, s[1] * 2, 0.26); expect(Math.hypot(o.x - q.x, o.z - q.z), id).toBeGreaterThan(0.3); expect((o.x - q.x) * s[0] + (o.z - q.z) * s[1]).toBeGreaterThan(0) } expect(Math.abs(snowY(30, 30) - snowY(30.01, 30))).toBeLessThan(0.05); expect(floorY(99.5, 30)).toBeGreaterThan(0); expect(floorY(94, 74.5)).toBeLessThan(-0.7) })
it('у каждого материала вещей и каждого имени есть свой рисунок', () => { const lib = readThings(new Uint8Array(readFileSync('public/things.bin')).buffer), have = new Set(readdirSync('public/tex').map(f => f.replace('.webp', ''))), draw = JSON.parse(readFileSync('tools/draw.json', 'utf8')), items = [...Object.keys(draw.items), ...Object.keys(draw.from)]; for (const [n, l] of lib) for (const q of l) { const m = q.m.replace('!', ''); if (m !== 'glow') { expect(have.has(m), `${n}: ${m}`).toBe(true); expect(TEX).toContain(m) } } for (const t of TEX) { expect(have.has(t), t).toBe(true); expect(items).toContain(t) } for (const n of NOTES) if (n.img) expect(existsSync('public/' + n.img)).toBe(true) })
