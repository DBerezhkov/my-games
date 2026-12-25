import { expect, it } from 'vitest'
import { cell, CAGE, CLAY, fits, floorY, FIRE, free, HOLE, HOOK, KOSTYA, notes, path, POOL, POST, rooms, roofY, snap, spots, tunnels, wallAt, wet } from '../src/sim/map'
it('всё связано, всё достаётся, в ходах хватает места', () => {
  const s = snap(HOOK.x, HOOK.z + 1.5); expect(s).toBeGreaterThan(0); const bad: string[] = []
  for (const r of rooms) { const p = path(s, snap(r.x, r.z)); if (!p) bad.push('зал ' + r.id) }
  for (const [n, l] of [['вещь', spots], ['записка', notes], ['место', [CAGE, CLAY, HOLE, POOL, KOSTYA, FIRE, POST]]] as [string, { x: number; z: number }[]][]) l.forEach((q, i) => { const k = snap(q.x, q.z, 10); if (k < 0 || !path(s, k)) bad.push(`${n} ${i}`); else { const c = { x: (k % 256 + 0.5) / 4, z: (Math.floor(k / 256) + 0.5) / 4 }; if (Math.hypot(c.x - q.x, c.z - q.z) > 1.7) bad.push(`${n} ${i} далеко ${Math.hypot(c.x - q.x, c.z - q.z).toFixed(1)}`) } })
  for (const [a, b] of tunnels) { const A = rooms.find(r => r.id === a)!, B = rooms.find(r => r.id === b)!, p = path(snap(A.x, A.z), snap(B.x, B.z)); if (!p) bad.push(`ход ${a} ${b}`) }
  expect(bad).toEqual([])
})
it('печать плана', () => { let s = ''; for (let j = 0; j < 128; j += 2) { let l = ''; for (let i = 0; i < 128; i++) { const x = (i + 0.5) / 2, z = (j + 0.5) / 2; l += wallAt(x, z) < 0 ? ' ' : !free[cell(x, z)] ? ':' : wet(x, z) ? '~' : roofY(x, z) - floorY(x, z) < 1.7 ? ',' : '.' } s += l.trimEnd() + '\n' } if (process.env.V) console.log(s); expect(fits(28, 31, 0.3)).toBe(true) })
