import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { beforeAll, expect, it, vi } from 'vitest'
import { Game } from '../src/sim/game'
import { floorY, roofY, room } from '../src/sim/map'
import { bake } from '../src/view/cave'
import { Eater, loadEater } from '../src/view/eater'
beforeAll(async () => { vi.stubGlobal('fetch', async () => new Response(readFileSync('public/eater.glb'))); vi.stubGlobal('ProgressEvent', class {}); bake(); await loadEater('http://x/eater.glb') })
const at = (e: Eater, n: string, p = [0, 0, 0]) => { e.root.updateMatrixWorld(true); return new THREE.Vector3(...p).applyMatrix4(e.n[n].matrixWorld) }
const run = (st: any, x: number, z: number, low = false) => { const e = new Eater(), h = new Game(1).hunters[0]; Object.assign(h, { st, x, z, yaw: 0, speed: 0, low }); for (let i = 0; i < 90; i++) e.frame(h, 1 / 60, true); return e }
it('стоит на полу, смотрит вперёд, на четвереньках ниже свода лаза', () => {
  const r = room('lake'), f = floorY(r.x, r.z), e = run('patrol', r.x, r.z), hd = at(e, 'head', [0, 0.12, 0.1]); expect(hd.y - f).toBeGreaterThan(1.35); expect(hd.y - f).toBeLessThan(1.8); expect(hd.z).toBeGreaterThan(r.z + 0.1); expect(at(e, 'shinL', [0, -0.4, 0]).y - f).toBeLessThan(0.2); expect(at(e, 'shinL', [0, -0.4, 0]).y - f).toBeGreaterThan(-0.12)
  const [x, z] = [18.5, 9.2], c = run('go', x, z, true), top = roofY(x, z) - floorY(x, z); c.root.updateMatrixWorld(true); for (const n of ['head', 'torso', 'hips']) expect(new THREE.Box3().setFromObject(c.n[n], true).max.y - floorY(x, z), n).toBeLessThan(top + 0.12); expect(at(c, 'handL', [0, -0.1, 0]).y - floorY(x, z)).toBeLessThan(0.35)
})
it('обнюхивает лицо, при поимке рот перед глазами с любой стороны', () => {
  const r = room('lake'), s = run('sniff', r.x, r.z), m = at(s, 'head', [0, 0.1, 0.15]); expect(m.z - r.z).toBeGreaterThan(0.25); expect(m.y - floorY(r.x, r.z)).toBeGreaterThan(1.3)
  const e = new Eater(), c = new THREE.PerspectiveCamera(); c.rotation.order = 'YXZ'; for (const yaw of [0, 1.3, -2.4]) { c.position.set(23, 0, 50); c.rotation.set(0, yaw, 0); for (let i = 1; i < 60; i++) e.grab(c, yaw, i / 60, 1 / 60); c.updateMatrixWorld(true); const q = at(e, 'head', [0, 0.10, 0.15]).applyMatrix4(c.matrixWorld.clone().invert()); expect(-q.z).toBeGreaterThan(0.25); expect(-q.z).toBeLessThan(0.5); expect(Math.abs(q.x)).toBeLessThan(0.05); expect(Math.abs(q.y)).toBeLessThan(0.08) }
})
