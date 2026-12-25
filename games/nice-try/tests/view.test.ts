import * as THREE from 'three'
import { expect, it } from 'vitest'
import { Bot } from './bot'
import { HINTS } from '../src/levels/hints'
import { collide } from '../src/core/world'
it('показ улики не упирается в стену, камера стоит в пустоте', () => {
  const bad: string[] = []
  for (const id of Object.keys(HINTS)) {
    const b = new Bot(id); for (let i = 0; i < 60; i++) b.core.tick(b.inp)
    const [p, q] = HINTS[id].map(v => b.s.w(...v)), L = b.core.level
    const inside = L.bodies.some(o => o.solid && o.cols.some(c => c.on && !!collide(c, p.clone().setY(p.y - 0.05), 0.1, 0.08)))
    const near = p.clone().lerp(q, 0.9), c = L.blocker(p, near)
    if (inside) bad.push(id + ' камера в стене'); if (c) bad.push(`${id} закрыто бруском ${c.wc.toArray().map((v, i) => (v - b.s.w(0, 0, 0).toArray()[i]).toFixed(2))} половины ${c.h.toArray().map(v => v.toFixed(2))}`)
  }
  expect(bad).toEqual([])
})
it('тень 04.1 проецируется ровно на экран', () => {
  const b = new Bot('04.1'); b.p.pos.copy(b.s.w(0, 0, 14)); b.core.level.frames.forEach(f => f(0)); b.core.level.root.updateMatrixWorld(true)
  const pr = b.core.level.root.children.find(o => !o.matrixAutoUpdate)!, v = new THREE.Vector4(b.s.w(0, 1.8, 14).x, b.s.w(0, 1.8, 0).y, b.s.w(0, 0, 14).z, 1).applyMatrix4(pr.matrixWorld)
  expect(v.w).toBeGreaterThan(0); expect(v.x / v.w).toBeCloseTo(2.948, 2); expect(v.y / v.w).toBeCloseTo(0.35 + 1.45 * 5.91 / 2.95, 1); expect(-v.z / v.w).toBeCloseTo(19.5 - 5.5 * 5.91 / 2.95, 0)
})
it('в 08.3 оба отражения держатся в 15 градусах от взгляда в стык', () => {
  for (let f = 1; f < 15.5; f += 0.5) { const b = new Bot('08.3'); b.p.pos.copy(b.s.w(0, 0, f)); b.p.yaw = 0; b.p.pitch = 0; b.core.level.bodies.forEach(q => q.sync())
    for (const e of b.s.eyes) { e.update(0); expect(e.angle, `f=${f}`).toBeLessThan(15) } }
})
