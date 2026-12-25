import * as THREE from 'three'
import { expect, it } from 'vitest'
import { Game, noInput, S } from '../src/sim/game'
import { fits, floorY, N, pos, roofY } from '../src/sim/map'
import { rock } from '../src/view/cave'
it('где бы игрок ни стоял, глаза не упираются в камень', () => {
  const cells = new Map<string, number[][]>(), T = new THREE.Triangle(), q = new THREE.Vector3(), e = new THREE.Vector3(), nm = new THREE.Vector3(), g = new Game(1, 'walk'), inp = noInput(); g.p.wake = 0
  for (const m of rock()) for (let i = 0, p = m.pos; i < p.length; i += 9) { const k = `${Math.floor(p[i])} ${Math.floor(p[i + 2])}`; let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(p.slice(i, i + 9)) }
  const bad: string[] = []; let n = 0; for (let k = 0; k < N * N; k++) { const o = pos(k); if (!fits(o.x, o.z, S.R) || roofY(o.x, o.z) - floorY(o.x, o.z) <= 0.9) continue; n++; for (const c of [false, true]) { inp.crouch = c; g.p.x = o.x; g.p.z = o.z; for (let i = 0; i < 4; i++) g.step(0.12, inp); g.ev.length = 0; e.set(g.p.x, floorY(g.p.x, g.p.z) + g.p.eye, g.p.z); let d = 9, side = 1
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const t of cells.get(`${Math.floor(o.x) + a} ${Math.floor(o.z) + b}`) ?? []) { if (Math.abs(t[0] - e.x) > 0.8 || Math.abs(t[1] - e.y) > 0.8 || Math.abs(t[2] - e.z) > 0.8) continue; T.a.fromArray(t, 0); T.b.fromArray(t, 3); T.c.fromArray(t, 6); T.closestPointToPoint(e, q); const s = q.distanceTo(e); if (s < d) { d = s; T.getNormal(nm); side = nm.dot(q.copy(e).sub(T.a)) } }
    if (d < 0.055 || (side < -0.02 && d < 0.3)) bad.push(`${o.x} ${o.z} глаз ${g.p.eye.toFixed(2)} свод ${(roofY(o.x, o.z) - floorY(o.x, o.z)).toFixed(2)} зазор ${d.toFixed(2)} ${side.toFixed(2)}`) } }
  expect(n).toBeGreaterThan(15000); expect(bad.length, bad.slice(0, 8).join('\n')).toBe(0)
})
