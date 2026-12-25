import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { expect, it, vi } from 'vitest'
import { Game } from '../src/sim/game'
import { GrannyView } from '../src/view/granny'
import { hides } from '../src/sim/map'
const load = async () => { vi.stubGlobal('fetch', async () => new Response(readFileSync('public/granny.glb'))); vi.stubGlobal('ProgressEvent', class {}); const v = new GrannyView(); await v.load('http://x/granny.glb'); v.shadows = false; return v }
const at = (v: GrannyView, n: string, p = [0, 0, 0]) => { v.root.updateMatrixWorld(true); return new THREE.Vector3(...p).applyMatrix4(v.root.getObjectByName(n)!.matrixWorld) }
it('модель смотрит вперёд, руки тянутся к игроку, лампа в руке, при поимке лицо прямо перед глазами', async () => {
  const v = await load(), g = new Game(1), c = new THREE.PerspectiveCamera(); c.rotation.order = 'YXZ'; Object.assign(g.p, { hide: -1, l: 1, x: 17.5, z: 16, eye: 1.6 }); Object.assign(g.g, { l: 1, x: 17.5, z: 12, yaw: 0, st: 'patrol' }); for (let i = 0; i < 60; i++) v.frame(g, 1 / 60, c, 0, i)
  const head = at(v, 'head', [0, 0.13, 0]); expect(head.y).toBeGreaterThan(1.35); expect(head.y).toBeLessThan(1.75); expect(head.z).toBeGreaterThan(12.1); const l = v.lamp.getWorldPosition(new THREE.Vector3()); expect(l.y).toBeGreaterThan(0.5); expect(l.y).toBeLessThan(1.3); expect(l.z).toBeGreaterThan(12.1)
  g.g.st = 'chase'; for (let i = 0; i < 60; i++) v.frame(g, 1 / 60, c, 0, i); expect(at(v, 'handL', [0, -0.1, 0]).z).toBeGreaterThan(12.55); expect(at(v, 'handL').y).toBeGreaterThan(1)
  for (const yaw of [0, 1.3, -2.4]) { g.p.yaw = yaw; c.position.set(17.5, 1.6, 16); c.rotation.set(0, yaw, 0); for (let i = 1; i < 60; i++) v.frame(g, 1 / 60, c, i / 60, i); c.updateMatrixWorld(true); const q = at(v, 'head', [0, 0.135, 0.12]).applyMatrix4(c.matrixWorldInverse.copy(c.matrixWorld).invert()); expect(q.z).toBeLessThan(-0.25); expect(q.z).toBeGreaterThan(-0.7); expect(Math.abs(q.x)).toBeLessThan(0.12); expect(Math.abs(q.y)).toBeLessThan(0.15) }
  expect(hides.length).toBeGreaterThan(10)
})
