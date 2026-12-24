import * as THREE from 'three'
import { expect, test } from 'vitest'
import { Core } from '../src/core/core'
import { STYLES } from '../src/rooms/styles'
import { Bot } from './bot'
test('зал стилей: все четыре стороны обходятся, никто не гибнет', () => {
  const b = new Bot('01.1'); b.core = new Core([STYLES]); b.core.onDeath = w => b.deaths.push(w); b.core.load(1)
  const L = b.core.level; expect(L.lamps.length).toBeLessThanOrEqual(9)
  let spots = 0; L.root.traverse(o => { if ((o as THREE.SpotLight).isSpotLight) spots++; const g = (o as THREE.Mesh).geometry; if (g) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) throw new Error('битая геометрия') } }); expect(spots).toBe(3)
  const run = (g: Generator) => { for (let i = 0; i < 6000 && !g.next().done; i++) b.core.tick(b.inp) }
  for (const [x, f] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    run(b.go(0, 0)); run(b.go(x * 10.7, f * 10.7)); expect(Math.hypot(b.x - x * 10.7, b.f - f * 10.7)).toBeLessThan(0.5)
    b.inp.run = true; b.face(x * 40, f * 40); b.inp.mf = 1; for (let i = 0; i < 240; i++) b.core.tick(b.inp); b.stop()
    expect(Math.max(Math.abs(b.x), Math.abs(b.f))).toBeLessThan(11.3); expect(b.y).toBeGreaterThan(-0.01)
  }
  expect(b.deaths).toEqual([])
  const old = b.core.level.root; b.core.respawn(); expect(old.parent).toBeNull()
})
