import * as THREE from 'three'
import { Gen, Scene, smooth, tween } from '../core/level'
import { Body } from '../core/world'
import { mat } from '../core/mats'

export const START = { x: 0, y: 0, f: -2.2 }

/** Служебный лифт, с него начинается каждый этаж. Проём в f = 0. */
export function cabin(s: Scene) {
  s.room(-1.2, 1.2, -3.4, 0, { h: 2.5, floor: 'rubber', wall: 'brass', ceil: 'dark' })
  s.lamp(0, 2.38, -1.7, 0xffe6b8, 7, 7)
  s.box(-1.15, -0.75, 0, 0.75, -3.2, -2.6, 'wood'); s.mug(-0.95, 0.75, -2.9)
  s.sign('WASD - идти    МЫШЬ - смотреть\nSHIFT - бег    ПРОБЕЛ - прыжок\nC или CTRL - присесть    E - рычаг', 1.19, 1.55, -1.7, 1.3, 0.55, 'l', { bg: '#3a3426', fg: '#e8d9a8' })
  for (const k of [-1, 1]) {
    const d = s.body(k * 0.6, 0, -0.06); d.box(-0.6, 0.6, 0, 2.5, -0.04, 0.04, 'steel')
    if (s.resumed || s.done) { d.x = k * 1.85; continue }
    s.run(function* () { yield 0.7; if (k > 0) s.sfx('ding', 0, 2, 0); yield* tween(0.8, q => { d.x = k * (0.6 + 1.25 * q) }, smooth) })
  }
}

/** Ниша со старой камерой за армированным стеклом. */
export function alcove(s: Scene, x: number, f: number, side: 'l' | 'r' | 'f', y = 0) {
  const k = side === 'l' ? -1 : 1
  if (side === 'f') { s.room(x - 0.8, x + 0.8, f, f + 1.5, { y, h: 2.4, wall: 'dark' }); s.box(x - 0.8, x + 0.8, y, y + 2.4, f + 0.02, f + 0.07, 'glass', { tag: 'glass' }); s.spy(x, y, f + 0.9) }
  else {
    s.room(Math.min(x, x + k * 1.5), Math.max(x, x + k * 1.5), f - 0.8, f + 0.8, { y, h: 2.4, wall: 'dark' })
    s.box(Math.min(x + k * 0.02, x + k * 0.07), Math.max(x + k * 0.02, x + k * 0.07), y, y + 2.4, f - 0.8, f + 0.8, 'glass', { tag: 'glass' })
    for (let i = -2; i <= 2; i++) s.box(Math.min(x + k * 0.04, x + k * 0.06), Math.max(x + k * 0.04, x + k * 0.06), y, y + 2.4, f + i * 0.35 - 0.01, f + i * 0.35 + 0.01, 'dark', { ghost: true })
    s.spy(x + k * 0.9, y, f)
  }
}

/** Прогибающееся полотно с напечатанным полом. */
export class Cloth {
  body: Body; mesh: THREE.Mesh; depth = 0; torn = 0; cx = 0; cf = 0
  constructor(public s: Scene, public x0: number, public x1: number, public f0: number, public f1: number, m: string) {
    this.body = s.body(); this.body.crusher = false
    this.body.box(x0, x1, -0.06, 0, f0, f1, m, { hidden: true, tag: 'cloth' })
    const nx = 14, nf = 30, g = new THREE.PlaneGeometry(x1 - x0, f1 - f0, nx, nf); g.rotateX(-Math.PI / 2)
    this.mesh = s.mesh(g, m, (x0 + x1) / 2, 0, (f0 + f1) / 2)
    const p = g.attributes.position, u = g.attributes.uv, w = this.mesh.position
    for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + w.x) / 2, -(p.getZ(i) + w.z) / 2)
    const base = p.array.slice()
    s.L.frames.push(() => {
      if (!this.depth && !this.torn) return
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3] + (x0 + x1) / 2, f = -base[i * 3 + 2] + (f0 + f1) / 2
        const ex = Math.min(x - x0, x1 - x) / ((x1 - x0) / 2), ef = Math.min(f - f0, f1 - f) / 1.5, edge = Math.min(1, ex * 1.6, ef)
        const d = Math.hypot(x - this.cx, f - this.cf), k = Math.max(0, 1 - d / 5)
        p.setY(i, (-this.depth * (0.35 + 0.65 * k) - this.torn * 5) * edge)
      }
      p.needsUpdate = true; g.computeVertexNormals()
    })
  }
  get touched() { return this.s.on(this.body) }
  follow() { this.cx = this.s.x; this.cf = this.s.f }
}

/** Дверь в проёме: плавно уходит вверх. */
export function* slideUp(b: Body, h: number, t = 0.6): Gen { const y = b.y; yield* tween(t, k => { b.y = y + h * k }, smooth) }

export function pipes(s: Scene, x: number, y: number, f0: number, f1: number, n = 2, m = 'rust') {
  for (let i = 0; i < n; i++) { s.cyl(x, y - i * 0.24, (f0 + f1) / 2, 0.08, f1 - f0, 'f', m); for (let f = f0 + 0.8; f < f1; f += 2.4) s.cyl(x, y - i * 0.24, f, 0.12, 0.06, 'f', 'metal') }
}
export const nut = (r = 0.11) => { const g = new THREE.TorusGeometry(r, r * 0.42, 6, 6); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, mat('steel')) }
export { tween }
