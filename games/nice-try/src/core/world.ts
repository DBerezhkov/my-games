import * as THREE from 'three'
import { boxGeo, mat } from './mats'

/** Координаты мира: x вправо, y вверх, z = -f (f - вперёд). */
export const STEP_H = 0.27
const V = () => new THREE.Vector3()

export interface BoxOpts {
  /** причина гибели при касании */
  kill?: string
  /** только картинка */
  ghost?: boolean
  /** только коллизия */
  hidden?: boolean
  /** скорость поверхности, м/с (x, f) */
  belt?: [number, number]
  /** наклон самого бруска */
  pitch?: number
  roll?: number
  yaw?: number
  uv?: number
  tag?: string
}

/** стиль графики: имена материалов и отделка брусков */
export interface Look { name(m: string): string; box(b: Body, m: string, c: THREE.Vector3, h: THREE.Vector3, q: THREE.Quaternion, o: BoxOpts): THREE.BufferGeometry | null }

export class Col {
  wc = V(); wq = new THREE.Quaternion(); iq = new THREE.Quaternion()
  min = V(); max = V(); upright = true; on = true
  constructor(public body: Body, public c: THREE.Vector3, public h: THREE.Vector3, public q: THREE.Quaternion, public o: BoxOpts) {}
  refresh() {
    this.wc.copy(this.c).applyQuaternion(this.body.quat).add(this.body.pos)
    this.wq.copy(this.body.quat).multiply(this.q)
    this.iq.copy(this.wq).invert()
    const e = new THREE.Matrix4().makeRotationFromQuaternion(this.wq).elements
    const ex = Math.abs(e[0]) * this.h.x + Math.abs(e[4]) * this.h.y + Math.abs(e[8]) * this.h.z
    const ey = Math.abs(e[1]) * this.h.x + Math.abs(e[5]) * this.h.y + Math.abs(e[9]) * this.h.z
    const ez = Math.abs(e[2]) * this.h.x + Math.abs(e[6]) * this.h.y + Math.abs(e[10]) * this.h.z
    this.min.set(this.wc.x - ex, this.wc.y - ey, this.wc.z - ez)
    this.max.set(this.wc.x + ex, this.wc.y + ey, this.wc.z + ez)
    this.upright = e[5] > 0.99999
  }
}

const EUL = new THREE.Euler()

export class Body {
  pos = V(); quat = new THREE.Quaternion()
  prevPos = V(); prevQuat = new THREE.Quaternion()
  cols: Col[] = []
  group = new THREE.Group()
  /** положение в координатах сцены */
  x = 0; y = 0; f = 0; pitch = 0; roll = 0; yaw = 0
  solid = true
  moved = false
  /** может раздавить */
  crusher = true
  look: Look | null = null
  /** растяжение на экране: рисунок и отделка его учитывают */
  k = 1
  private geos = new Map<string, THREE.BufferGeometry[]>()
  private key = ''
  constructor(public ox = 0, public oy = 0, public of = 0) {}

  get visible() { return this.group.visible }
  set visible(v: boolean) { this.group.visible = v }

  box(x0: number, x1: number, y0: number, y1: number, f0: number, f1: number, m = 'metal', o: BoxOpts = {}) {
    const c = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, -(f0 + f1) / 2)
    const h = new THREE.Vector3(Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, Math.abs(f1 - f0) / 2)
    const q = new THREE.Quaternion().setFromEuler(EUL.set(o.pitch ?? 0, o.yaw ?? 0, o.roll ?? 0, 'YXZ'))
    if (!o.hidden) {
      this.geo(m, this.look?.box(this, m, c, h, q, o) ?? boxGeo(h.x * 2, h.y * 2, h.z * 2, o.uv ?? 2, c, this.k).applyQuaternion(q).translate(c.x, c.y, c.z))
    }
    const col = new Col(this, c, h, q, o)
    if (!o.ghost) this.cols.push(col)
    return col
  }
  geo(m: string, g: THREE.BufferGeometry) {
    if (!this.geos.has(m)) this.geos.set(m, [])
    this.geos.get(m)!.push(g)
  }
  cyl(x: number, y: number, f: number, r: number, len: number, axis: 'x' | 'y' | 'f' = 'y', m = 'metal', seg = 10) {
    const g = new THREE.CylinderGeometry(r, r, len, seg)
    if (axis === 'x') g.rotateZ(Math.PI / 2)
    if (axis === 'f') g.rotateX(Math.PI / 2)
    g.translate(x, y, -f)
    this.geo(m, g)
    return this
  }
  add(o: THREE.Object3D, x = 0, y = 0, f = 0) { o.position.set(x, y, -f); this.group.add(o); return o }

  /** склеивает бруски одного материала в один меш */
  finalize(merge: (g: THREE.BufferGeometry[]) => THREE.BufferGeometry) {
    for (const [m, all] of this.geos) {
      const gs = all.some(g => !g.index) ? all.map(g => g.index ? g.toNonIndexed() : g) : all
      const g = gs.length > 1 ? merge(gs) : gs[0]
      if (gs.length > 1) gs.forEach(q => q.dispose())
      this.group.add(new THREE.Mesh(g, mat(this.look?.name(m) ?? m)))
    }
    this.geos.clear()
    this.sync(); this.prevPos.copy(this.pos); this.prevQuat.copy(this.quat); this.moved = false
  }
  sync() {
    this.prevPos.copy(this.pos); this.prevQuat.copy(this.quat)
    const k = `${this.x},${this.y},${this.f},${this.pitch},${this.roll},${this.yaw}`
    this.moved = k !== this.key
    if (!this.moved) return
    this.key = k
    this.pos.set(this.ox + this.x, this.oy + this.y, -(this.of + this.f))
    this.quat.setFromEuler(EUL.set(this.pitch, this.yaw, this.roll, 'YXZ'))
    // дальний прыжок - это перестановка, а не движение
    if (this.pos.distanceToSquared(this.prevPos) > 9) { this.prevPos.copy(this.pos); this.prevQuat.copy(this.quat); this.moved = false }
    for (const c of this.cols) c.refresh()
  }
  /** куда переехала за такт точка p, стоявшая на теле */
  carry(p: THREE.Vector3, out: THREE.Vector3) {
    out.copy(p).sub(this.prevPos)
    if (!this.prevQuat.equals(this.quat)) out.applyQuaternion(this.prevQuat.clone().invert()).applyQuaternion(this.quat)
    return out.add(this.pos)
  }
}

export interface Hit { n: THREE.Vector3; d: number; up: number; down: number }
const hit: Hit = { n: V(), d: 0, up: 0, down: 0 }
const a = V(), b = V(), s = V(), cl = V()

/** Прямой брусок встречает цилиндр, наклонный - капсулу. */
export function collide(c: Col, p: THREE.Vector3, h: number, r: number): Hit | null {
  if (p.x + r < c.min.x || p.x - r > c.max.x || p.z + r < c.min.z || p.z - r > c.max.z || p.y >= c.max.y || p.y + h <= c.min.y) return null
  if (c.upright) {
    a.set(p.x - c.wc.x, 0, p.z - c.wc.z).applyQuaternion(c.iq)
    const cx = Math.max(-c.h.x, Math.min(c.h.x, a.x)), cz = Math.max(-c.h.z, Math.min(c.h.z, a.z))
    const dx = a.x - cx, dz = a.z - cz, d2 = dx * dx + dz * dz
    if (d2 >= r * r) return null
    hit.up = c.max.y - p.y; hit.down = p.y + h - c.min.y
    if (d2 > 1e-10) { const d = Math.sqrt(d2); hit.d = r - d; hit.n.set(dx / d, 0, dz / d) }
    else {
      const ex = c.h.x - Math.abs(a.x), ez = c.h.z - Math.abs(a.z)
      if (ex < ez) { hit.d = ex + r; hit.n.set(Math.sign(a.x) || 1, 0, 0) } else { hit.d = ez + r; hit.n.set(0, 0, Math.sign(a.z) || 1) }
    }
    hit.n.applyQuaternion(c.wq)
    return hit
  }
  a.set(p.x, p.y + r, p.z).sub(c.wc).applyQuaternion(c.iq)
  b.set(p.x, p.y + Math.max(r, h - r), p.z).sub(c.wc).applyQuaternion(c.iq)
  const dist = (t: number) => {
    s.lerpVectors(a, b, t)
    cl.set(Math.max(-c.h.x, Math.min(c.h.x, s.x)), Math.max(-c.h.y, Math.min(c.h.y, s.y)), Math.max(-c.h.z, Math.min(c.h.z, s.z)))
    return s.distanceToSquared(cl)
  }
  let lo = 0, hi = 1
  for (let i = 0; i < 22; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (dist(m1) <= dist(m2)) hi = m2; else lo = m1 }
  const d2 = dist((lo + hi) / 2)
  if (d2 >= r * r) return null
  if (d2 > 1e-8) { const d = Math.sqrt(d2); hit.d = r - d; hit.n.copy(s).sub(cl).divideScalar(d) }
  else {
    const e = [c.h.x - Math.abs(s.x), c.h.y - Math.abs(s.y), c.h.z - Math.abs(s.z)], i = e.indexOf(Math.min(...e))
    hit.n.set(0, 0, 0).setComponent(i, Math.sign(s.getComponent(i)) || 1); hit.d = e[i] + r
  }
  hit.n.applyQuaternion(c.wq); hit.up = hit.down = 9
  return hit
}

/** Доля отрезка до бруска или 1, если чисто. */
export function rayBox(c: Col, from: THREE.Vector3, to: THREE.Vector3): number {
  const o = from.clone().sub(c.wc).applyQuaternion(c.iq), d = to.clone().sub(c.wc).applyQuaternion(c.iq).sub(o)
  let t0 = 0, t1 = 1
  for (let i = 0; i < 3; i++) {
    const oi = o.getComponent(i), di = d.getComponent(i), h = c.h.getComponent(i)
    if (Math.abs(di) < 1e-9) { if (Math.abs(oi) > h) return 1; continue }
    let u = (-h - oi) / di, v = (h - oi) / di
    if (u > v) [u, v] = [v, u]
    t0 = Math.max(t0, u); t1 = Math.min(t1, v)
    if (t0 > t1) return 1
  }
  return t0
}
