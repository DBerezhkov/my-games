import * as THREE from 'three'
import { Scene } from '../core/level'
import { Body } from '../core/world'
import { mat } from '../core/mats'
import { mirror } from './mirror'

export class Mirror {
  c: THREE.Vector3; n: THREE.Vector3; u: THREE.Vector3; on = true; obj: THREE.Object3D
  constructor(s: Scene, x: number, y: number, f: number, public w: number, public h: number, public yaw: number) {
    this.obj = mirror(s, x, y, f, w, h, yaw); this.c = s.w(x, y, f)
    this.n = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)); this.u = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw))
  }
  /** точка зеркала, в которой из a видно b, и мнимое положение b */
  hit(a: THREE.Vector3, b: THREE.Vector3) {
    if (!this.on) return null
    const da = a.clone().sub(this.c).dot(this.n), db = b.clone().sub(this.c).dot(this.n)
    if (da <= 0.01 || db <= 0.01) return null
    const v = b.clone().addScaledVector(this.n, -2 * db), p = a.clone().lerp(v, da / (da + db)), q = p.clone().sub(this.c)
    return Math.abs(q.dot(this.u)) <= this.w / 2 && Math.abs(q.y) <= this.h / 2 ? { v, p: p.addScaledVector(this.n, 0.02) } : null
  }
}
const DEG = 180 / Math.PI
/** Керамический глаз на теле: внутри 32 градусов тормозит, за 39 отпускает через 0,25 с. */
export class Eye {
  seen = false; idle = 9; pupil: THREE.Mesh; angle = 180
  mirrors: Mirror[] = []
  /** полуугол козырька для прямого взгляда */
  hood = 80
  constructor(public s: Scene, public b: Body, public x: number, public y: number, public f: number, private nx: number, private nf: number) {
    const g = new THREE.Group(); g.position.set(x, y, -f); g.rotation.y = Math.atan2(nx, -nf)
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mat('whiteflat')); ball.scale.z = 0.5
    this.pupil = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), mat('black')); this.pupil.position.z = 0.085; g.add(ball, this.pupil); b.group.add(g)
    s.L.frames.push(dt => { const t = this.seen ? 0.35 : 1; const k = this.pupil.scale.x + (t - this.pupil.scale.x) * Math.min(1, dt * 12); this.pupil.scale.set(k, k, 1) })
  }
  pos() { return new THREE.Vector3(this.x + this.nx * 0.1, this.y, -(this.f + this.nf * 0.1)).applyQuaternion(this.b.quat).add(this.b.pos) }
  /** можно ехать: взгляд ушёл и прошла задержка */
  get free() { return !this.seen && this.idle >= 0.25 }
  update(dt: number) {
    const p = this.s.P, a = p.eyePos(), d = p.dir(), e = this.pos(), L = this.s.L, K = Math.min(1, L.core.halfFov / 36)
    let best = 180
    const to = e.clone().sub(a), l = to.length(), facing = Math.acos(Math.max(-1, Math.min(1, -(to.x * this.nx - to.z * this.nf) / l))) * DEG
    if (facing < this.hood && L.clear(a, e, this.b)) best = to.angleTo(d) * DEG
    for (const m of this.mirrors) { const h = m.hit(a, e); if (h && L.clear(a, h.p) && L.clear(h.p, e, this.b)) best = Math.min(best, h.v.sub(a).angleTo(d) * DEG) }
    this.angle = best
    const was = this.seen
    if (best <= 32 * K) this.seen = true; else if (best > 39 * K) this.seen = false
    if (this.seen) { this.idle = 0; if (!was) L.core.sound.play('squeal', e) } else this.idle += dt
  }
}
